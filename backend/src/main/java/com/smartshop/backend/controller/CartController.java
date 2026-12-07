package com.smartshop.backend.controller;

import com.smartshop.backend.model.CartItem;
import com.smartshop.backend.service.AccessGuard;
import com.smartshop.backend.service.CartService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;
    private final AccessGuard accessGuard;

    @PostMapping("/add")
    public ResponseEntity<CartItem> addToCart(@RequestBody Map<String, Object> request) {
        Long userId = Long.valueOf(request.get("userId").toString());
        accessGuard.requireSelfOrAdmin(userId);
        Long productId = Long.valueOf(request.get("productId").toString());
        Integer quantity = request.get("quantity") != null
                ? Integer.valueOf(request.get("quantity").toString())
                : 1;
        String selectedSize = request.get("selectedSize") != null
                ? request.get("selectedSize").toString()
                : null;
        return ResponseEntity.ok(cartService.addToCart(userId, productId, quantity, selectedSize));
    }

    @GetMapping("/{userId}")
    public ResponseEntity<List<CartItem>> getCart(@PathVariable Long userId) {
        accessGuard.requireSelfOrAdmin(userId);
        return ResponseEntity.ok(cartService.getCartItems(userId));
    }

    @PutMapping("/update/{itemId}")
    public ResponseEntity<CartItem> updateQuantity(@PathVariable Long itemId,
                                                   @RequestBody Map<String, Object> request) {
        accessGuard.requireSelfOrAdmin(cartService.getItemOwnerId(itemId));
        Object raw = request.get("quantity");
        if (raw == null) {
            throw new IllegalArgumentException("quantity is required");
        }
        Integer quantity = Integer.valueOf(raw.toString());
        return ResponseEntity.ok(cartService.updateQuantity(itemId, quantity));
    }

    @DeleteMapping("/remove/{itemId}")
    public ResponseEntity<Void> removeItem(@PathVariable Long itemId) {
        accessGuard.requireSelfOrAdmin(cartService.getItemOwnerId(itemId));
        cartService.removeItem(itemId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/clear/{userId}")
    public ResponseEntity<Void> clearCart(@PathVariable Long userId) {
        accessGuard.requireSelfOrAdmin(userId);
        cartService.clearCart(userId);
        return ResponseEntity.ok().build();
    }
}