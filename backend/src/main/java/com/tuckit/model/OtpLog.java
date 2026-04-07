package com.tuckit.model;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "otp_logs")
public class OtpLog {
    @Id
    private String id;

    private String userId;
    private String lockerId;
    private String bookingId;
    private String otpCode;
    private LocalDateTime expiresAt;
    private Boolean used = false;
    private Boolean verified = false;

    private LocalDateTime createdAt = LocalDateTime.now();
}
