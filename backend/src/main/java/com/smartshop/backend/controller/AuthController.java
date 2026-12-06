package com.smartshop.backend.controller;

import com.smartshop.backend.model.User;
import com.smartshop.backend.repository.UserRepository;
import com.smartshop.backend.service.JwtService;
import com.smartshop.backend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Map;
import java.security.SecureRandom;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {
    @Autowired
    private UserService userService;
    @Autowired
    private JwtService jwtService;
    @Autowired
    private AuthenticationManager authenticationManager;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private PasswordEncoder passwordEncoder;

    private static final int MAX_OTP_ATTEMPTS = 5;
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {
        if (isBlank(user.getEmail()) || isBlank(user.getFullName()) || isBlank(user.getPassword())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Full name, email and password are required"));
        }
        if (user.getPassword().length() < 6) {
            return ResponseEntity.badRequest().body(Map.of("message", "Password must be at least 6 characters"));
        }
        if (userService.emailExists(user.getEmail().trim().toLowerCase())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email already exists!"));
        }
        User saved = userService.registerUser(user);
        String token = jwtService.generateToken(saved.getEmail());
        return ResponseEntity.ok(Map.of(
                "token", token,
                "email", saved.getEmail(),
                "role", saved.getRole().name(),
                "userId", saved.getId()
        ));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> request) {
        Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.get("email"),
                        request.get("password")
                )
        );
        User user = userService.findByEmail(request.get("email")).orElseThrow();


        if (user.getRole() == User.Role.ADMIN) {
            String otp = generateOtp();
            user.setOtpCode(otp);
            user.setOtpExpiry(LocalDateTime.now().plusMinutes(5));
            user.setOtpAttempts(0);
            userRepository.save(user);


            return ResponseEntity.ok(Map.of(
                    "otpRequired", true,
                    "email", user.getEmail(),
                    "demoOtp", otp
            ));
        }

        String token = jwtService.generateToken(user.getEmail());
        return ResponseEntity.ok(Map.of(
                "token", token,
                "email", user.getEmail(),
                "role", user.getRole().name(),
                "userId", user.getId()
        ));
    }

    @PostMapping("/verify-admin-otp")
    public ResponseEntity<?> verifyAdminOtp(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        String otp = request.get("otp");

        User user = userService.findByEmail(email).orElse(null);
        String otpError = checkOtp(user, otp, "Please login again.");
        if (otpError != null) {
            return ResponseEntity.badRequest().body(Map.of("message", otpError));
        }

        clearOtp(user);
        userRepository.save(user);

        String token = jwtService.generateToken(user.getEmail());
        return ResponseEntity.ok(Map.of(
                "token", token,
                "email", user.getEmail(),
                "role", user.getRole().name(),
                "userId", user.getId()
        ));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        return userService.findByEmail(email).map(user -> {
            String otp = generateOtp();
            user.setOtpCode(otp);
            user.setOtpExpiry(LocalDateTime.now().plusMinutes(10));
            user.setOtpAttempts(0);
            userRepository.save(user);


            return ResponseEntity.ok(Map.of(
                    "message", "OTP generated. Check demoOtp field (demo mode).",
                    "demoOtp", otp
            ));
        }).orElse(ResponseEntity.badRequest().body(Map.of("message", "No account found with this email")));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        String otp = request.get("otp");
        String newPassword = request.get("newPassword");

        if (newPassword == null || newPassword.length() < 6) {
            return ResponseEntity.badRequest().body(Map.of("message", "New password must be at least 6 characters"));
        }

        User user = userService.findByEmail(email).orElse(null);
        String otpError = checkOtp(user, otp, "Please request a new one.");
        if (otpError != null) {
            return ResponseEntity.badRequest().body(Map.of("message", otpError));
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        clearOtp(user);
        userRepository.save(user);

        return ResponseEntity.ok(Map.of("message", "Password reset successfully"));
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }

    /** Returns an error message if the OTP is not valid, or null if it is correct. */
    private String checkOtp(User user, String otp, String retryHint) {
        if (user == null || user.getOtpCode() == null) {
            return "Invalid OTP";
        }
        if (user.getOtpExpiry() == null || user.getOtpExpiry().isBefore(LocalDateTime.now())) {
            clearOtp(user);
            userRepository.save(user);
            return "OTP expired. " + retryHint;
        }
        if (!user.getOtpCode().equals(otp)) {
            int attempts = (user.getOtpAttempts() == null ? 0 : user.getOtpAttempts()) + 1;
            if (attempts >= MAX_OTP_ATTEMPTS) {
                clearOtp(user);
                userRepository.save(user);
                return "Too many wrong attempts. " + retryHint;
            }
            user.setOtpAttempts(attempts);
            userRepository.save(user);
            return "Invalid OTP. " + (MAX_OTP_ATTEMPTS - attempts) + " attempt(s) left.";
        }
        return null;
    }

    private void clearOtp(User user) {
        user.setOtpCode(null);
        user.setOtpExpiry(null);
        user.setOtpAttempts(0);
    }

    private String generateOtp() {
        // SecureRandom makes the code unpredictable, unlike java.util.Random.
        int otp = 100000 + SECURE_RANDOM.nextInt(900000);
        return String.valueOf(otp);
    }
}