package com.tuckit.service;

import com.tuckit.dto.request.AcquireRequest;
import com.tuckit.dto.request.OtpVerifyRequest;
import com.tuckit.dto.request.PayPenaltyRequest;
import com.tuckit.dto.request.PickupRequest;
import com.tuckit.dto.response.BookingDTO;
import com.tuckit.dto.response.LockerDTO;
import com.tuckit.model.*;
import com.tuckit.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
@EnableAsync
public class LockerService {

    private static final Logger log = LoggerFactory.getLogger(LockerService.class);

    @Autowired private LockerRepository lockerRepo;
    @Autowired private BookingRepository bookingRepo;
    @Autowired private OtpLogRepository otpLogRepo;
    @Autowired private UserRepository userRepo;
    @Autowired private EmailService emailService;
    @Autowired private PaymentRepository paymentRepo;

    @Value("${app.penalty.per-hour}")
    private double penaltyPerHour;

    // Pricing tiers
    private static final List<Map<String, Object>> PRICING = List.of(
        // ── Test tiers (temporary) ──────────────────────────────
        Map.of("hours", 0.0167, "label", "1 Min (Test)", "price", 5.0),
        Map.of("hours", 0.0333, "label", "2 Min (Test)", "price", 8.0),
        Map.of("hours", 0.0833, "label", "5 Min (Test)", "price", 15.0),
        // ── Regular tiers ───────────────────────────────────────
        Map.of("hours", 1.0,  "label", "1 Hour",   "price", 50.0),
        Map.of("hours", 2.0,  "label", "2 Hours",  "price", 90.0),
        Map.of("hours", 4.0,  "label", "4 Hours",  "price", 160.0),
        Map.of("hours", 8.0,  "label", "8 Hours",  "price", 280.0),
        Map.of("hours", 24.0, "label", "24 Hours", "price", 600.0)
    );

    // ── Helper: calculate penalty ──────────────────────────────
    private double calcPenalty(LocalDateTime expiryTime) {
        if (expiryTime == null) return 0.0;
        LocalDateTime now = LocalDateTime.now();
        if (!now.isAfter(expiryTime)) return 0.0;
        long overstayHours = ChronoUnit.HOURS.between(expiryTime, now);
        return (overstayHours + 1) * penaltyPerHour; // ceil
    }

    // ── Helper: sync overdue status ─────────────────────────────
    private void syncOverdueStatus() {
        LocalDateTime now = LocalDateTime.now();
        List<Booking> overdueBookings = bookingRepo.findByStatusIn(List.of("active", "partial"))
            .stream()
            .filter(b -> b.getExpiryTime() != null && now.isAfter(b.getExpiryTime()))
            .collect(Collectors.toList());

        for (Booking b : overdueBookings) {
            b.setStatus("overdue");
            bookingRepo.save(b);

            lockerRepo.findById(b.getLockerId()).ifPresent(l -> {
                l.setStatus("overdue");
                lockerRepo.save(l);
            });
        }
    }

    // ── Helper: build LockerDTO ─────────────────────────────────
    private LockerDTO buildLockerDTO(Locker locker, Booking booking, User bookedBy) {
        LockerDTO dto = new LockerDTO();
        dto.setId(locker.getId());
        dto.setLockerCode(locker.getLockerCode());
        dto.setLocation(locker.getLocation());
        dto.setStatus(locker.getStatus());

        if (booking != null) {
            dto.setBookingId(booking.getId());
            dto.setUserId(booking.getUserId());
            dto.setDurationHours(booking.getDurationHours());
            dto.setAmountPaid(booking.getAmountPaid());
            dto.setStartTime(booking.getStartTime());
            dto.setExpiryTime(booking.getExpiryTime());
            dto.setBookingStatus(booking.getStatus());
            dto.setIsOpen(booking.getIsOpen());
            dto.setPenaltyPaid(booking.getPenaltyPaid());
            dto.setPaymentId(booking.getPaymentId());
            dto.setPenaltyAmount(calcPenalty(booking.getExpiryTime()));

            if (bookedBy != null) {
                dto.setBookedByName(bookedBy.getName());
                dto.setBookedByEmail(bookedBy.getEmail());
            }
        }
        return dto;
    }

    // ── GET /api/lockers ──────────────────────────────────────────
    public Map<String, Object> getAllLockers() {
        syncOverdueStatus();

        List<Locker> lockers = lockerRepo.findAll().stream()
            .sorted(Comparator.comparing(Locker::getLockerCode))
            .collect(Collectors.toList());

        List<LockerDTO> dtos = new ArrayList<>();
        for (Locker locker : lockers) {
            List<Booking> activeBookings = bookingRepo
                .findByLockerIdAndStatusNotIn(locker.getId(), List.of("completed"));
            Booking booking = activeBookings.isEmpty() ? null : activeBookings.get(0);
            User bookedBy = null;
            if (booking != null) {
                bookedBy = userRepo.findById(booking.getUserId()).orElse(null);
            }
            dtos.add(buildLockerDTO(locker, booking, bookedBy));
        }

        Map<String, Object> result = new HashMap<>();
        result.put("lockers", dtos);
        result.put("pricing", PRICING);
        result.put("penalty_per_hour", penaltyPerHour);
        return result;
    }

    // ── GET /api/lockers/my ───────────────────────────────────────
    public Map<String, Object> getMyBookings(String userId) {
        syncOverdueStatus();

        List<Booking> bookings = bookingRepo
            .findByUserIdAndStatusNotIn(userId, List.of("completed"));

        List<BookingDTO> dtos = bookings.stream().map(b -> {
            BookingDTO dto = new BookingDTO();
            dto.setId(b.getId());
            dto.setUserId(b.getUserId());
            dto.setLockerId(b.getLockerId());
            dto.setDurationHours(b.getDurationHours());
            dto.setAmountPaid(b.getAmountPaid());
            dto.setStartTime(b.getStartTime());
            dto.setExpiryTime(b.getExpiryTime());
            dto.setStatus(b.getStatus());
            dto.setIsOpen(b.getIsOpen());
            dto.setPenaltyPaid(b.getPenaltyPaid());
            dto.setPaymentId(b.getPaymentId());
            dto.setCreatedAt(b.getCreatedAt());
            dto.setPenaltyAmount(calcPenalty(b.getExpiryTime()));

            lockerRepo.findById(b.getLockerId()).ifPresent(l -> {
                dto.setLockerCode(l.getLockerCode());
                dto.setLocation(l.getLocation());
                dto.setLockerStatus(l.getStatus());
            });

            return dto;
        }).collect(Collectors.toList());

        return Map.of("bookings", dtos);
    }

    // ── POST /api/lockers/acquire ─────────────────────────────────
    public Map<String, Object> acquireLocker(String userId, AcquireRequest req) {
        // Validate pricing
        Map<String, Object> pricing = PRICING.stream()
            .filter(p -> p.get("hours").equals(req.getDurationHours()))
            .findFirst()
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Invalid duration selected"));

        Locker locker = lockerRepo.findById(req.getLockerId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Locker not found"));

        if (!"available".equals(locker.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                "This locker is no longer available");
        }

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime expiry = now.plusMinutes((long)(req.getDurationHours() * 60));

        Booking booking = new Booking();
        booking.setUserId(userId);
        booking.setLockerId(locker.getId());
        booking.setDurationHours(req.getDurationHours());
        booking.setAmountPaid((Double) pricing.get("price"));
        booking.setStartTime(now);
        booking.setExpiryTime(expiry);
        booking.setStatus("active");
        booking.setIsOpen(false);
        booking.setPenaltyPaid(0.0);
        booking.setPaymentId(req.getPaymentId());
        booking = bookingRepo.save(booking);

        // ✅ Link the Payment record's bookingId now that the booking exists
        final String bookingId = booking.getId();
        paymentRepo.findByRazorpayPaymentId(req.getPaymentId()).ifPresent(p -> {
            p.setBookingId(bookingId);
            paymentRepo.save(p);
        });

        locker.setStatus("acquired");
        lockerRepo.save(locker);

        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("booking_id", booking.getId());
        result.put("locker_code", locker.getLockerCode());
        result.put("expiry_time", expiry.toString());
        result.put("amount_paid", pricing.get("price"));
        result.put("message", "Locker " + locker.getLockerCode() + " acquired for " + pricing.get("label"));
        return result;
    }

    // ── POST /api/lockers/request-otp ─────────────────────────────
    public Map<String, Object> requestOtp(String userId, String bookingId) {
        Booking booking = bookingRepo.findByIdAndUserId(bookingId, userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                "Booking not found or already completed"));

        if ("completed".equals(booking.getStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Booking is already completed");
        }

        // Overdue — need penalty paid first
        if ("overdue".equals(booking.getStatus()) && booking.getPenaltyPaid() == 0.0) {
            double penalty = calcPenalty(booking.getExpiryTime());
            throw new ResponseStatusException(HttpStatus.PAYMENT_REQUIRED,
                "Penalty payment required. Amount: ₹" + penalty);
        }

        // Invalidate previous unused OTPs for this booking
        List<OtpLog> old = otpLogRepo.findByBookingIdAndUsedFalse(bookingId);
        old.forEach(o -> { o.setUsed(true); otpLogRepo.save(o); });

        // Generate 6-digit OTP
        String otp = String.format("%06d", new SecureRandom().nextInt(1000000));
        LocalDateTime expiresAt = LocalDateTime.now().plusMinutes(5);

        OtpLog otpLog = new OtpLog();
        otpLog.setUserId(userId);
        otpLog.setLockerId(booking.getLockerId());
        otpLog.setBookingId(bookingId);
        otpLog.setOtpCode(otp);
        otpLog.setExpiresAt(expiresAt);
        otpLogRepo.save(otpLog);

        // Get user email and locker code for email
        User user = userRepo.findById(userId).orElse(null);
        String lockerCode = lockerRepo.findById(booking.getLockerId())
            .map(Locker::getLockerCode).orElse("Unknown");

        if (user != null) {
            emailService.sendOtpEmail(user.getEmail(), otp, lockerCode, user.getName());
        }

        log.info("🔑 OTP | User: {} | Locker: {} | Code: {}", userId, lockerCode, otp);

        return Map.of(
            "success", true,
            "message", "OTP sent to your registered email",
            "expires_in", 300
        );
    }

    // ── POST /api/lockers/verify-otp ──────────────────────────────
    public Map<String, Object> verifyOtp(String userId, OtpVerifyRequest req) {
        OtpLog record = otpLogRepo
            .findFirstByBookingIdAndOtpCodeAndUsedFalseAndExpiresAtAfterOrderByCreatedAtDesc(
                req.getBookingId(), req.getOtp().trim(), LocalDateTime.now())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Invalid or expired OTP. Please request a new one."));

        // Consume OTP
        record.setUsed(true);
        record.setVerified(true);
        otpLogRepo.save(record);

        // Open locker
        Booking booking = bookingRepo.findById(req.getBookingId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found"));
        booking.setIsOpen(true);
        bookingRepo.save(booking);

        String lockerCode = lockerRepo.findById(booking.getLockerId())
            .map(Locker::getLockerCode).orElse("");

        return Map.of("success", true,
            "message", "Locker " + lockerCode + " is now open! ✅");
    }

    // ── POST /api/lockers/close ───────────────────────────────────
    public Map<String, Object> closeLocker(String userId, String bookingId) {
        Booking booking = bookingRepo.findByIdAndUserId(bookingId, userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found"));
        booking.setIsOpen(false);
        bookingRepo.save(booking);
        return Map.of("success", true, "message", "Locker closed successfully");
    }

    // ── POST /api/lockers/pickup ──────────────────────────────────
    public Map<String, Object> pickup(String userId, PickupRequest req) {
        Booking booking = bookingRepo.findByIdAndUserId(req.getBookingId(), userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found"));

        // Overdue: only full pickup allowed
        if ("overdue".equals(booking.getStatus()) && !Boolean.TRUE.equals(req.getIsFull())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Overstay detected — only full pickup is allowed.");
        }

        String lockerCode = lockerRepo.findById(booking.getLockerId())
            .map(Locker::getLockerCode).orElse("");

        if (Boolean.TRUE.equals(req.getIsFull())) {
            booking.setStatus("completed");
            booking.setIsOpen(false);
            bookingRepo.save(booking);

            lockerRepo.findById(booking.getLockerId()).ifPresent(l -> {
                l.setStatus("available");
                lockerRepo.save(l);
            });

            return Map.of("success", true, "full", true,
                "message", "Full pickup complete. Locker " + lockerCode + " is now available.");
        } else {
            booking.setStatus("partial");
            booking.setIsOpen(false);
            bookingRepo.save(booking);

            return Map.of("success", true, "full", false,
                "message", "Partial pickup done. Locker remains yours until expiry.");
        }
    }

    // ── POST /api/lockers/pay-penalty ─────────────────────────────
    public Map<String, Object> payPenalty(String userId, PayPenaltyRequest req) {
        Booking booking = bookingRepo.findByIdAndUserId(req.getBookingId(), userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found"));

        double penalty = calcPenalty(booking.getExpiryTime());
        booking.setPenaltyPaid(penalty);
        bookingRepo.save(booking);

        return Map.of(
            "success", true,
            "penalty_paid", penalty,
            "message", "Penalty paid. Please proceed with full pickup only."
        );
    }

    public List<Map<String, Object>> getPricing() {
        return PRICING;
    }
}
