package lk.sriyani.clothingshop.dto;

import java.math.BigDecimal;

public record OrderItemResponse(
        Long orderItemId,
        Long variantId,
        String productName,
        String size,
        String colour,
        String sku,
        Integer quantity,
        BigDecimal unitPrice,
        BigDecimal lineTotal
) {}
