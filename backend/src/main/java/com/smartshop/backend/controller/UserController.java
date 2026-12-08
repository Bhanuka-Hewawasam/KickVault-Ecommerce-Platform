package com.smartshop.backend.controller;

import com.smartshop.backend.model.User;
import com.smartshop.backend.repository.UserRepository;
import com.smartshop.backend.service.AccessGuard;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AccessGuard accessGuard;

    @GetMapping("/all")
    public ResponseEntity<?> getAllUsers() {
        List<Map<String, Object>> users = userRepository.findAll().stream()
                .map(this::toMap)
                .collect(Collectors.toList());
        return ResponseEntity.ok(users);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getUserById(@PathVariable Long id) {
        accessGuard.requireSelfOrAdmin(id);
        return userRepository.findById(id)
                .map(u -> ResponseEntity.ok(toMap(u)))
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateUser(@PathVariable Long id, @RequestBody Map<String, String> request) {
        accessGuard.requireSelfOrAdmin(id);
        return userRepository.findById(id)
                .map(u -> {
                    String fullName = request.get("fullName");
                    String phone = request.get("phone");
                    String address = request.get("address");

                    if (fullName != null) {
                        if (fullName.isBlank()) {
                            throw new IllegalArgumentException("Full name cannot be empty");
                        }
                        if (fullName.trim().length() > 100) {
                            throw new IllegalArgumentException("Full name must be 100 characters or less");
                        }
                        u.setFullName(fullName.trim());
                    }
                    if (phone != null) {
                        String cleaned = phone.trim();
                        if (!cleaned.isEmpty() && !cleaned.matches("^\\+?[0-9 ()-]{7,20}$")) {
                            throw new IllegalArgumentException("Phone number is not valid");
                        }
                        u.setPhone(cleaned);
                    }
                    if (address != null) {
                        if (address.trim().length() > 255) {
                            throw new IllegalArgumentException("Address must be 255 characters or less");
                        }
                        u.setAddress(address.trim());
                    }
                    userRepository.save(u);
                    return ResponseEntity.ok(toMap(u));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}/password")
    public ResponseEntity<?> changePassword(@PathVariable Long id, @RequestBody Map<String, String> request) {
        accessGuard.requireSelfOrAdmin(id);
        return userRepository.findById(id)
                .map(u -> {
                    String currentPassword = request.get("currentPassword");
                    String newPassword = request.get("newPassword");

                    if (currentPassword == null || newPassword == null) {
                        return ResponseEntity.badRequest().body(Map.of("message", "currentPassword and newPassword are required"));
                    }

                    if (!passwordEncoder.matches(currentPassword, u.getPassword())) {
                        return ResponseEntity.badRequest().body(Map.of("message", "Current password is incorrect"));
                    }

                    u.setPassword(passwordEncoder.encode(newPassword));
                    userRepository.save(u);
                    return ResponseEntity.ok(Map.of("message", "Password updated successfully"));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}/block")
    public ResponseEntity<?> setBlocked(@PathVariable Long id, @RequestBody Map<String, Boolean> request) {
        Boolean blocked = request.get("blocked");
        if (blocked == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "blocked (true/false) is required"));
        }
        return userRepository.findById(id)
                .map(u -> {
                    if (u.getRole() == User.Role.ADMIN) {
                        return ResponseEntity.badRequest().body(Map.of("message", "Admin accounts cannot be blocked"));
                    }
                    u.setBlocked(blocked);
                    userRepository.save(u);
                    return ResponseEntity.ok(toMap(u));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    private Map<String, Object> toMap(User u) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", u.getId());
        map.put("fullName", u.getFullName());
        map.put("email", u.getEmail());
        map.put("phone", u.getPhone());
        map.put("address", u.getAddress());
        map.put("role", u.getRole().name());
        map.put("blocked", u.isBlocked());
        map.put("createdAt", u.getCreatedAt());
        return map;
    }
}