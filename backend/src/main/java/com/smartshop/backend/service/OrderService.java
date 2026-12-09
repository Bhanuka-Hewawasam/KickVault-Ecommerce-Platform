package com.smartshop.backend.service;

import com.smartshop.backend.model.*;
import com.smartshop.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderService {
    private final OrderRepository orderRepository;
    private final CartItemRepository cartItemRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository; // NEW

    @Transactional
    public Order placeOrder(Long userId, String shippingAddress) {
        if (shippingAddress == null || shippingAddress.trim().isEmpty()) {
            throw new IllegalArgumentException("Shipping address is required");
        }

        User user = userRepository.findById(userId).orElseThrow();
        List<CartItem> cartItems = cartItemRepository.findByUser(user);

        if (cartItems.isEmpty()) {
            throw new IllegalStateException("Cart is empty!");
        }

        for (CartItem item : cartItems) {
            Product product = item.getProduct();
            if (!Boolean.TRUE.equals(product.getActive())) {
                throw new IllegalStateException(product.getName() + " is no longer available. Please remove it from your cart.");
            }
            if (product.getStockQuantity() < item.getQuantity()) {
                throw new IllegalStateException(
                        "Insufficient stock for " + product.getName() +
                                ". Available: " + product.getStockQuantity()
                );
            }
        }

        Order order = new Order();
        order.setUser(user);
        order.setShippingAddress(shippingAddress.trim());

        List<OrderItem> orderItems = cartItems.stream().map(cartItem -> {
            OrderItem item = new OrderItem();
            item.setOrder(order);
            item.setProduct(cartItem.getProduct());
            item.setQuantity(cartItem.getQuantity());
            item.setUnitPrice(cartItem.getProduct().getPrice());
            item.setProductName(cartItem.getProduct().getName());
            item.setSelectedSize(cartItem.getSelectedSize());
            return item;
        }).toList();

        order.setOrderItems(orderItems);

        BigDecimal total = orderItems.stream()
                .map(i -> i.getUnitPrice().multiply(BigDecimal.valueOf(i.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        order.setTotalAmount(total);

        Order savedOrder = orderRepository.save(order);



        for (CartItem item : cartItems) {
            Product product = item.getProduct();
            product.setStockQuantity(product.getStockQuantity() - item.getQuantity());
            productRepository.save(product);
        }


        cartItemRepository.deleteByUser(user);

        return savedOrder;
    }

    public List<Order> getUserOrders(Long userId) {
        User user = userRepository.findById(userId).orElseThrow();
        return orderRepository.findByUserOrderByCreatedAtDesc(user);
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc();
    }

    /** Customers may cancel their own order only while it is still PENDING. */
    @Transactional
    public Order cancelByCustomer(Long orderId) {
        Order order = orderRepository.findById(orderId).orElseThrow();
        if (order.getStatus() != Order.OrderStatus.PENDING) {
            throw new IllegalStateException("Only pending orders can be cancelled. This order is " + order.getStatus() + ".");
        }
        return updateStatus(orderId, Order.OrderStatus.CANCELLED);
    }

    public Long getOrderOwnerId(Long orderId) {
        return orderRepository.findById(orderId).orElseThrow().getUser().getId();
    }

    @Transactional
    public Order updateStatus(Long orderId, Order.OrderStatus status) {
        Order order = orderRepository.findById(orderId).orElseThrow();
        Order.OrderStatus current = order.getStatus();

        if (current == status) {
            return order;
        }
        if (current == Order.OrderStatus.CANCELLED || current == Order.OrderStatus.DELIVERED) {
            throw new IllegalStateException("Order #" + orderId + " is already " + current + " and cannot be changed");
        }
        // Orders only move forward (PENDING -> CONFIRMED -> SHIPPED -> DELIVERED),
        // or get cancelled. Going back, e.g. SHIPPED -> PENDING, is not allowed.
        if (status != Order.OrderStatus.CANCELLED && status.ordinal() < current.ordinal()) {
            throw new IllegalStateException("Order #" + orderId + " cannot go back from " + current + " to " + status);
        }

        // Put the items back into stock when an order is cancelled.
        if (status == Order.OrderStatus.CANCELLED) {
            for (OrderItem item : order.getOrderItems()) {
                Product product = item.getProduct();
                product.setStockQuantity(product.getStockQuantity() + item.getQuantity());
                productRepository.save(product);
            }
        }

        order.setStatus(status);
        return orderRepository.save(order);
    }
}