package lk.sriyani.clothingshop.dto;

public record ProductVariantResponse(
        Long variantId,
        String size,
        String colour,
        String sku,
        Integer quantity
) {}
