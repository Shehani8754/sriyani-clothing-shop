package lk.sriyani.clothingshop.dto;

import java.math.BigDecimal;
import java.util.List;

public record ProductResponse(
        Long productId,
        String productCode,
        String name,
        String description,
        BigDecimal price,
        BigDecimal salePrice,
        String badge,
        String collection,
        String imageUrl,
        String imageAlt,
        Long categoryId,
        String categoryName,
        List<ProductVariantResponse> variants
) {}
