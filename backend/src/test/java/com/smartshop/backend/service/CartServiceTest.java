package com.smartshop.backend.service;

import com.smartshop.backend.model.CartItem;
import com.smartshop.backend.model.Product;
import com.smartshop.backend.model.User;
import com.smartshop.backend.repository.CartItemRepository;
import com.smartshop.backend.repository.ProductRepository;
import com.smartshop.backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CartServiceTest {

    @Mock private CartItemRepository cartItemRepository;
    @Mock private ProductRepository productRepository;
    @Mock private UserRepository userRepository;

    @InjectMocks private CartService cartService;

    private User user;
    private Product product;

    @BeforeEach
    void setUp() {
        user = new User();
        user.setId(1L);
        user.setEmail("customer@test.com");

        product = new Product();
        product.setId(10L);
        product.setName("Runner X");
        product.setPrice(new BigDecimal("50.00"));
        product.setStockQuantity(5);
        product.setActive(true);
    }

    private void givenUserAndProduct() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(productRepository.findById(10L)).thenReturn(Optional.of(product));
    }

    @Test
    void rejectsZeroOrNegativeQuantity() {
        assertThatThrownBy(() -> cartService.addToCart(1L, 10L, 0, null))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> cartService.addToCart(1L, 10L, -2, null))
                .isInstanceOf(IllegalArgumentException.class);
        verifyNoInteractions(cartItemRepository);
    }

    @Test
    void rejectsDeletedProduct() {
        product.setActive(false);
        givenUserAndProduct();

        assertThatThrownBy(() -> cartService.addToCart(1L, 10L, 1, "42"))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("no longer available");
    }

    @Test
    void rejectsQuantityAboveStock() {
        givenUserAndProduct();
        when(cartItemRepository.findByUserAndProductIdAndSelectedSize(user, 10L, "42"))
                .thenReturn(Optional.empty());

        assertThatThrownBy(() -> cartService.addToCart(1L, 10L, 6, "42"))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("Only 5");
        verify(cartItemRepository, never()).save(any());
    }

    @Test
    void addsNewItemWhenNotInCart() {
        givenUserAndProduct();
        when(cartItemRepository.findByUserAndProductIdAndSelectedSize(user, 10L, "42"))
                .thenReturn(Optional.empty());
        when(cartItemRepository.save(any(CartItem.class))).thenAnswer(inv -> inv.getArgument(0));

        CartItem item = cartService.addToCart(1L, 10L, 2, "42");

        assertThat(item.getQuantity()).isEqualTo(2);
        assertThat(item.getSelectedSize()).isEqualTo("42");
        assertThat(item.getProduct()).isSameAs(product);
    }

    @Test
    void updatesQuantityOfExistingItem() {
        CartItem existing = new CartItem();
        existing.setId(7L);
        existing.setProduct(product);
        existing.setQuantity(1);
        when(cartItemRepository.findById(7L)).thenReturn(Optional.of(existing));
        when(cartItemRepository.save(any(CartItem.class))).thenAnswer(inv -> inv.getArgument(0));

        assertThat(cartService.updateQuantity(7L, 4).getQuantity()).isEqualTo(4);
    }

    @Test
    void updateQuantityRejectsInvalidOrTooLargeValues() {
        CartItem existing = new CartItem();
        existing.setId(7L);
        existing.setProduct(product);
        existing.setQuantity(1);

        assertThatThrownBy(() -> cartService.updateQuantity(7L, 0))
                .isInstanceOf(IllegalArgumentException.class);

        when(cartItemRepository.findById(7L)).thenReturn(Optional.of(existing));
        assertThatThrownBy(() -> cartService.updateQuantity(7L, 6))
                .isInstanceOf(IllegalStateException.class);
        verify(cartItemRepository, never()).save(any());
    }

    @Test
    void mergesQuantityWithExistingItemButRespectsStock() {
        CartItem existing = new CartItem();
        existing.setUser(user);
        existing.setProduct(product);
        existing.setQuantity(3);
        existing.setSelectedSize("42");

        givenUserAndProduct();
        when(cartItemRepository.findByUserAndProductIdAndSelectedSize(user, 10L, "42"))
                .thenReturn(Optional.of(existing));
        when(cartItemRepository.save(any(CartItem.class))).thenAnswer(inv -> inv.getArgument(0));

        assertThat(cartService.addToCart(1L, 10L, 2, "42").getQuantity()).isEqualTo(5);
        assertThatThrownBy(() -> cartService.addToCart(1L, 10L, 1, "42"))
                .isInstanceOf(IllegalStateException.class);
    }
}
