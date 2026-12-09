package lk.sriyani.clothingshop.service;

import lk.sriyani.clothingshop.dto.ProductRequest;
import lk.sriyani.clothingshop.dto.ProductResponse;
import lk.sriyani.clothingshop.dto.ProductVariantRequest;
import lk.sriyani.clothingshop.dto.ProductVariantResponse;
import lk.sriyani.clothingshop.entity.Category;
import lk.sriyani.clothingshop.entity.Inventory;
import lk.sriyani.clothingshop.entity.Product;
import lk.sriyani.clothingshop.entity.ProductVariant;
import lk.sriyani.clothingshop.exception.DuplicateResourceException;
import lk.sriyani.clothingshop.exception.ResourceNotFoundException;
import lk.sriyani.clothingshop.repository.CategoryRepository;
import lk.sriyani.clothingshop.repository.ProductRepository;
import lk.sriyani.clothingshop.repository.ProductVariantRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ProductVariantRepository variantRepository;

    public ProductService(ProductRepository productRepository, CategoryRepository categoryRepository,
                           ProductVariantRepository variantRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.variantRepository = variantRepository;
    }

    public List<ProductResponse> getAll(String category, String badge, String collection) {
        return productRepository.findAll().stream()
                .filter(p -> !StringUtils.hasText(category) || p.getCategory().getCategoryName().equalsIgnoreCase(category))
                .filter(p -> !StringUtils.hasText(badge) || badge.equalsIgnoreCase(p.getBadge()))
                .filter(p -> !StringUtils.hasText(collection) || collection.equalsIgnoreCase(p.getCollection()))
                .map(this::toResponse)
                .toList();
    }

    public ProductResponse getById(Long id) {
        return toResponse(findOrThrow(id));
    }

    @Transactional
    public ProductResponse create(ProductRequest request) {
        Category category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + request.categoryId()));
        if (StringUtils.hasText(request.productCode())
                && productRepository.findByProductCode(request.productCode()).isPresent()) {
            throw new DuplicateResourceException("Product code already in use: " + request.productCode());
        }
        Product product = Product.builder()
                .category(category)
                .productCode(request.productCode())
                .name(request.name())
                .description(request.description())
                .price(request.price())
                .salePrice(request.salePrice())
                .badge(request.badge())
                .collection(request.collection())
                .imageUrl(request.imageUrl())
                .imageAlt(request.imageAlt())
                .build();
        return toResponse(productRepository.save(product));
    }

    @Transactional
    public ProductResponse update(Long id, ProductRequest request) {
        Product product = findOrThrow(id);
        Category category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + request.categoryId()));
        if (StringUtils.hasText(request.productCode())
                && !request.productCode().equals(product.getProductCode())
                && productRepository.findByProductCode(request.productCode()).isPresent()) {
            throw new DuplicateResourceException("Product code already in use: " + request.productCode());
        }

        product.setCategory(category);
        product.setProductCode(request.productCode());
        product.setName(request.name());
        product.setDescription(request.description());
        product.setPrice(request.price());
        product.setSalePrice(request.salePrice());
        product.setBadge(request.badge());
        product.setCollection(request.collection());
        product.setImageUrl(request.imageUrl());
        product.setImageAlt(request.imageAlt());
        return toResponse(productRepository.save(product));
    }

    @Transactional
    public void delete(Long id) {
        productRepository.delete(findOrThrow(id));
    }

    public List<ProductVariantResponse> getVariants(Long productId) {
        findOrThrow(productId);
        return variantRepository.findByProduct_ProductId(productId).stream().map(this::toVariantResponse).toList();
    }

    @Transactional
    public ProductVariantResponse addVariant(Long productId, ProductVariantRequest request) {
        Product product = findOrThrow(productId);
        if (variantRepository.findBySku(request.sku()).isPresent()) {
            throw new DuplicateResourceException("SKU already in use: " + request.sku());
        }
        ProductVariant variant = ProductVariant.builder()
                .product(product)
                .size(request.size())
                .colour(request.colour())
                .sku(request.sku())
                .build();
        variant = variantRepository.save(variant);

        Inventory inventory = Inventory.builder().variant(variant).quantity(request.quantity()).build();
        variant.setInventory(inventory);
        variantRepository.save(variant);

        return toVariantResponse(variant);
    }

    private Product findOrThrow(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + id));
    }

    private ProductResponse toResponse(Product product) {
        List<ProductVariantResponse> variants = product.getVariants().stream().map(this::toVariantResponse).toList();
        return new ProductResponse(
                product.getProductId(),
                product.getProductCode(),
                product.getName(),
                product.getDescription(),
                product.getPrice(),
                product.getSalePrice(),
                product.getBadge(),
                product.getCollection(),
                product.getImageUrl(),
                product.getImageAlt(),
                product.getCategory().getCategoryId(),
                product.getCategory().getCategoryName(),
                variants
        );
    }

    private ProductVariantResponse toVariantResponse(ProductVariant variant) {
        Integer quantity = variant.getInventory() != null ? variant.getInventory().getQuantity() : 0;
        return new ProductVariantResponse(variant.getVariantId(), variant.getSize(), variant.getColour(),
                variant.getSku(), quantity);
    }
}
