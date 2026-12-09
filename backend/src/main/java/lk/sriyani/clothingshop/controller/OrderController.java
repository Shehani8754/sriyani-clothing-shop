package lk.sriyani.clothingshop.controller;

import jakarta.validation.Valid;
import lk.sriyani.clothingshop.dto.OrderRequest;
import lk.sriyani.clothingshop.dto.OrderResponse;
import lk.sriyani.clothingshop.dto.OrderStatusUpdateRequest;
import lk.sriyani.clothingshop.entity.Role;
import lk.sriyani.clothingshop.security.AppUserDetails;
import lk.sriyani.clothingshop.service.OrderService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public ResponseEntity<OrderResponse> placeOrder(@AuthenticationPrincipal AppUserDetails principal,
                                                      @Valid @RequestBody OrderRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(orderService.placeOrder(principal.getUserId(), request));
    }

    @GetMapping("/me")
    public List<OrderResponse> myOrders(@AuthenticationPrincipal AppUserDetails principal) {
        return orderService.getOrdersForUser(principal.getUserId());
    }

    @GetMapping("/{id}")
    public OrderResponse getOrder(@PathVariable Long id, @AuthenticationPrincipal AppUserDetails principal) {
        return orderService.getOrder(id, principal.getUserId(), principal.getRole() == Role.ADMIN);
    }

    @GetMapping
    public List<OrderResponse> getAllOrders() {
        return orderService.getAllOrders();
    }

    @PutMapping("/{id}/status")
    public OrderResponse updateStatus(@PathVariable Long id, @Valid @RequestBody OrderStatusUpdateRequest request) {
        return orderService.updateStatus(id, request.status());
    }
}
