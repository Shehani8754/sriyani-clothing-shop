package lk.sriyani.clothingshop.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

public record ProductVariantRequest(
        @NotBlank String size,
        String colour,
        @NotBlank String sku,
        @NotNull @PositiveOrZero Integer quantity
) {}
