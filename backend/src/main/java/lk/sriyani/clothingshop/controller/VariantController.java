package lk.sriyani.clothingshop.controller;

import jakarta.validation.Valid;
import lk.sriyani.clothingshop.dto.InventoryResponse;
import lk.sriyani.clothingshop.dto.InventoryUpdateRequest;
import lk.sriyani.clothingshop.dto.ProductVariantRequest;
import lk.sriyani.clothingshop.dto.ProductVariantResponse;
import lk.sriyani.clothingshop.service.InventoryService;
import lk.sriyani.clothingshop.service.ProductVariantService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/variants")
public class VariantController {

    private final ProductVariantService variantService;
    private final InventoryService inventoryService;

    public VariantController(ProductVariantService variantService, InventoryService inventoryService) {
        this.variantService = variantService;
        this.inventoryService = inventoryService;
    }

    @PutMapping("/{id}")
    public ProductVariantResponse update(@PathVariable Long id, @Valid @RequestBody ProductVariantRequest request) {
        return variantService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        variantService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/inventory")
    public InventoryResponse updateInventory(@PathVariable Long id, @Valid @RequestBody InventoryUpdateRequest request) {
        return inventoryService.updateQuantity(id, request);
    }
}
