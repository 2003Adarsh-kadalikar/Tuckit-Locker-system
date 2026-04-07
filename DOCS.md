<div align="center">

# 📘 Tuckit Smart Locker System — Complete Technical Documentation

**Version 1.0 | Spring Boot + React + MongoDB + Razorpay**

*For developers, technical reviewers, interview panels, and open-source contributors*

</div>

---

## 📋 Table of Contents

1. [Project Overview](#1-project-overview)
2. [System Architecture](#2-system-architecture)
3. [Detailed Working Flow](#3-detailed-working-flow)
4. [Folder Structure](#4-folder-structure-explanation)
5. [Backend Documentation](#5-backend-documentation)
6. [Frontend Documentation](#6-frontend-documentation)
7. [API Documentation](#7-api-documentation)
8. [Database Schema](#8-database-schema)
9. [Security Considerations](#9-security-considerations)
10. [Portability & Setup Guide](#10-portability--setup-guide)
11. [Deployment Architecture](#11-deployment-architecture)
12. [Future Enhancements](#12-future-enhancements)
13. [Common Errors & Troubleshooting](#13-common-errors--troubleshooting)

---

# 1. Project Overview

## 🔍 Problem Statement

Public spaces such as railway stations, airports, malls, gyms, co-working spaces, and tourist spots face a critical challenge: **there is no safe, automated, and convenient way for visitors to temporarily store their belongings**. Physical lockers require physical keys, on-site staff, and cash payments — all of which are slow, insecure, and inconvenient.

### 🌍 Real-World Use Case

| Scenario | Current Pain | Tuckit Solution |
|----------|-------------|-----------------|
| Traveller at railway station | Must carry luggage all day | Acquire locker via app, pay online, access via OTP |
| Gym member | No secure place for valuables | Smart locker with email OTP access |
| Tourist at museum | Bag not allowed inside | Digital locker checkout in under 60 seconds |
| Shopping mall visitor | Can't carry bags while shopping | Pay per hour, extend if needed |

## 🎯 Target Users

- **End users** — Travellers, shoppers, gym-goers who need temporary storage
- **Locker facility operators** — Managers who deploy and monitor locker banks
- **System administrators** — DevOps engineers who deploy and maintain the platform

## ✨ Key Features

| Feature | Description |
|---------|-------------|
| 🔐 Secure Authentication | JWT-based login with BCrypt password hashing |
| 💳 Online Payment | Razorpay integration for booking and penalty payments |
| 📧 OTP Access Control | 6-digit OTP via Gmail to open/close lockers |
| ⏱ Real-time Countdown | Live timer showing remaining locker time |
| ⚠️ Overdue Detection | Automatic status update + penalty calculation |
| 📦 Flexible Pickup | Full pickup, partial pickup, or just close the door |
| 👤 User Profile | KYC details with emergency contact for item recovery |
| 📱 Responsive UI | Glassmorphism dark-mode design works on all screen sizes |

---

# 2. System Architecture

## 🏗️ High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT BROWSER                           │
│                                                                 │
│   ┌─────────────────────────────────────────────────────────┐   │
│   │          React 18 + Vite + TypeScript Frontend          │   │
│   │                                                         │   │
│   │   Pages: Login │ Signup │ Dashboard │ Profile           │   │
│   │   Components: Navbar │ Modals │ LockerCard │ Timers     │   │
│   │   State: localStorage (token + user)                    │   │
│   │   HTTP: Axios → /api/* proxied to :8080                 │   │
│   └──────────────────────┬──────────────────────────────────┘   │
└─────────────────────────┼───────────────────────────────────────┘
                           │  HTTP/HTTPS  (JSON)
                           │  Authorization: Bearer <JWT>
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                    SPRING BOOT BACKEND (:8080)                   │
│                                                                 │
│  ┌────────────┐   ┌────────────┐   ┌────────────────────────┐  │
│  │ JWT Filter │──▶│ Controllers│──▶│ Service Layer          │  │
│  │(Auth Guard)│   │ /api/auth  │   │ AuthService            │  │
│  └────────────┘   │ /api/lockers   │ LockerService          │  │
│                   │ /api/payment│   │ PaymentService         │  │
│  ┌────────────┐   └────────────┘   │ EmailService           │  │
│  │ CORS Config│                    └───────────┬────────────┘  │
│  │ Security   │                                │               │
│  │ Config     │   ┌────────────────────────────▼────────────┐  │
│  └────────────┘   │         Repository Layer (Spring Data)  │  │
│                   │  UserRepo │ LockerRepo │ BookingRepo     │  │
│                   │  PaymentRepo │ OtpLogRepo               │  │
│                   └────────────────────────────┬────────────┘  │
└────────────────────────────────────────────────┼───────────────┘
                                                 │ MongoDB Wire Protocol
                                                 ▼
                              ┌──────────────────────────────┐
                              │      MONGODB ATLAS (Cloud)   │
                              │                              │
                              │  Collections:                │
                              │  users │ lockers │ bookings  │
                              │  payments │ otp_logs         │
                              └──────────────────────────────┘

External Services:
  ┌──────────────┐    ┌───────────────┐
  │  Razorpay    │    │  Gmail SMTP   │
  │  (Payments)  │    │  (OTP Emails) │
  └──────────────┘    └───────────────┘
```

## 🔐 Authentication Flow

```
User enters credentials
         │
         ▼
[POST /api/auth/login]
         │
         ▼
Spring Security ──▶ BCrypt.verify(password, hash)
         │
    ✅ Match?
         │
         ▼
JwtUtil.generateToken(userId, name, email)
         │
         ▼
JWT stored in localStorage on frontend
         │
         ▼
Every subsequent request:
  Request Header: Authorization: Bearer <token>
         │
         ▼
JwtAuthFilter (OncePerRequestFilter)
  ├── Extract token from header
  ├── JwtUtil.isTokenValid(token)
  ├── Load user into SecurityContext
  └── Continue to Controller
```

---

# 3. Detailed Working Flow

## 🛤️ End-to-End User Journey

```
┌──────────────────────────────────────────────────────────────┐
│                     USER JOURNEY                             │
└──────────────────────────────────────────────────────────────┘

1. REGISTRATION
   User fills signup form (name, email, password)
          │
          ▼
   POST /api/auth/signup
          │
   BCrypt hash password → Save to MongoDB
          │
   Auto-redirect to Profile Setup page
          │
   User fills: mobile, address, Aadhaar, emergency contact
          │
   PUT /api/auth/profile → Profile saved

2. DISCOVERY
   User views Dashboard → GET /api/lockers
          │
   All 12 lockers displayed with status:
   [Available 🟢] [Acquired 🟡] [Overdue 🔴]

3. PAYMENT & ACQUISITION
   User clicks available locker → selects duration
          │
   POST /api/payment/create-order → Razorpay order created
          │
   Razorpay checkout popup opens (real payment gateway)
          │
   User pays → Razorpay calls handler with payment signature
          │
   POST /api/payment/verify → Signature verified with HMAC-SHA256
          │
   POST /api/lockers/acquire → Booking created, locker = "acquired"
          │
   Auto-trigger: POST /api/lockers/request-otp

4. OTP ACCESS
   OTP email sent via Gmail SMTP (6-digit code, 10 min expiry)
          │
   User enters OTP in modal → POST /api/lockers/verify-otp
          │
   OTP verified → locker.isOpen = true → "OPEN 🔓"

5. PICKUP / CLOSE
   User opens pickup modal, chooses:
   ├── ✅ Full Pickup → booking.status = "completed", locker = "available"
   ├── 📦 Partial Pickup → booking.status = "partial", locker re-openable
   └── 🔒 Just Close → door closes, items stay, timer continues

6. OVERDUE HANDLING
   Backend syncOverdueStatus() called on every GET /api/lockers
          │
   Checks: now > expiryTime for all active bookings
          │
   Overdue bookings → status = "overdue", locker = "overdue"
          │
   User must pay penalty before opening locker again
          │
   Penalty = (overstay_hours + 1) × ₹30/hour

7. PENALTY PAYMENT
   User clicks overdue locker → penalty modal shows amount
          │
   POST /api/payment/create-order (type: PENALTY)
          │
   Razorpay checkout → verify → POST /api/lockers/pay-penalty
          │
   Penalty marked paid → can re-request OTP → full pickup forced
```

## 🔄 Request Lifecycle (Backend)

```
HTTP Request
    │
    ▼
JwtAuthFilter
    ├── No token? → 401 Unauthorized
    └── Valid token? → Set SecurityContext
    │
    ▼
SecurityConfig (Spring Security)
    ├── /api/auth/** → Public (no auth)
    └── /api/**     → Requires JWT
    │
    ▼
Controller Layer (@RestController)
    ├── Validates @RequestBody with @Valid
    ├── Extracts user from @AuthenticationPrincipal
    └── Delegates to Service
    │
    ▼
Service Layer (@Service)
    ├── Business logic
    ├── Calls Repository for DB operations
    ├── Calls external services (Razorpay, Gmail)
    └── Throws ResponseStatusException on errors
    │
    ▼
Repository Layer (Spring Data MongoDB)
    └── Queries MongoDB Atlas
    │
    ▼
GlobalExceptionHandler (@RestControllerAdvice)
    └── Catches all exceptions → structured JSON error response
    │
    ▼
HTTP Response (JSON)
```

---

# 4. Folder Structure Explanation

```
Takkit/                              ← Root project directory
│
├── README.md                        ← Setup guide for GitHub
├── DOCS.md                          ← This file (technical docs)
├── .gitignore                       ← Files excluded from git
│
├── backend/                         ← Spring Boot Java application
│   ├── pom.xml                      ← Maven build config + dependencies
│   ├── target/                      ← Build output (auto-generated, not in git)
│   │   └── tuckit-backend-1.0.0.jar ← Runnable JAR artifact
│   │
│   └── src/main/
│       ├── java/com/tuckit/
│       │   ├── TuckitApplication.java        ← Spring Boot entry point (@SpringBootApplication)
│       │   │
│       │   ├── config/
│       │   │   ├── DataSeeder.java           ← Seeds 12 lockers on first startup
│       │   │   └── SecurityConfig.java       ← CORS + JWT filter chain
│       │   │
│       │   ├── controller/                   ← REST API endpoints (thin layer)
│       │   │   ├── AuthController.java       ← /api/auth/*
│       │   │   ├── LockerController.java     ← /api/lockers/*
│       │   │   └── PaymentController.java    ← /api/payment/*
│       │   │
│       │   ├── service/                      ← All business logic lives here
│       │   │   ├── AuthService.java          ← signup, login, profile updates
│       │   │   ├── LockerService.java        ← acquire, OTP, pickup, penalty
│       │   │   ├── PaymentService.java       ← Razorpay order + verification
│       │   │   └── EmailService.java         ← Gmail OTP sender
│       │   │
│       │   ├── repository/                   ← Spring Data MongoDB interfaces
│       │   │   ├── UserRepository.java
│       │   │   ├── LockerRepository.java
│       │   │   ├── BookingRepository.java
│       │   │   ├── PaymentRepository.java
│       │   │   └── OtpLogRepository.java
│       │   │
│       │   ├── model/                        ← MongoDB document models (@Document)
│       │   │   ├── User.java
│       │   │   ├── Locker.java
│       │   │   ├── Booking.java
│       │   │   ├── Payment.java
│       │   │   └── OtpLog.java
│       │   │
│       │   ├── dto/                          ← Data Transfer Objects
│       │   │   ├── request/                  ← Incoming JSON → Java objects
│       │   │   │   ├── SignupRequest.java
│       │   │   │   ├── LoginRequest.java
│       │   │   │   ├── AcquireRequest.java
│       │   │   │   ├── OtpVerifyRequest.java
│       │   │   │   ├── PickupRequest.java
│       │   │   │   ├── PaymentCreateRequest.java
│       │   │   │   ├── PaymentVerifyRequest.java
│       │   │   │   ├── PayPenaltyRequest.java
│       │   │   │   └── UpdateProfileRequest.java
│       │   │   └── response/                 ← Java objects → outgoing JSON
│       │   │       ├── AuthResponse.java
│       │   │       ├── LockerDTO.java
│       │   │       └── BookingDTO.java
│       │   │
│       │   ├── security/
│       │   │   ├── JwtUtil.java              ← Generate & validate JWT tokens
│       │   │   ├── JwtAuthFilter.java        ← Intercepts every request for token check
│       │   │   ├── TuckitUserPrincipal.java  ← Wraps userId for @AuthenticationPrincipal
│       │   │   └── UserDetailsServiceImpl.java ← Loads user from DB for Spring Security
│       │   │
│       │   └── exception/
│       │       └── GlobalExceptionHandler.java ← Catches all exceptions, returns JSON errors
│       │
│       └── resources/
│           ├── application.properties          ← ⚠ SECRET — not in git
│           └── application.properties.example  ← ✅ Template — safe to commit
│
└── client/                           ← React + Vite TypeScript frontend
    ├── index.html                    ← App shell (loads Razorpay script + React)
    ├── package.json                  ← npm dependencies and scripts
    ├── vite.config.ts                ← Dev server on :3000, proxies /api → :8080
    ├── tsconfig.json                 ← TypeScript compiler config
    ├── node_modules/                 ← Installed packages (not in git, run npm install)
    └── src/
        ├── main.tsx                  ← React entry point (renders <App/>)
        ├── App.tsx                   ← Router with all page routes
        ├── api.ts                    ← Axios instance with JWT interceptor
        ├── index.css                 ← Global CSS design system (variables, dark mode)
        ├── types/
        │   └── index.ts              ← TypeScript interfaces (User, Locker, Booking, etc.)
        ├── pages/
        │   ├── Login.tsx             ← Login form
        │   ├── Signup.tsx            ← Registration form with password strength meter
        │   ├── Dashboard.tsx         ← Main locker grid + all modals logic
        │   ├── Profile.tsx           ← View/edit user profile
        │   └── ProfileSetup.tsx      ← 3-step onboarding after signup
        └── components/
            ├── Navbar.tsx            ← Top bar with user chip + logout
            ├── LockerCard.tsx        ← Individual locker display card
            ├── AcquireModal.tsx      ← Pricing selector + Razorpay integration
            ├── OTPModal.tsx          ← OTP entry modal
            ├── PenaltyModal.tsx      ← Overdue penalty payment flow
            └── CountdownTimer.tsx    ← Live expiry countdown display
```

---

# 5. Backend Documentation

## Spring Boot Configuration

The backend uses Spring Boot 3.2.3 with Java 17. The entry point is:

```java
@SpringBootApplication
public class TuckitApplication {
    public static void main(String[] args) {
        SpringApplication.run(TuckitApplication.class, args);
    }
}
```

## application.properties Explanation

```properties
# Server port — backend listens here
server.port=8080

# MongoDB Atlas connection string (contains username + password)
spring.data.mongodb.uri=mongodb+srv://user:pass@cluster.mongodb.net/tuckit

# Auto-create MongoDB indexes defined on @Document classes
spring.data.mongodb.auto-index-creation=true

# All JSON responses use snake_case field names (matches JS convention)
spring.jackson.property-naming-strategy=SNAKE_CASE

# JWT signing secret — must be 32+ bytes
app.jwt.secret=your-base64-secret

# JWT expiry — 604800000ms = 7 days
app.jwt.expiration-ms=604800000

# Gmail SMTP for sending OTP
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=your@gmail.com
spring.mail.password=xxxx xxxx xxxx xxxx   ← App Password, not Gmail password

# Razorpay API credentials
app.razorpay.key-id=rzp_test_XXXXX
app.razorpay.key-secret=XXXXXXXXXX

# CORS — which frontend URLs can call this backend
app.cors.origins=http://localhost:3000

# Penalty pricing
app.penalty.per-hour=30
```

## Maven Dependencies (pom.xml)

| Dependency | Purpose |
|-----------|---------|
| `spring-boot-starter-web` | REST controllers, HTTP server (Tomcat embedded) |
| `spring-boot-starter-data-mongodb` | MongoDB repositories, auto-mapping |
| `spring-boot-starter-security` | JWT filter chain, CORS, CSRF |
| `spring-boot-starter-mail` | Gmail SMTP for OTP emails |
| `spring-boot-starter-validation` | `@Valid`, `@NotBlank`, `@Email` annotations |
| `jjwt-api/impl/jackson` | JWT token generation and validation |
| `lombok` | `@Data`, `@NoArgsConstructor` — removes getter/setter boilerplate |
| `razorpay-java` | Create Razorpay orders + verify payment signatures |

## Exception Handling

All errors return the same structured JSON format:

```json
{
  "timestamp": "2026-04-07T16:00:00Z",
  "status": 400,
  "error": "Validation Error",
  "message": "Password must be at least 8 characters",
  "path": "/api/auth/signup",
  "details": ["password: size must be between 8 and 100"]
}
```

Exception types handled by `GlobalExceptionHandler`:

| Exception | HTTP Status | When It Occurs |
|-----------|-------------|----------------|
| `ResponseStatusException` | Varies | Business logic violations (locker not available, wrong OTP, etc.) |
| `MethodArgumentNotValidException` | 400 | `@Valid` fails on request body |
| `DuplicateKeyException` | 409 | Email already registered in MongoDB |
| `MongoWriteException` (code 11000) | 409 | Duplicate MongoDB unique constraint |
| `Exception` (catch-all) | 500 | Unexpected server errors |

## Security Implementation

```
Spring Security Filter Chain:
  ┌─────────────────────────────────────────────┐
  │ JwtAuthFilter (OncePerRequestFilter)        │
  │                                             │
  │ 1. Read Authorization header               │
  │ 2. Strip "Bearer " prefix                  │
  │ 3. JwtUtil.isTokenValid(token)             │
  │ 4. Extract userId from claims              │
  │ 5. Load UserDetails from UserRepository    │
  │ 6. Set SecurityContextHolder              │
  └─────────────────────────────────────────────┘
         │
         ▼
  ┌─────────────────────────────────────────────┐
  │ SecurityConfig (Rules)                      │
  │                                             │
  │ PUBLIC (no JWT needed):                     │
  │   POST /api/auth/signup                     │
  │   POST /api/auth/login                      │
  │   GET  /api/auth/health                     │
  │   OPTIONS /**  (CORS preflight)             │
  │                                             │
  │ PROTECTED (JWT required):                   │
  │   Everything else                           │
  └─────────────────────────────────────────────┘
```

Password hashing uses BCrypt with cost factor 12:
```java
new BCryptPasswordEncoder(12)
// "password123" → "$2a$12$hash..."  (one-way, irreversible)
```

---

# 6. Frontend Documentation

## React Architecture

```
main.tsx
  └── BrowserRouter
        └── App.tsx (Routes)
              ├── /login          → Login.tsx
              ├── /signup         → Signup.tsx
              ├── /profile-setup  → ProfileSetup.tsx
              ├── /dashboard      → Dashboard.tsx
              │                        ├── Navbar.tsx
              │                        ├── LockerCard.tsx (×12)
              │                        ├── AcquireModal.tsx
              │                        ├── OTPModal.tsx
              │                        ├── PenaltyModal.tsx
              │                        └── CountdownTimer.tsx
              └── /profile        → Profile.tsx
                                       └── Navbar.tsx
```

## Routing Guard

```typescript
// PrivateRoute — redirects to /login if not authenticated
function PrivateRoute({ children }) {
  return localStorage.getItem('tuckit_token')
    ? <>{children}</>
    : <Navigate to="/login" replace />;
}

// PublicRoute — redirects to /dashboard if already logged in
function PublicRoute({ children }) {
  return !localStorage.getItem('tuckit_token')
    ? <>{children}</>
    : <Navigate to="/dashboard" replace />;
}
```

## API Integration (api.ts)

```typescript
const api = axios.create({ baseURL: '/api' });

// Attach JWT to every request automatically
api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('tuckit_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

// Auto-logout on 401 Unauthorized
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('tuckit_token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);
```

The Vite dev server proxies all `/api` calls to `localhost:8080`:
```typescript
// vite.config.ts
proxy: {
  '/api': { target: 'http://localhost:8080', changeOrigin: true }
}
```
This means the frontend never needs to know the backend URL directly.

## State Management

Tuckit uses **local component state (`useState`)** + **localStorage** — no Redux or Zustand needed:

| Data | Where Stored | Why |
|------|-------------|-----|
| JWT token | `localStorage` | Persists across page refreshes |
| User object (name, email, profile) | `localStorage` | Avoids re-fetching on every render |
| Locker data | Component `useState` | Refreshed on every Dashboard load |
| Modal state | Component `useState` | Only needed while modal is open |

---

# 7. API Documentation

**Base URL:** `http://localhost:8080/api`  
**Auth:** `Authorization: Bearer <JWT>` (required for all except auth endpoints)  
**Content-Type:** `application/json`

---

## Authentication Endpoints

### POST `/auth/signup`
Register a new user.

**Request:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass@123"
}
```
**Response (201):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "user": {
    "id": "6612abc123",
    "name": "John Doe",
    "email": "john@example.com",
    "profile_complete": false
  }
}
```

---

### POST `/auth/login`
Login and receive JWT.

**Request:**
```json
{ "email": "john@example.com", "password": "SecurePass@123" }
```
**Response (200):** Same as signup response.

---

### GET `/auth/me` 🔒
Get current user profile.

**Response (200):**
```json
{
  "user": {
    "id": "6612abc123",
    "name": "John Doe",
    "email": "john@example.com",
    "mobile_number": "+91 98765 43210",
    "address": "123 Main St, Bengaluru",
    "aadhaar_number": "1234 5678 9012",
    "backup_person_name": "Jane Doe",
    "backup_person_phone": "+91 98765 00000",
    "profile_complete": true
  }
}
```

---

### PUT `/auth/profile` 🔒
Update user profile fields.

**Request:**
```json
{
  "mobile_number": "+91 98765 43210",
  "address": "123 Main St, Bengaluru",
  "aadhaar_number": "1234 5678 9012",
  "backup_person_name": "Jane Doe",
  "backup_person_phone": "+91 98765 00000"
}
```
**Response (200):** `{ "user": { ...updated profile... } }`

---

## Locker Endpoints

### GET `/lockers` 🔒
Get all 12 lockers with their current booking info.

**Response (200):**
```json
{
  "lockers": [
    {
      "id": "locker123",
      "locker_code": "L-01",
      "location": "Zone A - Row 1",
      "status": "available",
      "booking_id": null
    },
    {
      "id": "locker456",
      "locker_code": "L-02",
      "location": "Zone A - Row 1",
      "status": "acquired",
      "booking_id": "b123",
      "user_id": "u456",
      "duration_hours": 2.0,
      "amount_paid": 90.0,
      "start_time": "2026-04-07T10:00:00",
      "expiry_time": "2026-04-07T12:00:00",
      "booking_status": "active",
      "is_open": false,
      "penalty_amount": 0.0,
      "booked_by_name": "John Doe"
    }
  ],
  "pricing": [
    { "hours": 1.0, "label": "1 Hour", "price": 50.0 },
    { "hours": 2.0, "label": "2 Hours", "price": 90.0 },
    { "hours": 4.0, "label": "4 Hours", "price": 160.0 },
    { "hours": 8.0, "label": "8 Hours", "price": 280.0 },
    { "hours": 24.0, "label": "24 Hours", "price": 600.0 }
  ],
  "penalty_per_hour": 30.0
}
```

---

### POST `/lockers/acquire` 🔒
Acquire a locker after successful payment.

**Request:**
```json
{
  "locker_id": "locker123",
  "duration_hours": 2.0,
  "payment_id": "pay_ABC123"
}
```
**Response (200):**
```json
{
  "success": true,
  "booking_id": "b789",
  "locker_code": "L-01",
  "expiry_time": "2026-04-07T14:00:00",
  "amount_paid": 90.0,
  "message": "Locker L-01 acquired for 2 Hours"
}
```

---

### POST `/lockers/request-otp` 🔒
Send a 6-digit OTP to the user's email to open the locker.

**Request:**
```json
{ "booking_id": "b789" }
```
**Response (200):**
```json
{ "message": "OTP sent to john@example.com" }
```

---

### POST `/lockers/verify-otp` 🔒
Verify OTP and open the locker.

**Request:**
```json
{ "booking_id": "b789", "otp": "482910" }
```
**Response (200):**
```json
{ "message": "Locker opened successfully", "is_open": true }
```

---

### POST `/lockers/close` 🔒
Close the locker door without picking up items.

**Request:**
```json
{ "booking_id": "b789" }
```
**Response (200):**
```json
{ "message": "Locker closed. Your items are secure." }
```

---

### POST `/lockers/pickup` 🔒
Declare item pickup (full or partial).

**Request:**
```json
{ "booking_id": "b789", "is_full": true }
```
**Response (200):**
```json
{
  "message": "Full pickup complete. Locker L-01 is now available.",
  "status": "completed"
}
```

---

## Payment Endpoints

### POST `/payment/create-order` 🔒
Create a Razorpay order before showing the payment UI.

**Request:**
```json
{
  "amount": 90.0,
  "locker_id": "locker123",
  "duration_hours": 2.0,
  "type": "BOOKING"
}
```
**Response (200):**
```json
{
  "order_id": "order_ABC123",
  "key_id": "rzp_test_XXXXX",
  "amount": 9000,
  "currency": "INR"
}
```
> Note: Razorpay amount is in **paise** (₹90 → 9000 paise)

---

### POST `/payment/verify` 🔒
Verify Razorpay payment signature after successful payment.

**Request:**
```json
{
  "razorpay_order_id": "order_ABC123",
  "razorpay_payment_id": "pay_XYZ789",
  "razorpay_signature": "sha256-hmac-signature",
  "type": "BOOKING"
}
```
**Response (200):**
```json
{
  "verified": true,
  "payment_id": "pay_XYZ789"
}
```

---

## HTTP Status Codes Reference

| Code | Meaning | When |
|------|---------|------|
| 200 | OK | Request succeeded |
| 201 | Created | User registered |
| 400 | Bad Request | Validation error, missing fields |
| 401 | Unauthorized | Missing/expired JWT token |
| 403 | Forbidden | JWT valid but insufficient permission |
| 404 | Not Found | Locker or booking does not exist |
| 409 | Conflict | Email already registered |
| 500 | Server Error | Unexpected backend error |

---

# 8. Database Schema

**Database:** MongoDB Atlas (NoSQL Document Store)  
**Database Name:** `tuckit`

---

## Collections

### `users`
```
┌────────────────────────────────────────────────────────────┐
│ users                                                      │
├───────────────────┬──────────────┬────────────────────────┤
│ Field             │ Type         │ Notes                  │
├───────────────────┼──────────────┼────────────────────────┤
│ _id               │ ObjectId     │ Primary key (auto)     │
│ name              │ String       │ Full name              │
│ email             │ String       │ Unique index           │
│ passwordHash      │ String       │ BCrypt (cost=12)       │
│ mobileNumber      │ String       │ Optional               │
│ address           │ String       │ Optional               │
│ aadhaarNumber     │ String       │ Set once, locked       │
│ backupPersonName  │ String       │ Emergency contact      │
│ backupPersonPhone │ String       │ Emergency contact      │
│ profileComplete   │ Boolean      │ All fields filled?     │
│ createdAt         │ DateTime     │ Auto-set               │
└───────────────────┴──────────────┴────────────────────────┘
```

### `lockers`
```
┌───────────────────────────────────────────────────────────┐
│ lockers                                                   │
├─────────────┬───────────┬────────────────────────────────┤
│ Field       │ Type      │ Notes                          │
├─────────────┼───────────┼────────────────────────────────┤
│ _id         │ ObjectId  │ Primary key                    │
│ lockerCode  │ String    │ Unique (L-01, L-02, ...)       │
│ location    │ String    │ Physical location label        │
│ status      │ String    │ available|acquired|overdue     │
└─────────────┴───────────┴────────────────────────────────┘
```

### `bookings`
```
┌────────────────────────────────────────────────────────────┐
│ bookings                                                   │
├─────────────┬───────────┬─────────────────────────────────┤
│ Field       │ Type      │ Notes                           │
├─────────────┼───────────┼─────────────────────────────────┤
│ _id         │ ObjectId  │ Primary key                     │
│ userId      │ ObjectId  │ Ref: users._id (indexed)        │
│ lockerId    │ ObjectId  │ Ref: lockers._id (indexed)      │
│ durationHours│ Double   │ e.g. 2.0                        │
│ amountPaid  │ Double    │ Actual amount paid              │
│ startTime   │ DateTime  │ When booking started            │
│ expiryTime  │ DateTime  │ startTime + duration            │
│ status      │ String    │ active|partial|overdue|completed│
│ isOpen      │ Boolean   │ Is locker door currently open?  │
│ penaltyPaid │ Double    │ Penalty amount paid (default 0) │
│ paymentId   │ String    │ Razorpay payment_id             │
│ createdAt   │ DateTime  │ Auto-set                        │
└─────────────┴───────────┴─────────────────────────────────┘
```

### `payments`
```
┌──────────────────────────────────────────────────────────────┐
│ payments                                                     │
├────────────────────┬───────────┬──────────────────────────── │
│ Field              │ Type      │ Notes                       │
├────────────────────┼───────────┼─────────────────────────────┤
│ _id                │ ObjectId  │ Primary key                 │
│ userId             │ ObjectId  │ Ref: users._id              │
│ bookingId          │ ObjectId  │ Ref: bookings._id           │
│ razorpayOrderId    │ String    │ Razorpay order identifier   │
│ razorpayPaymentId  │ String    │ Razorpay payment identifier │
│ razorpaySignature  │ String    │ HMAC-SHA256 signature       │
│ amount             │ Double    │ Amount in INR               │
│ type               │ String    │ BOOKING | PENALTY           │
│ status             │ String    │ created|captured|failed     │
│ createdAt          │ DateTime  │ Auto-set                    │
└────────────────────┴───────────┴─────────────────────────────┘
```

### `otp_logs`
```
┌────────────────────────────────────────────────┐
│ otp_logs                                       │
├──────────┬──────────┬──────────────────────────┤
│ Field    │ Type     │ Notes                    │
├──────────┼──────────┼──────────────────────────┤
│ _id      │ ObjectId │ Primary key              │
│ userId   │ ObjectId │ Who requested the OTP    │
│ bookingId│ ObjectId │ Which booking            │
│ otp      │ String   │ 6-digit code             │
│ used     │ Boolean  │ Already consumed?        │
│ expiresAt│ DateTime │ 10 minutes from creation │
│ createdAt│ DateTime │ Auto-set                 │
└──────────┴──────────┴──────────────────────────┘
```

## Entity Relationship Diagram

```
┌─────────────┐         ┌──────────────┐        ┌──────────────┐
│    users    │ 1     M │   bookings   │ M    1 │   lockers    │
│─────────────│─────────│──────────────│────────│──────────────│
│ _id  (PK)   │         │ _id  (PK)    │        │ _id  (PK)    │
│ name        │         │ userId  (FK) │        │ lockerCode   │
│ email       │         │ lockerId(FK) │        │ location     │
│ passwordHash│         │ durationHours│        │ status       │
│ mobileNumber│         │ amountPaid   │        └──────────────┘
│ address     │         │ startTime    │
│ aadhaarNumber         │ expiryTime   │        ┌──────────────┐
│ ...profile  │         │ status       │        │   payments   │
└─────────────┘         │ isOpen       │        │──────────────│
                        │ penaltyPaid  │ 1    1 │ _id  (PK)    │
                        │ paymentId    │────────│ userId  (FK) │
                        └──────────────┘        │ bookingId(FK)│
                               │ 1              │ razorpayOrderId
                               │                │ razorpayPaymentId
                               │ M              │ amount       │
                        ┌──────────────┐        │ type         │
                        │  otp_logs    │        │ status       │
                        │──────────────│        └──────────────┘
                        │ _id  (PK)    │
                        │ userId  (FK) │
                        │ bookingId(FK)│
                        │ otp          │
                        │ used         │
                        │ expiresAt    │
                        └──────────────┘
```

---

# 9. Security Considerations

## Why `application.properties` is Excluded from Git

The `application.properties` file contains:
- MongoDB Atlas URI with username and password
- JWT signing secret (used to forge tokens if leaked)
- Razorpay API secret (used to process real payments)
- Gmail App Password

**If any of these are committed to a public GitHub repository, attackers can:**
- Access and wipe your entire database
- Create forged JWT tokens to impersonate any user
- Charge real money to your Razorpay account
- Send spam emails from your Gmail account

## Production Security Recommendations

| Area | Development | Production |
|------|-------------|------------|
| Secrets | `.properties` file | Environment variables / AWS Secrets Manager |
| JWT Expiry | 7 days | 15-60 minutes (+ refresh tokens) |
| CORS | `localhost:3000` | Your actual domain only |
| MongoDB | All IPs allowed | Whitelist server IP only |
| HTTPS | HTTP (dev) | HTTPS with TLS certificate (mandatory) |
| Razorpay | Test keys (`rzp_test_`) | Live keys (`rzp_live_`) |
| Aadhaar | Plain text | AES-256 encrypted at rest |

## Razorpay Payment Signature Verification

Every payment is cryptographically verified before any locker is unlocked:

```java
// PaymentService.java
String expectedSignature = hmacSHA256(orderId + "|" + paymentId, razorpayKeySecret);
if (!expectedSignature.equals(receivedSignature)) {
    throw new ResponseStatusException(PAYMENT_REQUIRED, "Signature mismatch");
}
// Only if signatures match → proceed with locker acquisition
```

This prevents anyone from faking a payment and getting free locker access.

---

# 10. Portability & Setup Guide

## System Requirements

| Tool | Version | Install Link |
|------|---------|-------------|
| Java JDK | 17+ | https://adoptium.net/ |
| Maven | 3.6+ | https://maven.apache.org/ |
| Node.js | 18+ | https://nodejs.org/ |
| npm | 9+ | Bundled with Node.js |
| Git | 2.x | https://git-scm.com/ |

## Installation Steps

```bash
# 1. Clone the repository
git clone https://github.com/2003Adarsh-kadalikar/Tuckit-Locker-system.git
cd Tuckit-Locker-system

# 2. Create backend configuration
cd backend/src/main/resources
cp application.properties.example application.properties
# Open application.properties and fill in your values (see below)

# 3. Build the backend
cd ../../../../backend
mvn clean install -DskipTests

# 4. Run the backend
java -jar target/tuckit-backend-1.0.0.jar

# 5. In a NEW terminal — install and run frontend
cd ../client
npm install
npm run dev

# 6. Open browser
# http://localhost:3000
```

## Required Configuration Values

You must fill in these values in `application.properties`:

| Key | Where to Get It |
|-----|----------------|
| `spring.data.mongodb.uri` | MongoDB Atlas → Connect → Drivers |
| `app.jwt.secret` | Generate: `openssl rand -base64 64` |
| `spring.mail.username` | Your Gmail address |
| `spring.mail.password` | Gmail → Security → App Passwords |
| `app.razorpay.key-id` | Razorpay Dashboard → Settings → API Keys |
| `app.razorpay.key-secret` | Same as above |

---

# 11. Deployment Architecture

## Backend Deployment (Any Linux server / AWS EC2)

```bash
# On your server:

# 1. Install Java 17
sudo apt install openjdk-17-jdk -y

# 2. Upload the JAR
scp backend/target/tuckit-backend-1.0.0.jar user@server:/app/

# 3. Create your application.properties on the server
nano /app/application.properties
# Fill in production values (MongoDB Atlas, production Razorpay keys, etc.)

# 4. Run as a background service
nohup java -jar /app/tuckit-backend-1.0.0.jar \
  --spring.config.location=/app/application.properties > /app/logs/backend.log 2>&1 &

# Or use systemd for auto-restart on reboot (recommended for production)
```

## Frontend Deployment (Netlify / Vercel / AWS S3)

```bash
cd client

# Update vite.config.ts proxy target to your production backend URL
# OR build with VITE_API_URL environment variable

npm run build
# Creates: client/dist/

# Deploy dist/ folder to:
# - Netlify: drag & drop dist/ to netlify.com
# - Vercel: vercel deploy dist/
# - AWS S3: aws s3 sync dist/ s3://your-bucket-name
```

## Docker-Based Portable Deployment

```yaml
# docker-compose.yml (create in project root)
version: '3.8'
services:
  backend:
    build: ./backend
    ports:
      - "8080:8080"
    environment:
      - SPRING_DATA_MONGODB_URI=${MONGODB_URI}
      - APP_JWT_SECRET=${JWT_SECRET}
      - SPRING_MAIL_USERNAME=${GMAIL_USER}
      - SPRING_MAIL_PASSWORD=${GMAIL_PASS}
      - APP_RAZORPAY_KEY_ID=${RAZORPAY_KEY_ID}
      - APP_RAZORPAY_KEY_SECRET=${RAZORPAY_KEY_SECRET}

  frontend:
    build: ./client
    ports:
      - "3000:80"
    depends_on:
      - backend
```

```bash
# Run everything with Docker:
docker-compose up --build
```

---

# 12. Future Enhancements

## 🚀 Scalability

| Enhancement | Description |
|-------------|-------------|
| Horizontal scaling | Run multiple backend instances behind an Nginx load balancer |
| Redis caching | Cache locker status in Redis to reduce MongoDB reads |
| WebSocket | Real-time locker status updates instead of polling |
| Message queue | Use RabbitMQ/Kafka for async email OTP sending |

## 🔒 Security Upgrades

| Enhancement | Description |
|-------------|-------------|
| Refresh tokens | Short-lived access tokens (15 min) + refresh tokens (7 days) |
| Rate limiting | Prevent brute-force OTP attempts using `Bucket4j` |
| Aadhaar encryption | AES-256 encrypt Aadhaar at rest |
| Audit logging | Log all locker open/close events for security review |

## 🏗 Microservices Transition

```
Current (Monolithic):          Future (Microservices):
                               
  tuckit-backend               ┌─── auth-service
       │                       ├─── locker-service
  All logic in                 ├─── payment-service
  one Spring Boot              ├─── notification-service
  application                  └─── API Gateway (Spring Cloud)
```

## 📱 Mobile App
- React Native or Flutter app for native OTP scanning and nearby locker discovery
- QR code scanning to open lockers without typing OTP

---

# 13. Common Errors & Troubleshooting

### ❌ `error: src refspec main does not match any`
**Cause:** Your local git branch is `master` but you're pushing to `main`  
**Fix:**
```bash
git branch -M main
git push -u origin main --force
```

---

### ❌ `MongoTimeoutException: Timed out`
**Cause:** MongoDB Atlas is unreachable  
**Fix:**
1. Go to MongoDB Atlas → **Network Access** → Add `0.0.0.0/0`
2. Check your `spring.data.mongodb.uri` — URL-encode special chars in password
3. Verify your internet connection

---

### ❌ `Port 8080 already in use`
```bash
# Windows:
netstat -ano | findstr :8080
taskkill /PID <PID> /F

# macOS/Linux:
lsof -ti:8080 | xargs kill -9
```

---

### ❌ `CORS Error` on frontend API calls
**Fix:** Add your frontend URL to `application.properties`:
```properties
app.cors.origins=http://localhost:3000,http://localhost:5173
```
Restart the backend after saving.

---

### ❌ OTP email not delivered
**Checklist:**
1. Check spam folder
2. Verify Gmail App Password (16 chars, spaces included)
3. Confirm 2-Step Verification is on at myaccount.google.com
4. Backend logs will show `javax.mail.AuthenticationFailedException` if credentials are wrong

---

### ❌ Razorpay checkout window doesn't appear
**Checklist:**
1. Confirm Razorpay keys in `application.properties`
2. Confirm `<script src="https://checkout.razorpay.com/v1/checkout.js">` is in `client/index.html`
3. Check browser console for `window.Razorpay is not defined`

---

### ❌ `java: command not found`
**Fix:** Java not installed or not in PATH
```bash
# Install Java 17 → https://adoptium.net/
# Then restart your terminal
java -version
```

---

### ❌ `npm install` fails / `ENOENT package.json`
**Cause:** You're not in the `client/` folder  
**Fix:**
```bash
cd client    # ← you MUST be inside the client folder
npm install
```

---

### ❌ Validation error when paying (400 Bad Request)
**Cause:** Frontend may have JSX files shadowing TSX files  
**Fix:** Delete any `.jsx` duplicates that exist alongside `.tsx` files in `client/src/`:
```bash
# Check for duplicates
ls client/src/pages/*.jsx
ls client/src/components/*.jsx
# Delete any .jsx files that have a matching .tsx version
```

---

<div align="center">

---

*Tuckit Smart Locker System — Built with Spring Boot + React + MongoDB*  
*Documentation Version 1.0 | April 2026*

</div>
