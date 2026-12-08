package com.smartshop.backend.service;

import com.smartshop.backend.model.Order;
import com.smartshop.backend.model.OrderItem;
import com.smartshop.backend.model.Product;
import com.smartshop.backend.model.User;
import com.smartshop.backend.repository.OrderRepository;
import com.smartshop.backend.repository.ProductRepository;
import com.smartshop.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.*;

/** Calculates the numbers shown on the admin dashboard from real data. */
@Service
@RequiredArgsConstructor
public class AdminStatsService {

    public static final int LOW_STOCK_THRESHOLD = 5;

    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;

    public Map<String, Object> getDashboardStats() {
        List<Product> products = productRepository.findByActiveTrue();
        List<Order> orders = orderRepository.findAllByOrderByCreatedAtDesc();

        List<Order> validOrders = orders.stream()
                .filter(o -> o.getStatus() != Order.OrderStatus.CANCELLED)
                .toList();

        BigDecimal revenue = validOrders.stream()
                .map(Order::getTotalAmount)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long customers = userRepository.findAll().stream()
                .filter(u -> u.getRole() == User.Role.CUSTOMER)
                .count();

        List<Map<String, Object>> lowStock = products.stream()
                .filter(p -> p.getStockQuantity() == null || p.getStockQuantity() < LOW_STOCK_THRESHOLD)
                .map(p -> Map.<String, Object>of(
                        "id", p.getId(),
                        "name", p.getName(),
                        "stockQuantity", p.getStockQuantity() == null ? 0 : p.getStockQuantity()))
                .toList();

        List<Map<String, Object>> recentOrders = orders.stream()
                .limit(5)
                .map(o -> Map.<String, Object>of(
                        "id", o.getId(),
                        "userEmail", o.getUser() != null ? o.getUser().getEmail() : "N/A",
                        "totalAmount", o.getTotalAmount() != null ? o.getTotalAmount() : BigDecimal.ZERO,
                        "status", o.getStatus().name()))
                .toList();

        // Units sold per product, from orders that were not cancelled.
        Map<String, Integer> unitsSold = new HashMap<>();
        for (Order order : validOrders) {
            if (order.getOrderItems() == null) continue;
            for (OrderItem item : order.getOrderItems()) {
                String name = item.getProductName() != null ? item.getProductName()
                        : item.getProduct() != null ? item.getProduct().getName() : "Unknown";
                unitsSold.merge(name, item.getQuantity() == null ? 0 : item.getQuantity(), Integer::sum);
            }
        }
        List<Map<String, Object>> topProducts = unitsSold.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                .limit(5)
                .map(e -> Map.<String, Object>of("name", e.getKey(), "sales", e.getValue()))
                .toList();

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("products", products.size());
        stats.put("orders", orders.size());
        stats.put("revenue", revenue);
        stats.put("customers", customers);
        stats.put("lowStock", lowStock);
        stats.put("recentOrders", recentOrders);
        stats.put("topProducts", topProducts);
        return stats;
    }
}
