package com.smartshop.backend.service;

import com.smartshop.backend.model.*;
import com.smartshop.backend.repository.CartItemRepository;
import com.smartshop.backend.repository.OrderRepository;
import com.smartshop.backend.repository.ProductRepository;
import com.smartshop.backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock private OrderRepository orderRepository;
    @Mock private CartItemRepository cartItemRepository;
    @Mock private UserRepository userRepository;
    @Mock private ProductRepository productRepository;

    @InjectMocks private OrderService orderService;

    private User user;
    private Product product;

    @BeforeEach
    void setUp() {
        user = new User();
        user.setId(1L);

        product = new Product();
        product.setId(10L);
        product.setName("Runner X");
        product.setPrice(new BigDecimal("49.99"));
        product.setStockQuantity(5);
        product.setActive(true);
    }

    private CartItem cartItem(int quantity) {
        CartItem item = new CartItem();
        item.setUser(user);
        item.setProduct(product);
        item.setQuantity(quantity);
        return item;
    }

    @Test
    void rejectsMissingShippingAddress() {
        assertThatThrownBy(() -> orderService.placeOrder(1L, "  "))
                .isInstanceOf(IllegalArgumentException.class);
        verifyNoInteractions(orderRepository);
    }

    @Test
    void rejectsEmptyCart() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(cartItemRepository.findByUser(user)).thenReturn(List.of());

        assertThatThrownBy(() -> orderService.placeOrder(1L, "Colombo"))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("Cart is empty");
    }

    @Test
    void rejectsInsufficientStock() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(cartItemRepository.findByUser(user)).thenReturn(List.of(cartItem(6)));

        assertThatThrownBy(() -> orderService.placeOrder(1L, "Colombo"))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("Insufficient stock");
        verify(orderRepository, never()).save(any());
    }

    @Test
    void placesOrderCalculatesTotalReducesStockAndClearsCart() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(cartItemRepository.findByUser(user)).thenReturn(List.of(cartItem(2)));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));

        Order order = orderService.placeOrder(1L, " Colombo 07 ");

        assertThat(order.getTotalAmount()).isEqualByComparingTo("99.98");
        assertThat(order.getShippingAddress()).isEqualTo("Colombo 07");
        assertThat(order.getOrderItems()).hasSize(1);
        assertThat(product.getStockQuantity()).isEqualTo(3);
        verify(cartItemRepository).deleteByUser(user);
    }

    @Test
    void cancellingAnOrderRestoresStock() {
        OrderItem item = new OrderItem();
        item.setProduct(product);
        item.setQuantity(2);

        Order order = new Order();
        order.setId(100L);
        order.setStatus(Order.OrderStatus.PENDING);
        order.setOrderItems(List.of(item));

        when(orderRepository.findById(100L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));

        Order updated = orderService.updateStatus(100L, Order.OrderStatus.CANCELLED);

        assertThat(updated.getStatus()).isEqualTo(Order.OrderStatus.CANCELLED);
        assertThat(product.getStockQuantity()).isEqualTo(7);
    }

    @Test
    void customerCanCancelPendingOrder() {
        OrderItem item = new OrderItem();
        item.setProduct(product);
        item.setQuantity(1);

        Order order = new Order();
        order.setId(200L);
        order.setStatus(Order.OrderStatus.PENDING);
        order.setOrderItems(List.of(item));
        when(orderRepository.findById(200L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));

        assertThat(orderService.cancelByCustomer(200L).getStatus()).isEqualTo(Order.OrderStatus.CANCELLED);
        assertThat(product.getStockQuantity()).isEqualTo(6);
    }

    @Test
    void customerCannotCancelShippedOrder() {
        Order order = new Order();
        order.setId(201L);
        order.setStatus(Order.OrderStatus.SHIPPED);
        when(orderRepository.findById(201L)).thenReturn(Optional.of(order));

        assertThatThrownBy(() -> orderService.cancelByCustomer(201L))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("Only pending orders");
        verify(orderRepository, never()).save(any());
    }

    @Test
    void deliveredOrderCannotBeChanged() {
        Order order = new Order();
        order.setId(100L);
        order.setStatus(Order.OrderStatus.DELIVERED);
        when(orderRepository.findById(100L)).thenReturn(Optional.of(order));

        assertThatThrownBy(() -> orderService.updateStatus(100L, Order.OrderStatus.CANCELLED))
                .isInstanceOf(IllegalStateException.class);
        verify(orderRepository, never()).save(any());
    }

    @Test
    void shippedOrderCannotGoBackToPending() {
        Order order = new Order();
        order.setId(100L);
        order.setStatus(Order.OrderStatus.SHIPPED);
        when(orderRepository.findById(100L)).thenReturn(Optional.of(order));

        assertThatThrownBy(() -> orderService.updateStatus(100L, Order.OrderStatus.PENDING))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("cannot go back");
        verify(orderRepository, never()).save(any());
    }

    @Test
    void orderCanMoveForward() {
        Order order = new Order();
        order.setId(100L);
        order.setStatus(Order.OrderStatus.CONFIRMED);
        when(orderRepository.findById(100L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));

        assertThat(orderService.updateStatus(100L, Order.OrderStatus.SHIPPED).getStatus())
                .isEqualTo(Order.OrderStatus.SHIPPED);
    }
}
