package com.smartshop.backend.service;

import com.smartshop.backend.model.User;
import com.smartshop.backend.repository.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserServiceAndAccessGuardTest {

    @Mock private UserRepository userRepository;
    @Mock private PasswordEncoder passwordEncoder;

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    private User user(long id, String email, User.Role role) {
        User u = new User();
        u.setId(id);
        u.setEmail(email);
        u.setPassword("hashed");
        u.setFullName("Test User");
        u.setRole(role);
        return u;
    }

    private void loginAs(User u) {
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(u.getEmail(), null, List.of()));
        when(userRepository.findByEmail(u.getEmail())).thenReturn(Optional.of(u));
    }

    @Test
    void registerAlwaysCreatesCustomerAndNormalizesEmail() {
        UserService userService = new UserService(userRepository, passwordEncoder);
        when(passwordEncoder.encode("secret1")).thenReturn("encoded");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        User request = new User();
        request.setId(99L);
        request.setEmail("  New.User@Mail.com ");
        request.setPassword("secret1");
        request.setFullName("New User");
        request.setRole(User.Role.ADMIN);

        User saved = userService.registerUser(request);

        assertThat(saved.getRole()).isEqualTo(User.Role.CUSTOMER);
        assertThat(saved.getId()).isNull();
        assertThat(saved.getEmail()).isEqualTo("new.user@mail.com");
        assertThat(saved.getPassword()).isEqualTo("encoded");
    }

    @Test
    void blockedUserIsLocked() {
        UserService userService = new UserService(userRepository, passwordEncoder);
        User blocked = user(5L, "blocked@mail.com", User.Role.CUSTOMER);
        blocked.setBlocked(true);
        when(userRepository.findByEmail("blocked@mail.com")).thenReturn(Optional.of(blocked));

        UserDetails details = userService.loadUserByUsername("blocked@mail.com");

        assertThat(details.isAccountNonLocked()).isFalse();
    }

    @Test
    void customerCanAccessOwnDataOnly() {
        AccessGuard guard = new AccessGuard(userRepository);
        loginAs(user(1L, "a@mail.com", User.Role.CUSTOMER));

        assertThatCode(() -> guard.requireSelfOrAdmin(1L)).doesNotThrowAnyException();
        assertThatThrownBy(() -> guard.requireSelfOrAdmin(2L)).isInstanceOf(AccessDeniedException.class);
    }

    @Test
    void adminCanAccessAnyUser() {
        AccessGuard guard = new AccessGuard(userRepository);
        loginAs(user(10L, "admin@mail.com", User.Role.ADMIN));

        assertThatCode(() -> guard.requireSelfOrAdmin(2L)).doesNotThrowAnyException();
    }

    @Test
    void anonymousRequestIsDenied() {
        AccessGuard guard = new AccessGuard(userRepository);

        assertThatThrownBy(() -> guard.requireSelfOrAdmin(1L)).isInstanceOf(AccessDeniedException.class);
    }
}
