package lk.sriyani.clothingshop.service;

import lk.sriyani.clothingshop.dto.*;
import lk.sriyani.clothingshop.entity.*;
import lk.sriyani.clothingshop.exception.InsufficientStockException;
import lk.sriyani.clothingshop.exception.ResourceNotFoundException;
import lk.sriyani.clothingshop.repository.CustomerOrderRepository;
import lk.sriyani.clothingshop.repository.InventoryRepository;
import lk.sriyani.clothingshop.repository.ProductVariantRepository;
import lk.sriyani.clothingshop.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class OrderService {

    private final CustomerOrderRepository orderRepository;
    private final UserRepository userRepository;
    private final ProductVariantRepository variantRepository;
    private final InventoryRepository inventoryRepository;

    public OrderService(CustomerOrderRepository orderRepository, UserRepository userRepository,
                         ProductVariantRepository variantRepository, InventoryRepository inventoryRepository) {
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
        this.variantRepository = variantRepository;
        this.inventoryRepository = inventoryRepository;
    }

    @Transactional
    public OrderResponse placeOrder(Long userId, OrderRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));

        CustomerOrder order = CustomerOrder.builder().user(user).status(OrderStatus.PENDING).build();
        List<OrderItem> items = new ArrayList<>();

        for (OrderItemRequest line : request.items()) {
            ProductVariant variant = variantRepository.findById(line.variantId())
                    .orElseThrow(() -> new ResourceNotFoundException("Variant not found: " + line.variantId()));
            Inventory inventory = inventoryRepository.findByVariant_VariantId(variant.getVariantId())
                    .orElseThrow(() -> new ResourceNotFoundException("Inventory not found for variant: " + variant.getVariantId()));

            if (inventory.getQuantity() < line.quantity()) {
                throw new InsufficientStockException("Insufficient stock for SKU " + variant.getSku()
                        + " (available: " + inventory.getQuantity() + ", requested: " + line.quantity() + ")");
            }
            inventory.setQuantity(inventory.getQuantity() - line.quantity());
            inventoryRepository.save(inventory);

            BigDecimal unitPrice = variant.getProduct().getSalePrice() != null
                    ? variant.getProduct().getSalePrice()
                    : variant.getProduct().getPrice();

            OrderItem item = OrderItem.builder()
                    .order(order)
                    .variant(variant)
                    .quantity(line.quantity())
                    .unitPrice(unitPrice)
                    .build();
            items.add(item);
        }

        order.setItems(items);
        CustomerOrder saved = orderRepository.save(order);
        return toResponse(saved);
    }

    public List<OrderResponse> getOrdersForUser(Long userId) {
        return orderRepository.findByUser_UserId(userId).stream().map(this::toResponse).toList();
    }

    public List<OrderResponse> getAllOrders() {
        return orderRepository.findAll().stream().map(this::toResponse).toList();
    }

    public OrderResponse getOrder(Long orderId, Long requestingUserId, boolean isAdmin) {
        CustomerOrder order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));
        if (!isAdmin && !order.getUser().getUserId().equals(requestingUserId)) {
            throw new AccessDeniedException("This order does not belong to you");
        }
        return toResponse(order);
    }

    @Transactional
    public OrderResponse updateStatus(Long orderId, String statusValue) {
        CustomerOrder order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));
        OrderStatus newStatus;
        try {
            newStatus = OrderStatus.valueOf(statusValue.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException("Invalid order status: " + statusValue);
        }
        order.setStatus(newStatus);
        return toResponse(orderRepository.save(order));
    }

    private OrderResponse toResponse(CustomerOrder order) {
        List<OrderItemResponse> itemResponses = order.getItems().stream().map(item -> {
            ProductVariant variant = item.getVariant();
            BigDecimal lineTotal = item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
            return new OrderItemResponse(
                    item.getOrderItemId(),
                    variant.getVariantId(),
                    variant.getProduct().getName(),
                    variant.getSize(),
                    variant.getColour(),
                    variant.getSku(),
                    item.getQuantity(),
                    item.getUnitPrice(),
                    lineTotal
            );
        }).toList();

        BigDecimal total = itemResponses.stream().map(OrderItemResponse::lineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new OrderResponse(
                order.getOrderId(),
                order.getOrderDate(),
                order.getStatus().name(),
                order.getUser().getUserId(),
                order.getUser().getEmail(),
                itemResponses,
                total
        );
    }
}
