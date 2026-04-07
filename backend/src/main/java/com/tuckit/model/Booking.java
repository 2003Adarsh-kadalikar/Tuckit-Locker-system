package com.tuckit.model;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "bookings")
public class Booking {
    @Id
    private String id;

    @Indexed
    private String userId;

    @Indexed
    private String lockerId;

    private Double durationHours;
    private Double amountPaid;
    private LocalDateTime startTime;
    private LocalDateTime expiryTime;

    // active | partial | overdue | completed
    private String status = "active";

    private Boolean isOpen = false;
    private Double penaltyPaid = 0.0;
    private String paymentId;

    private LocalDateTime createdAt = LocalDateTime.now();
}
