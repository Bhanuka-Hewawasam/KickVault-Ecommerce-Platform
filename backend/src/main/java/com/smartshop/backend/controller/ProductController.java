package com.smartshop.backend.controller;

import com.smartshop.backend.model.Product;
import com.smartshop.backend.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    @Autowired
    private ProductService productService;

    @GetMapping
    public List<Product> getAllProducts() {
        return productService.getAllProducts();
    }

    @GetMapping("/all")
    public List<Product> getAllProductsForAdmin() {
        return productService.getAllProducts();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Product> getProductById(@PathVariable Long id) {
        // Deleted products are only soft-hidden, so do not show them to shoppers.
        return productService.getActiveProductById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/category/{category}")
    public List<Product> getByCategory(@PathVariable String category) {
        return productService.getProductsByCategory(category);
    }

    @GetMapping("/search")
    public List<Product> searchProducts(@RequestParam String name) {
        return productService.searchProducts(name);
    }

    @PostMapping
    public Product createProduct(@RequestBody Product product) {
        validateProduct(product, true);
        product.setId(null);
        product.setActive(true);
        return productService.saveProduct(product);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Product> updateProduct(@PathVariable Long id, @RequestBody Product product) {
        validateProduct(product, false);
        return productService.getProductById(id).map(existing -> {
            // Only overwrite fields that were sent, so a partial update
            // (e.g. from the admin form) does not wipe colors, status or dates.
            if (product.getName() != null) existing.setName(product.getName());
            if (product.getDescription() != null) existing.setDescription(product.getDescription());
            if (product.getPrice() != null) existing.setPrice(product.getPrice());
            if (product.getStockQuantity() != null) existing.setStockQuantity(product.getStockQuantity());
            if (product.getImageUrl() != null) existing.setImageUrl(product.getImageUrl());
            if (product.getCategory() != null) existing.setCategory(product.getCategory());
            if (product.getAvailableColors() != null) existing.setAvailableColors(product.getAvailableColors());
            if (product.getAvailableSizes() != null) existing.setAvailableSizes(product.getAvailableSizes());
            return ResponseEntity.ok(productService.saveProduct(existing));
        }).orElse(ResponseEntity.notFound().build());
    }

    /**
     * Basic checks so products cannot be saved with a missing name or a
     * negative price or stock. On update, fields that were not sent are skipped.
     */
    private void validateProduct(Product product, boolean isNew) {
        if (isNew || product.getName() != null) {
            if (product.getName() == null || product.getName().trim().isEmpty()) {
                throw new IllegalArgumentException("Product name is required");
            }
            product.setName(product.getName().trim());
        }
        if (isNew && product.getPrice() == null) {
            throw new IllegalArgumentException("Product price is required");
        }
        if (product.getPrice() != null && product.getPrice().signum() <= 0) {
            throw new IllegalArgumentException("Product price must be greater than 0");
        }
        if (product.getStockQuantity() != null && product.getStockQuantity() < 0) {
            throw new IllegalArgumentException("Stock quantity cannot be negative");
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
        return ResponseEntity.ok().build();
    }

}
