package com.tuckit.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {
    private String token;
    private UserInfo user;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UserInfo {
        private String id;
        private String name;
        private String email;

        // Profile fields
        private String mobileNumber;
        private String address;
        private String aadhaarNumber;
        private String backupPersonName;
        private String backupPersonPhone;
        private Boolean profileComplete;

        /** Minimal constructor used at signup/login (profile not filled yet) */
        public UserInfo(String id, String name, String email) {
            this.id = id;
            this.name = name;
            this.email = email;
        }
    }
}

