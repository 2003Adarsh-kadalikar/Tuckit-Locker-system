package com.tuckit.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class OtpVerifyRequest {
    @NotBlank
    private String bookingId;

    @NotBlank
    private String otp;
}
