package com.tuckit.service;

import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.razorpay.Utils;
import com.tuckit.dto.request.PaymentCreateRequest;
import com.tuckit.dto.request.PaymentVerifyRequest;
import com.tuckit.model.Payment;
import com.tuckit.repository.PaymentRepository;
import org.json.JSONObject;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashMap;
import java.util.Map;

@Service
public class PaymentService {

    private static final Logger log = LoggerFactory.getLogger(PaymentService.class);

    @Autowired private PaymentRepository paymentRepo;

    @Value("${app.razorpay.key-id}")
    private String razorpayKeyId;

    @Value("${app.razorpay.key-secret}")
    private String razorpayKeySecret;

    public Map<String, Object> createOrder(String userId, PaymentCreateRequest req) {
        try {
            RazorpayClient client = new RazorpayClient(razorpayKeyId, razorpayKeySecret);

            JSONObject orderReq = new JSONObject();
            orderReq.put("amount", (int)(req.getAmount() * 100)); // paise
            orderReq.put("currency", "INR");
            orderReq.put("receipt", "rcpt_" + System.currentTimeMillis());

            Order order = client.orders.create(orderReq);
            String orderId = order.get("id");

            // Pre-save payment record
            Payment payment = new Payment();
            payment.setUserId(userId);
            payment.setBookingId(req.getBookingId());
            payment.setRazorpayOrderId(orderId);
            payment.setAmount(req.getAmount());
            payment.setType(req.getType());
            payment.setStatus("created");
            paymentRepo.save(payment);

            Map<String, Object> result = new HashMap<>();
            result.put("order_id", orderId);
            result.put("amount", (int)(req.getAmount() * 100));
            result.put("currency", "INR");
            result.put("key_id", razorpayKeyId);
            return result;

        } catch (RazorpayException e) {
            log.error("Razorpay order creation failed: {}", e.getMessage());
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                "Payment gateway error: " + e.getMessage());
        }
    }

    public Map<String, Object> verifyPayment(String userId, PaymentVerifyRequest req) {
        // Prevent duplicate payment processing
        if (paymentRepo.existsByRazorpayPaymentId(req.getRazorpayPaymentId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Payment already processed");
        }

        try {
            RazorpayClient client = new RazorpayClient(razorpayKeyId, razorpayKeySecret);

            JSONObject attrs = new JSONObject();
            attrs.put("razorpay_order_id", req.getRazorpayOrderId());
            attrs.put("razorpay_payment_id", req.getRazorpayPaymentId());
            attrs.put("razorpay_signature", req.getRazorpaySignature());

            boolean valid = Utils.verifyPaymentSignature(attrs, razorpayKeySecret);
            if (!valid) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Payment signature verification failed");
            }

            // Update payment record
            paymentRepo.findByRazorpayOrderId(req.getRazorpayOrderId()).ifPresent(p -> {
                p.setRazorpayPaymentId(req.getRazorpayPaymentId());
                p.setRazorpaySignature(req.getRazorpaySignature());
                p.setStatus("captured");
                paymentRepo.save(p);
            });

            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("payment_id", req.getRazorpayPaymentId());
            result.put("order_id", req.getRazorpayOrderId());
            return result;

        } catch (RazorpayException e) {
            log.error("Razorpay signature verification error: {}", e.getMessage());
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Signature verification error: " + e.getMessage());
        }
    }
}
