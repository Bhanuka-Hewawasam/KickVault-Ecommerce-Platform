package com.smartshop.backend.service;


import com.smartshop.backend.model.Product;
import com.smartshop.backend.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor

public class ProductService {
    private final ProductRepository productRepository;

    public List<Product> getAllProducts() {
        return productRepository.findByActiveTrue();
    }

    /** Admin view: active and hidden products, newest first. */
    public List<Product> getAllProductsIncludingHidden() {
        return productRepository.findAllByOrderByIdDesc();
    }

    public Optional<Product> restoreProduct(Long id) {
        return productRepository.findById(id).map(product -> {
            product.setActive(true);
            return productRepository.save(product);
        });
    }

    public Optional<Product> getProductById(Long id) {
        return productRepository.findById(id);
    }

    /** Same as getProductById, but hidden (deleted) products are treated as missing. */
    public Optional<Product> getActiveProductById(Long id) {
        return productRepository.findById(id)
                .filter(p -> Boolean.TRUE.equals(p.getActive()));
    }

    public List<Product> getProductsByCategory(String category) {
        return productRepository.findByCategoryIgnoreCaseAndActiveTrue(category);
    }

    public List<Product> searchProducts(String name) {
        if (name == null || name.trim().isEmpty()) {
            return getAllProducts();
        }
        return productRepository.findByNameContainingIgnoreCaseAndActiveTrue(name.trim());
    }

    public Product saveProduct(Product product) {
        return productRepository.save(product);
    }

    public void deleteProduct(Long id) {
        productRepository.findById(id).ifPresent(product -> {
            product.setActive(false);
            productRepository.save(product);
        });
    }
}
