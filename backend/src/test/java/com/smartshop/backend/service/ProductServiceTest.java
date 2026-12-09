package com.smartshop.backend.service;

import com.smartshop.backend.model.Product;
import com.smartshop.backend.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock private ProductRepository productRepository;

    @InjectMocks private ProductService productService;

    private Product product(long id, boolean active) {
        Product p = new Product();
        p.setId(id);
        p.setName("Shoe " + id);
        p.setActive(active);
        return p;
    }

    @Test
    void activeLookupHidesDeletedProducts() {
        when(productRepository.findById(1L)).thenReturn(Optional.of(product(1, false)));
        when(productRepository.findById(2L)).thenReturn(Optional.of(product(2, true)));

        assertThat(productService.getActiveProductById(1L)).isEmpty();
        assertThat(productService.getActiveProductById(2L)).isPresent();
    }

    @Test
    void deleteOnlyHidesTheProduct() {
        Product p = product(3, true);
        when(productRepository.findById(3L)).thenReturn(Optional.of(p));

        productService.deleteProduct(3L);

        assertThat(p.getActive()).isFalse();
        verify(productRepository).save(p);
        verify(productRepository, never()).deleteById(any());
    }

    @Test
    void restoreMakesProductActiveAgain() {
        Product p = product(4, false);
        when(productRepository.findById(4L)).thenReturn(Optional.of(p));
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));

        Optional<Product> restored = productService.restoreProduct(4L);

        assertThat(restored).isPresent();
        assertThat(restored.get().getActive()).isTrue();
    }

    @Test
    void restoreMissingProductReturnsEmpty() {
        when(productRepository.findById(99L)).thenReturn(Optional.empty());

        assertThat(productService.restoreProduct(99L)).isEmpty();
        verify(productRepository, never()).save(any());
    }

    @Test
    void blankSearchReturnsAllActiveProducts() {
        List<Product> active = List.of(product(5, true));
        when(productRepository.findByActiveTrue()).thenReturn(active);

        assertThat(productService.searchProducts("   ")).isEqualTo(active);
        verify(productRepository, never()).findByNameContainingIgnoreCaseAndActiveTrue(any());
    }

    @Test
    void searchTrimsTheQuery() {
        productService.searchProducts("  runner ");

        verify(productRepository).findByNameContainingIgnoreCaseAndActiveTrue("runner");
    }
}
