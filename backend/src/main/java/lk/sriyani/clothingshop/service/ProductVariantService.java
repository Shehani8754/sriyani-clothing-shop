package lk.sriyani.clothingshop.service;

import lk.sriyani.clothingshop.dto.ProductVariantRequest;
import lk.sriyani.clothingshop.dto.ProductVariantResponse;
import lk.sriyani.clothingshop.entity.ProductVariant;
import lk.sriyani.clothingshop.exception.DuplicateResourceException;
import lk.sriyani.clothingshop.exception.ResourceNotFoundException;
import lk.sriyani.clothingshop.repository.ProductVariantRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class ProductVariantService {

    private final ProductVariantRepository variantRepository;

    public ProductVariantService(ProductVariantRepository variantRepository) {
        this.variantRepository = variantRepository;
    }

    @Transactional
    public ProductVariantResponse update(Long variantId, ProductVariantRequest request) {
        ProductVariant variant = findOrThrow(variantId);
        if (!variant.getSku().equals(request.sku()) && variantRepository.findBySku(request.sku()).isPresent()) {
            throw new DuplicateResourceException("SKU already in use: " + request.sku());
        }
        variant.setSize(request.size());
        variant.setColour(request.colour());
        variant.setSku(request.sku());
        if (variant.getInventory() != null) {
            variant.getInventory().setQuantity(request.quantity());
        }
        variant = variantRepository.save(variant);
        return toResponse(variant);
    }

    @Transactional
    public void delete(Long variantId) {
        variantRepository.delete(findOrThrow(variantId));
    }

    private ProductVariant findOrThrow(Long variantId) {
        return variantRepository.findById(variantId)
                .orElseThrow(() -> new ResourceNotFoundException("Variant not found: " + variantId));
    }

    private ProductVariantResponse toResponse(ProductVariant variant) {
        Integer quantity = variant.getInventory() != null ? variant.getInventory().getQuantity() : 0;
        return new ProductVariantResponse(variant.getVariantId(), variant.getSize(), variant.getColour(),
                variant.getSku(), quantity);
    }
}
