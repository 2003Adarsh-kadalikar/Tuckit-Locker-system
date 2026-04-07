package com.tuckit.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class PickupRequest {
    @NotBlank
    private String bookingId;

    private Boolean isFull = false;
}
