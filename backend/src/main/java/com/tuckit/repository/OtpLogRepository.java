package com.tuckit.repository;

import com.tuckit.model.OtpLog;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface OtpLogRepository extends MongoRepository<OtpLog, String> {

    List<OtpLog> findByBookingIdAndUsedFalse(String bookingId);

    Optional<OtpLog> findFirstByBookingIdAndOtpCodeAndUsedFalseAndExpiresAtAfterOrderByCreatedAtDesc(
        String bookingId, String otpCode, LocalDateTime now
    );
}
