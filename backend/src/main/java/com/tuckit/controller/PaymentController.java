package com.tuckit.controller;

import com.tuckit.dto.request.PaymentCreateRequest;
import com.tuckit.dto.request.PaymentVerifyRequest;
import com.tuckit.security.TuckitUserPrincipal;
import com.tuckit.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payment")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    /** POST /api/payment/create-order */
    @PostMapping("/create-order")
    public ResponseEntity<?> createOrder(
        @AuthenticationPrincipal TuckitUserPrincipal principal,
        @Valid @RequestBody PaymentCreateRequest req
    ) {
        return ResponseEntity.ok(paymentService.createOrder(principal.getId(), req));
    }

    /** POST /api/payment/verify */
    @PostMapping("/verify")
    public ResponseEntity<?> verifyPayment(
        @AuthenticationPrincipal TuckitUserPrincipal principal,
        @Valid @RequestBody PaymentVerifyRequest req
    ) {
        return ResponseEntity.ok(paymentService.verifyPayment(principal.getId(), req));
    }
}
