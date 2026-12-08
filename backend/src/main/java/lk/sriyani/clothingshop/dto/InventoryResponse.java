package lk.sriyani.clothingshop.dto;

public record InventoryResponse(
        Long inventoryId,
        Long variantId,
        Integer quantity
) {}
