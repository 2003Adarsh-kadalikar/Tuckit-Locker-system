package com.tuckit.dto.response;

import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
public class LockerDTO {
    // Locker fields
    private String id;
    private String lockerCode;
    private String location;
    private String status;

    // Active booking fields (null if locker is available)
    private String bookingId;
    private String userId;
    private Double durationHours;
    private Double amountPaid;
    private LocalDateTime startTime;
    private LocalDateTime expiryTime;
    private String bookingStatus;
    private Boolean isOpen;
    private Double penaltyPaid;
    private String paymentId;

    // User info (for occupied lockers shown to others)
    private String bookedByName;
    private String bookedByEmail;

    // Calculated penalty amount
    private Double penaltyAmount = 0.0;
}
