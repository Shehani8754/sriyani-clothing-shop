package lk.sriyani.clothingshop.service;

import lk.sriyani.clothingshop.dto.InventoryResponse;
import lk.sriyani.clothingshop.dto.InventoryUpdateRequest;
import lk.sriyani.clothingshop.entity.Inventory;
import lk.sriyani.clothingshop.exception.ResourceNotFoundException;
import lk.sriyani.clothingshop.repository.InventoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class InventoryService {

    private final InventoryRepository inventoryRepository;

    public InventoryService(InventoryRepository inventoryRepository) {
        this.inventoryRepository = inventoryRepository;
    }

    @Transactional
    public InventoryResponse updateQuantity(Long variantId, InventoryUpdateRequest request) {
        Inventory inventory = inventoryRepository.findByVariant_VariantId(variantId)
                .orElseThrow(() -> new ResourceNotFoundException("Inventory not found for variant: " + variantId));
        inventory.setQuantity(request.quantity());
        inventory = inventoryRepository.save(inventory);
        return toResponse(inventory);
    }

    private InventoryResponse toResponse(Inventory inventory) {
        return new InventoryResponse(inventory.getInventoryId(), inventory.getVariant().getVariantId(), inventory.getQuantity());
    }
}
