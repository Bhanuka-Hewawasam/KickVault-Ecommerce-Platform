package com.smartshop.backend.service;

import com.smartshop.backend.model.User;
import com.smartshop.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

/**
 * Checks that the logged-in user is allowed to act on a given user's data.
 * Customers can only access their own cart, orders and profile; admins can access any.
 */
@Component
@RequiredArgsConstructor
public class AccessGuard {

    private final UserRepository userRepository;

    public User currentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            throw new AccessDeniedException("Not logged in");
        }
        return userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new AccessDeniedException("Not logged in"));
    }

    public void requireSelfOrAdmin(Long userId) {
        User current = currentUser();
        boolean isAdmin = current.getRole() == User.Role.ADMIN;
        if (!isAdmin && !current.getId().equals(userId)) {
            throw new AccessDeniedException("You can only access your own account");
        }
    }
}
