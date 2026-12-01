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
        User user = userRepository.findById(userId).orElseThrow();
        Product product = productRepository.findById(productId).orElseThrow();

        return cartItemRepository.findByUserAndProductIdAndSelectedSize(user, productId, selectedSize)
                .map(existing -> {
                    existing.setQuantity(existing.getQuantity() + quantity);
                    return cartItemRepository.save(existing);
                })
                .orElseGet(() -> {
                    CartItem cartItem = new CartItem();
                    cartItem.setUser(user);
                    cartItem.setProduct(product);
                    cartItem.setQuantity(quantity);
                    cartItem.setSelectedSize(selectedSize);
                    return cartItemRepository.save(cartItem);
                });
    }

    public List<CartItem> getCartItems(Long userId) {
        User user = userRepository.findById(userId).orElseThrow();
        return cartItemRepository.findByUser(user);
    }

    public void removeItem(Long itemId) {
        cartItemRepository.deleteById(itemId);
    }

    public void clearCart(Long userId) {
        User user = userRepository.findById(userId).orElseThrow();
        cartItemRepository.deleteByUser(user);
    }
}