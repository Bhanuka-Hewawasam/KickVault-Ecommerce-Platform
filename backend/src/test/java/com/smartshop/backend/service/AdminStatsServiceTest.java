package com.smartshop.backend.service;

import com.smartshop.backend.model.Order;
import com.smartshop.backend.model.OrderItem;
import com.smartshop.backend.model.Product;
import com.smartshop.backend.model.User;
import com.smartshop.backend.repository.OrderRepository;
import com.smartshop.backend.repository.ProductRepository;
import com.smartshop.backend.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminStatsServiceTest {

    @Mock private ProductRepository productRepository;
    @Mock private OrderRepository orderRepository;
    @Mock private UserRepository userRepository;

    @InjectMocks private AdminStatsService adminStatsService;

    private Product product(long id, String name, Integer stock) {
        Product p = new Product();
        p.setId(id);
        p.setName(name);
        p.setStockQuantity(stock);
        p.setActive(true);
        return p;
    }

    private User user(long id, User.Role role) {
        User u = new User();
        u.setId(id);
        u.setEmail("user" + id + "@test.com");
        u.setRole(role);
        return u;
    }

    private Order order(long id, String total, Order.OrderStatus status, OrderItem... items) {
        Order o = new Order();
        o.setId(id);
        o.setUser(user(id, User.Role.CUSTOMER));
        o.setTotalAmount(new BigDecimal(total));
        o.setStatus(status);
        o.setOrderItems(List.of(items));
        return o;
    }

    private OrderItem item(String productName, int quantity) {
        OrderItem i = new OrderItem();
        i.setProductName(productName);
        i.setQuantity(quantity);
        return i;
    }

    @Test
    void emptyStoreGivesZeroStats() {
        when(productRepository.findByActiveTrue()).thenReturn(List.of());
        when(orderRepository.findAllByOrderByCreatedAtDesc()).thenReturn(List.of());
        when(userRepository.findAll()).thenReturn(List.of());

        Map<String, Object> stats = adminStatsService.getDashboardStats();

        assertThat(stats.get("products")).isEqualTo(0);
        assertThat(stats.get("orders")).isEqualTo(0);
        assertThat(stats.get("revenue")).isEqualTo(BigDecimal.ZERO);
        assertThat(stats.get("customers")).isEqualTo(0L);
        assertThat((List<?>) stats.get("topProducts")).isEmpty();
    }

    @Test
    void revenueAndTopProductsIgnoreCancelledOrders() {
        when(productRepository.findByActiveTrue()).thenReturn(List.of());
        when(orderRepository.findAllByOrderByCreatedAtDesc()).thenReturn(List.of(
                order(1, "100.00", Order.OrderStatus.DELIVERED, item("Runner X", 2)),
                order(2, "50.00", Order.OrderStatus.CANCELLED, item("Trail Pro", 10)),
                order(3, "25.50", Order.OrderStatus.PENDING, item("Runner X", 1), item("Court Low", 1))));
        when(userRepository.findAll()).thenReturn(List.of());

        Map<String, Object> stats = adminStatsService.getDashboardStats();

        assertThat(stats.get("orders")).isEqualTo(3);
        assertThat((BigDecimal) stats.get("revenue")).isEqualByComparingTo("125.50");

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> top = (List<Map<String, Object>>) stats.get("topProducts");
        assertThat(top).hasSize(2);
        assertThat(top.get(0)).containsEntry("name", "Runner X").containsEntry("sales", 3);
        assertThat(top).noneMatch(m -> "Trail Pro".equals(m.get("name")));
    }

    @Test
    void lowStockAndCustomerCount() {
        when(productRepository.findByActiveTrue()).thenReturn(List.of(
                product(1, "Plenty", 20),
                product(2, "Almost Gone", 2),
                product(3, "No Stock Set", null)));
        when(orderRepository.findAllByOrderByCreatedAtDesc()).thenReturn(List.of());
        when(userRepository.findAll()).thenReturn(List.of(
                user(1, User.Role.CUSTOMER),
                user(2, User.Role.CUSTOMER),
                user(3, User.Role.ADMIN)));

        Map<String, Object> stats = adminStatsService.getDashboardStats();

        assertThat(stats.get("products")).isEqualTo(3);
        assertThat(stats.get("customers")).isEqualTo(2L);

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> lowStock = (List<Map<String, Object>>) stats.get("lowStock");
        assertThat(lowStock).extracting(m -> m.get("name"))
                .containsExactly("Almost Gone", "No Stock Set");
        assertThat(lowStock.get(1)).containsEntry("stockQuantity", 0);
    }

    @Test
    void recentOrdersAreLimitedToFive() {
        when(productRepository.findByActiveTrue()).thenReturn(List.of());
        when(orderRepository.findAllByOrderByCreatedAtDesc()).thenReturn(List.of(
                order(6, "1.00", Order.OrderStatus.PENDING),
                order(5, "1.00", Order.OrderStatus.PENDING),
                order(4, "1.00", Order.OrderStatus.PENDING),
                order(3, "1.00", Order.OrderStatus.PENDING),
                order(2, "1.00", Order.OrderStatus.PENDING),
                order(1, "1.00", Order.OrderStatus.PENDING)));
        when(userRepository.findAll()).thenReturn(List.of());

        Map<String, Object> stats = adminStatsService.getDashboardStats();

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> recent = (List<Map<String, Object>>) stats.get("recentOrders");
        assertThat(recent).hasSize(5);
        assertThat(recent.get(0)).containsEntry("id", 6L).containsEntry("userEmail", "user6@test.com");
    }
}
