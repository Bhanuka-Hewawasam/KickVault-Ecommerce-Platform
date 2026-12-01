package com.smartshop.backend.repository;

import com.smartshop.backend.model.CartItem;
import com.smartshop.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Optional;

@Repository
public interface CartItemRepository extends JpaRepository<CartItem, Long> {

    List<CartItem> findByUser(User user);
    Optional<CartItem> findByUserAndProductId(User user, Long productId);
    Optional<CartItem> findByUserAndProductIdAndSelectedSize(User user, Long productId, String selectedSize);

    @Transactional
    void deleteByUser(User user);
}