package lk.sriyani.clothingshop.dto;

public record UserResponse(
        Long userId,
        String name,
        String email,
        String role
) {}
