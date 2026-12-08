package com.smartshop.backend.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;

@Data
@Entity
@Table(name = "order_items")
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "product_id")
    @JsonIgnoreProperties({"orderItems", "cartItems"})
    private Product product;

    @ManyToOne
    @JoinColumn(name = "order_id")
    @JsonIgnoreProperties({"orderItems", "user"})
    private Order order;

    private Integer quantity;
    private BigDecimal unitPrice;

    // Snapshot of the product name at order time, so order history stays
    // correct even if the product is later renamed or deleted.
    private String productName;
    private String selectedSize;
}