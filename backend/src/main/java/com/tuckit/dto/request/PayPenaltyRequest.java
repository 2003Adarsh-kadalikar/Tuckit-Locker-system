package com.tuckit.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class PayPenaltyRequest {
    @NotBlank
    @JsonProperty("booking_id")
    private String bookingId;

    @NotBlank
    @JsonProperty("payment_id")
    private String paymentId;
}
