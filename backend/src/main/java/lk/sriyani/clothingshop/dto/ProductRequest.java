package lk.sriyani.clothingshop.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public record ProductRequest(
        @NotNull Long categoryId,
        String productCode,
        @NotBlank String name,
        String description,
        @NotNull @Positive BigDecimal price,
        BigDecimal salePrice,
        String badge,
        String collection,
        String imageUrl,
        String imageAlt
) {}
