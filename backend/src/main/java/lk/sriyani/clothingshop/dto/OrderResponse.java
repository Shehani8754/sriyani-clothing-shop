package lk.sriyani.clothingshop.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record OrderResponse(
        Long orderId,
        LocalDateTime orderDate,
        String status,
        Long userId,
        String userEmail,
        List<OrderItemResponse> items,
        BigDecimal totalAmount
) {}
