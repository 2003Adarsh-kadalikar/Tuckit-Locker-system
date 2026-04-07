package com.tuckit.controller;

import com.tuckit.dto.request.LoginRequest;
import com.tuckit.dto.request.SignupRequest;
import com.tuckit.dto.request.UpdateProfileRequest;
import com.tuckit.dto.response.AuthResponse;
import com.tuckit.security.TuckitUserPrincipal;
import com.tuckit.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/signup")
    public ResponseEntity<AuthResponse> signup(@Valid @RequestBody SignupRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.signup(req));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest req) {
        return ResponseEntity.ok(authService.login(req));
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(@AuthenticationPrincipal TuckitUserPrincipal principal) {
        return ResponseEntity.ok(
            java.util.Map.of("user", authService.me(principal.getId()))
        );
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(
        @AuthenticationPrincipal TuckitUserPrincipal principal,
        @RequestBody UpdateProfileRequest req
    ) {
        return ResponseEntity.ok(
            java.util.Map.of("user", authService.updateProfile(principal.getId(), req))
        );
    }

    @GetMapping("/health")
    public ResponseEntity<?> health() {
        return ResponseEntity.ok(java.util.Map.of(
            "status", "OK",
            "message", "Tuckit server is running",
            "time", java.time.LocalDateTime.now().toString()
        ));
    }
}
