package com.smartshop.backend.controller;

import com.smartshop.backend.model.Product;
import com.smartshop.backend.service.AdminStatsService;
import com.smartshop.backend.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminStatsService adminStatsService;
    private final ProductService productService;

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        return ResponseEntity.ok(adminStatsService.getDashboardStats());
    }

    /** Every product, including ones that were deleted (hidden from the shop). */
    @GetMapping("/products")
    public List<Product> getAllProductsIncludingHidden() {
        return productService.getAllProductsIncludingHidden();
    }

    /** Bring a deleted product back to the shop. */
    @PutMapping("/products/{id}/restore")
    public ResponseEntity<Product> restoreProduct(@PathVariable Long id) {
        return productService.restoreProduct(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
