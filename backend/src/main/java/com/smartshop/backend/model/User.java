package com.smartshop.backend.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "users")

public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String email;

    // Accepted when registering, but never written back in API responses.
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    @Column(nullable = false)
    private String password;

    @Column(nullable = false)
    private String fullName;

    @Enumerated(EnumType.STRING)
    private Role role = Role.CUSTOMER;

    private String phone;
    private String address;

    // Blocked customers cannot log in or use their existing token.
    private Boolean blocked = false;

    public boolean isBlocked() {
        return Boolean.TRUE.equals(blocked);
    }

    @JsonIgnore
    private String otpCode;

    @JsonIgnore
    private LocalDateTime otpExpiry;

    @JsonIgnore
    private Integer otpAttempts = 0;


    @Column(updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public enum Role {
        CUSTOMER, ADMIN
    }
}