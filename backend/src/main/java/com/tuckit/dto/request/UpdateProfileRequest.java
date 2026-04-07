package com.tuckit.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class UpdateProfileRequest {
    @JsonProperty("mobile_number")
    private String mobileNumber;

    private String address;

    @JsonProperty("aadhaar_number")
    private String aadhaarNumber;

    @JsonProperty("backup_person_name")
    private String backupPersonName;

    @JsonProperty("backup_person_phone")
    private String backupPersonPhone;
}
