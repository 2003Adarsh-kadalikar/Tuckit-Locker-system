package com.tuckit.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class PaymentCreateRequest {
    @NotNull
    private Double amount;

    @NotBlank
    @JsonProperty("locker_id")
    private String lockerId;

    @JsonProperty("duration_hours")
    private Double durationHours;

    // BOOKING or PENALTY
    private String type = "BOOKING";

    @JsonProperty("booking_id")
    private String bookingId; // required for PENALTY type
}
