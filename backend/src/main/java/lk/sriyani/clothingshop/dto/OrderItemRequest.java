package lk.sriyani.clothingshop.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record OrderItemRequest(
        @NotNull Long variantId,
        @NotNull @Positive Integer quantity
) {}
