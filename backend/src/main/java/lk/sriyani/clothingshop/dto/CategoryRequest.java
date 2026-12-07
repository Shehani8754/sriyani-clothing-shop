package lk.sriyani.clothingshop.dto;

import jakarta.validation.constraints.NotBlank;

public record CategoryRequest(
        @NotBlank String categoryName
) {}
