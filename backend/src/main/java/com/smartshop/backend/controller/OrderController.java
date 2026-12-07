package com.smartshop.backend.controller;

import com.smartshop.backend.model.Order;
import com.smartshop.backend.service.AccessGuard;
import com.smartshop.backend.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor

public class OrderController {

    private final OrderService orderService;
    private final AccessGuard accessGuard;

    @PostMapping("/place")
    public ResponseEntity<Order> placeOrder(@RequestBody Map<String, String> request) {
        Long userId = Long.parseLong(request.get("userId"));
        accessGuard.requireSelfOrAdmin(userId);
        String shippingAddress = request.get("shippingAddress");
        return ResponseEntity.ok(orderService.placeOrder(userId, shippingAddress));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Order>> getUserOrders(@PathVariable Long userId) {
        accessGuard.requireSelfOrAdmin(userId);
        return ResponseEntity.ok(orderService.getUserOrders(userId));
    }

    @PutMapping("/{orderId}/cancel")
    public ResponseEntity<Order> cancelOrder(@PathVariable Long orderId) {
        accessGuard.requireSelfOrAdmin(orderService.getOrderOwnerId(orderId));
        return ResponseEntity.ok(orderService.cancelByCustomer(orderId));
    }

    @GetMapping("/all")
    public ResponseEntity<List<Order>> getAllOrders() {
        return ResponseEntity.ok(orderService.getAllOrders());
    }

    @PutMapping("/status/{orderId}")
    public ResponseEntity<Order> updateStatus(
            @PathVariable Long orderId,
            @RequestBody Map<String, String> request) {
        Order.OrderStatus status = Order.OrderStatus.valueOf(request.get("status"));
        return ResponseEntity.ok(orderService.updateStatus(orderId, status));
    }
}
