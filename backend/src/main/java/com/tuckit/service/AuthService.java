package com.tuckit.service;

import com.tuckit.dto.request.LoginRequest;
import com.tuckit.dto.request.SignupRequest;
import com.tuckit.dto.request.UpdateProfileRequest;
import com.tuckit.dto.response.AuthResponse;
import com.tuckit.model.User;
import com.tuckit.repository.UserRepository;
import com.tuckit.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    @Autowired private UserRepository userRepo;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtUtil jwtUtil;

    public AuthResponse signup(SignupRequest req) {
        String email = req.getEmail().toLowerCase().trim();
        if (userRepo.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                "Email already registered. Please login.");
        }

        User user = new User();
        user.setName(req.getName().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        user = userRepo.save(user);

        String token = jwtUtil.generateToken(user.getId(), user.getName(), user.getEmail());
        return new AuthResponse(token,
            new AuthResponse.UserInfo(user.getId(), user.getName(), user.getEmail()));
    }

    public AuthResponse login(LoginRequest req) {
        String email = req.getEmail().toLowerCase().trim();
        User user = userRepo.findByEmail(email)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                "Invalid email or password"));

        if (!passwordEncoder.matches(req.getPassword(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }

        String token = jwtUtil.generateToken(user.getId(), user.getName(), user.getEmail());
        return new AuthResponse(token, toUserInfo(user));
    }

    public AuthResponse.UserInfo me(String userId) {
        User user = userRepo.findById(userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        return toUserInfo(user);
    }

    public AuthResponse.UserInfo updateProfile(String userId, UpdateProfileRequest req) {
        User user = userRepo.findById(userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        if (req.getMobileNumber() != null) user.setMobileNumber(req.getMobileNumber().trim());
        if (req.getAddress() != null) user.setAddress(req.getAddress().trim());
        // Aadhaar only settable once
        if (req.getAadhaarNumber() != null
                && (user.getAadhaarNumber() == null || user.getAadhaarNumber().isBlank())) {
            user.setAadhaarNumber(req.getAadhaarNumber().trim());
        }
        if (req.getBackupPersonName() != null) user.setBackupPersonName(req.getBackupPersonName().trim());
        if (req.getBackupPersonPhone() != null) user.setBackupPersonPhone(req.getBackupPersonPhone().trim());

        boolean complete = notBlank(user.getMobileNumber())
            && notBlank(user.getAddress())
            && notBlank(user.getAadhaarNumber())
            && notBlank(user.getBackupPersonName())
            && notBlank(user.getBackupPersonPhone());
        user.setProfileComplete(complete);

        user = userRepo.save(user);
        return toUserInfo(user);
    }

    // ── Helpers ──────────────────────────────────────────────────
    private boolean notBlank(String s) { return s != null && !s.isBlank(); }

    private AuthResponse.UserInfo toUserInfo(User u) {
        AuthResponse.UserInfo info = new AuthResponse.UserInfo(u.getId(), u.getName(), u.getEmail());
        info.setMobileNumber(u.getMobileNumber());
        info.setAddress(u.getAddress());
        info.setAadhaarNumber(u.getAadhaarNumber());
        info.setBackupPersonName(u.getBackupPersonName());
        info.setBackupPersonPhone(u.getBackupPersonPhone());
        info.setProfileComplete(u.getProfileComplete());
        return info;
    }
}
