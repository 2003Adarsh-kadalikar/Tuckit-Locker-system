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
@Document(collection = "users")
public class User {
    @Id
    private String id;

    private String name;

    @Indexed(unique = true)
    private String email;

    private String passwordHash;

    private LocalDateTime createdAt = LocalDateTime.now();

    // ── Profile fields ─────────────────────────────
    private String mobileNumber;
    private String address;
    private String aadhaarNumber;      // non-editable once set
    private String backupPersonName;
    private String backupPersonPhone;
    private Boolean profileComplete = false;
}
