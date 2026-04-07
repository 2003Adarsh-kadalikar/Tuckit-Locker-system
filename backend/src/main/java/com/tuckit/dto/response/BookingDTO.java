package com.tuckit.dto.response;

import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
public class BookingDTO {
    private String id;
    private String userId;
    private String lockerId;
    private Double durationHours;
    private Double amountPaid;
    private LocalDateTime startTime;
    private LocalDateTime expiryTime;
    private String status;
    private Boolean isOpen;
    private Double penaltyPaid;
    private String paymentId;
    private LocalDateTime createdAt;

    // Joined locker fields
    private String lockerCode;
    private String location;
    private String lockerStatus;

    // Calculated
    private Double penaltyAmount = 0.0;
}
