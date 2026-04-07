package com.tuckit.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AcquireRequest {
    @NotBlank
    @JsonProperty("locker_id")
    private String lockerId;

    @NotNull
    @JsonProperty("duration_hours")
    private Double durationHours;

    @NotBlank
    @JsonProperty("payment_id")
    private String paymentId;
}
