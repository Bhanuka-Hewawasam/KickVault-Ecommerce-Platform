package com.smartshop.backend.service;

import com.smartshop.backend.model.CartItem;
import com.smartshop.backend.model.Product;
import com.smartshop.backend.model.User;
import com.smartshop.backend.repository.CartItemRepository;
import com.smartshop.backend.repository.ProductRepository;
import com.smartshop.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CartService {

    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public CartItem addToCart(Long userId, Long productId, Integer quantity, String selectedSize) {
        if (quantity == null || quantity < 1) {
            throw new IllegalArgumentException("Quantity must be at least 1");
        }

        User user = userRepository.findById(userId).orElseThrow();
        Product product = productRepository.findById(productId).orElseThrow();

        if (!Boolean.TRUE.equals(product.getActive())) {
            throw new IllegalStateException(product.getName() + " is no longer available");
        }

        return cartItemRepository.findByUserAndProductIdAndSelectedSize(user, productId, selectedSize)
                .map(existing -> {
                    int newQuantity = existing.getQuantity() + quantity;
                    ensureInStock(product, newQuantity);
                    existing.setQuantity(newQuantity);
                    return cartItemRepository.save(existing);
                })
                .orElseGet(() -> {
                    ensureInStock(product, quantity);
                    CartItem cartItem = new CartItem();
                    cartItem.setUser(user);
                    cartItem.setProduct(product);
                    cartItem.setQuantity(quantity);
                    cartItem.setSelectedSize(selectedSize);
                    return cartItemRepository.save(cartItem);
                });
    }

    private void ensureInStock(Product product, int requestedQuantity) {
        int available = product.getStockQuantity() != null ? product.getStockQuantity() : 0;
        if (requestedQuantity > available) {
            throw new IllegalStateException("Only " + available + " item(s) of " + product.getName() + " left in stock");
        }
    }

    public List<CartItem> getCartItems(Long userId) {
        User user = userRepository.findById(userId).orElseThrow();
        return cartItemRepository.findByUser(user);
    }

    public CartItem updateQuantity(Long itemId, Integer quantity) {
        if (quantity == null || quantity < 1) {
            throw new IllegalArgumentException("Quantity must be at least 1");
        }
        CartItem item = cartItemRepository.findById(itemId).orElseThrow();
        ensureInStock(item.getProduct(), quantity);
        item.setQuantity(quantity);
        return cartItemRepository.save(item);
    }

    public Long getItemOwnerId(Long itemId) {
        return cartItemRepository.findById(itemId).orElseThrow().getUser().getId();
    }

    public void removeItem(Long itemId) {
        cartItemRepository.deleteById(itemId);
    }

    public void clearCart(Long userId) {
        User user = userRepository.findById(userId).orElseThrow();
        cartItemRepository.deleteByUser(user);
    }
}