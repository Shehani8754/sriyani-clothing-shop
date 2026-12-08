package lk.sriyani.clothingshop.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

public record InventoryUpdateRequest(
        @NotNull @PositiveOrZero Integer quantity
) {}
