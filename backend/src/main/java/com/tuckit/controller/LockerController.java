package com.tuckit.controller;

import com.tuckit.dto.request.*;
import com.tuckit.security.TuckitUserPrincipal;
import com.tuckit.service.LockerService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/lockers")
public class LockerController {

    @Autowired
    private LockerService lockerService;

    /** GET /api/lockers — all lockers with booking info */
    @GetMapping
    public ResponseEntity<?> getAllLockers() {
        return ResponseEntity.ok(lockerService.getAllLockers());
    }

    /** GET /api/lockers/pricing */
    @GetMapping("/pricing")
    public ResponseEntity<?> getPricing() {
        return ResponseEntity.ok(Map.of("pricing", lockerService.getPricing()));
    }

    /** GET /api/lockers/my */
    @GetMapping("/my")
    public ResponseEntity<?> getMyBookings(@AuthenticationPrincipal TuckitUserPrincipal principal) {
        return ResponseEntity.ok(lockerService.getMyBookings(principal.getId()));
    }

    /** POST /api/lockers/acquire */
    @PostMapping("/acquire")
    public ResponseEntity<?> acquireLocker(
        @AuthenticationPrincipal TuckitUserPrincipal principal,
        @Valid @RequestBody AcquireRequest req
    ) {
        return ResponseEntity.ok(lockerService.acquireLocker(principal.getId(), req));
    }

    /** POST /api/lockers/request-otp */
    @PostMapping("/request-otp")
    public ResponseEntity<?> requestOtp(
        @AuthenticationPrincipal TuckitUserPrincipal principal,
        @RequestBody Map<String, String> body
    ) {
        String bookingId = body.get("booking_id");
        if (bookingId == null || bookingId.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "booking_id required"));
        }
        return ResponseEntity.ok(lockerService.requestOtp(principal.getId(), bookingId));
    }

    /** POST /api/lockers/verify-otp */
    @PostMapping("/verify-otp")
    public ResponseEntity<?> verifyOtp(
        @AuthenticationPrincipal TuckitUserPrincipal principal,
        @Valid @RequestBody OtpVerifyRequest req
    ) {
        return ResponseEntity.ok(lockerService.verifyOtp(principal.getId(), req));
    }

    /** POST /api/lockers/close */
    @PostMapping("/close")
    public ResponseEntity<?> closeLocker(
        @AuthenticationPrincipal TuckitUserPrincipal principal,
        @RequestBody Map<String, String> body
    ) {
        String bookingId = body.get("booking_id");
        if (bookingId == null || bookingId.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "booking_id required"));
        }
        return ResponseEntity.ok(lockerService.closeLocker(principal.getId(), bookingId));
    }

    /** POST /api/lockers/pickup */
    @PostMapping("/pickup")
    public ResponseEntity<?> pickup(
        @AuthenticationPrincipal TuckitUserPrincipal principal,
        @Valid @RequestBody PickupRequest req
    ) {
        return ResponseEntity.ok(lockerService.pickup(principal.getId(), req));
    }

    /** POST /api/lockers/pay-penalty */
    @PostMapping("/pay-penalty")
    public ResponseEntity<?> payPenalty(
        @AuthenticationPrincipal TuckitUserPrincipal principal,
        @Valid @RequestBody PayPenaltyRequest req
    ) {
        return ResponseEntity.ok(lockerService.payPenalty(principal.getId(), req));
    }
}
