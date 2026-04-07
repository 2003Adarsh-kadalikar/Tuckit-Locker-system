package com.tuckit;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class TuckitApplication {
    public static void main(String[] args) {
        SpringApplication.run(TuckitApplication.class, args);
        System.out.println("\n🔐 ========================================");
        System.out.println("🔐  Tuckit Smart Locker System — Backend");
        System.out.println("🔐  Running at http://localhost:8080");
        System.out.println("🔐 ========================================\n");
    }
}
