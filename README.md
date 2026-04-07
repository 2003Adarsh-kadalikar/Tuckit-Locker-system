<div align="center">

# 🔐 Tuckit — Smart Locker System

**A full-stack smart locker management platform built with Spring Boot + React**

[![Java](https://img.shields.io/badge/Java-17-orange?style=flat-square&logo=openjdk)](https://adoptium.net/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.3-brightgreen?style=flat-square&logo=springboot)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-18-blue?style=flat-square&logo=react)](https://react.dev/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green?style=flat-square&logo=mongodb)](https://cloud.mongodb.com/)
[![Razorpay](https://img.shields.io/badge/Razorpay-Payments-blue?style=flat-square)](https://razorpay.com/)

</div>

---

## 📋 Table of Contents

- [Project Overview](#-project-overview)
- [System Requirements](#-system-requirements)
- [Project Structure](#-project-structure)
- [Step-by-Step Setup (Fresh System)](#-step-by-step-setup-fresh-system)
  - [1. Install Java 17](#step-1-install-java-17)
  - [2. Install Maven](#step-2-install-maven)
  - [3. Install Node.js](#step-3-install-nodejs)
  - [4. Install Git](#step-4-install-git)
  - [5. Clone the Repository](#step-5-clone-the-repository)
  - [6. Configure the Backend](#step-6-configure-the-backend-secrets)
  - [7. Install & Run the Backend](#step-7-install--run-the-backend)
  - [8. Install & Run the Frontend](#step-8-install--run-the-frontend)
- [External Services Setup](#-external-services-you-must-configure)
- [Running the Application](#-running-the-application)
- [Production Build](#-building-for-production)
- [API Overview](#-api-overview)
- [Common Errors & Fixes](#-common-errors--fixes)
- [Docker (Optional)](#-docker-optional-portable-setup)
- [Security Best Practices](#-security-best-practices)
- [Recommended .gitignore](#-recommended-gitignore)

---

## 🏠 Project Overview

Tuckit is a full-stack smart locker management system that allows users to:

- 🔒 Acquire a locker and pay via Razorpay
- 📧 Open/close lockers via OTP sent to email
- 📦 Do full or partial pickups of belongings
- ⚠️ Automatically track overdue lockers with penalty charges
- 👤 Manage user profiles with emergency contact info

| Layer    | Technology                     | Port  |
|----------|-------------------------------|-------|
| Backend  | Java 17 + Spring Boot 3.2.3   | 8080  |
| Frontend | React 18 + Vite + TypeScript  | 3000  |
| Database | MongoDB Atlas (cloud)         | —     |

---

## ✅ System Requirements

Before starting, make sure a fresh system has **all** of the following installed:

| Tool       | Minimum Version | What It's For              |
|------------|----------------|----------------------------|
| **Java JDK** | 17             | Running the Spring Boot backend |
| **Maven**  | 3.6+           | Building the Java project  |
| **Node.js**| 18+            | Running the React frontend |
| **npm**    | 9+             | Installing frontend packages (comes with Node) |
| **Git**    | 2.x            | Cloning the repository     |

> **How to check if already installed:** Open a terminal and run:
> ```bash
> java -version
> mvn -version
> node -v
> npm -v
> git --version
> ```

---

## 📁 Project Structure

```
Takkit/
├── backend/                        ← Spring Boot application
│   ├── src/
│   │   └── main/
│   │       ├── java/com/tuckit/    ← Java source code
│   │       └── resources/
│   │           ├── application.properties          ← ⚠ NOT in git (you create this)
│   │           └── application.properties.example  ← ✅ Template (copy this)
│   ├── target/                     ← Build output (auto-generated)
│   └── pom.xml                     ← Maven dependencies
│
├── client/                         ← React + Vite frontend
│   ├── src/
│   │   ├── pages/                  ← Login, Signup, Dashboard, Profile
│   │   ├── components/             ← Navbar, Modals, etc.
│   │   └── api.ts                  ← Axios API client
│   ├── public/
│   ├── package.json
│   └── vite.config.ts              ← Proxies /api → localhost:8080
│
├── .gitignore
└── README.md
```

---

## 🚀 Step-by-Step Setup (Fresh System)

### Step 1: Install Java 17

**Windows / macOS / Linux:**

1. Go to: **https://adoptium.net/temurin/releases/**
2. Select: **Version 17**, your OS, and architecture (x64 for most laptops)
3. Download and run the installer
4. ✅ Verify: Open a new terminal and run:
   ```bash
   java -version
   # Expected: openjdk version "17.x.x"
   ```

> 💡 On **Ubuntu/Debian Linux**, you can also run:
> ```bash
> sudo apt update && sudo apt install openjdk-17-jdk -y
> ```

---

### Step 2: Install Maven

Maven is the build tool for the Java backend.

**Windows:**
1. Go to: **https://maven.apache.org/download.cgi**
2. Download `apache-maven-3.9.x-bin.zip`
3. Extract to `C:\tools\apache-maven-3.9.x`
4. Add to PATH: Search "Environment Variables" → Edit `Path` → Add `C:\tools\apache-maven-3.9.x\bin`
5. Open a new terminal and verify:
   ```bash
   mvn -version
   # Expected: Apache Maven 3.9.x
   ```

**macOS (with Homebrew):**
```bash
brew install maven
```

**Ubuntu/Debian Linux:**
```bash
sudo apt install maven -y
```

---

### Step 3: Install Node.js

Node.js is required to run and build the React frontend.

1. Go to: **https://nodejs.org/**
2. Download the **LTS version (18 or higher)**
3. Run the installer — it also installs `npm` automatically
4. ✅ Verify:
   ```bash
   node -v
   # Expected: v18.x.x or higher

   npm -v
   # Expected: 9.x.x or higher
   ```

**Ubuntu/Debian Linux:**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install nodejs -y
```

---

### Step 4: Install Git

1. Go to: **https://git-scm.com/downloads**
2. Download and install for your OS
3. ✅ Verify:
   ```bash
   git --version
   # Expected: git version 2.x.x
   ```

---

### Step 5: Clone the Repository

Open a terminal, navigate to where you want the project, and run:

```bash
git clone https://github.com/YOUR_USERNAME/tuckit.git
cd tuckit
```

You will now see the `Takkit/` folder with `backend/` and `client/` inside.

---

### Step 6: Configure the Backend (Secrets)

The backend needs a configuration file that contains **private API keys and secrets**. This file is intentionally **not included** in the repository for security reasons.

**You must create it manually by following these steps:**

#### 6a. Copy the template file

```bash
# Navigate into the backend resources folder
cd backend/src/main/resources

# Copy the template
cp application.properties.example application.properties
```

> **Windows users:** You can also right-click `application.properties.example` in File Explorer → Copy → Paste → Rename to `application.properties`

#### 6b. Fill in your values

Open `application.properties` in any text editor (Notepad, VS Code, etc.) and replace each placeholder:

```properties
# ── MongoDB Atlas ──────────────────────────────────────────
spring.data.mongodb.uri=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<dbname>?retryWrites=true&w=majority

# ── JWT Secret ─────────────────────────────────────────────
app.jwt.secret=REPLACE_WITH_YOUR_BASE64_SECRET_MIN_64_CHARS

# ── Gmail SMTP ─────────────────────────────────────────────
spring.mail.username=your-gmail@gmail.com
spring.mail.password=xxxx xxxx xxxx xxxx    ← Gmail App Password (16 chars)

# ── Razorpay ───────────────────────────────────────────────
app.razorpay.key-id=rzp_test_XXXXXXXXXXXXX
app.razorpay.key-secret=XXXXXXXXXXXXXXXXXXXXXXXXXX

# ── CORS ───────────────────────────────────────────────────
app.cors.origins=http://localhost:3000
```

See the [External Services section](#-external-services-you-must-configure) below for how to get each key.

---

### Step 7: Install & Run the Backend

Open a terminal and navigate to the **backend** folder:

```bash
# From the project root:
cd backend

# Build the project (downloads all Java dependencies, takes ~1-2 min on first run)
mvn clean install -DskipTests

# Run the backend server
java -jar target/tuckit-backend-1.0.0.jar
```

✅ **Success output looks like:**
```
? ========================================
?  Tuckit Smart Locker System — Backend
?  Running at http://localhost:8080
? ========================================
```

> The backend is now live at: **http://localhost:8080**

---

### Step 8: Install & Run the Frontend

Open a **new terminal** (keep the backend running in the other one) and navigate to the **client** folder:

```bash
# From the project root:
cd client

# Install all frontend dependencies
npm install

# Start the development server
npm run dev
```

✅ **Success output looks like:**
```
  VITE v5.x.x  ready in 300ms

  ➜  Local:   http://localhost:3000/
```

> Open your browser and go to: **http://localhost:3000**

---

## 🔑 External Services You Must Configure

### 1. MongoDB Atlas (Free Database)

MongoDB Atlas is a free cloud database. The app **will not start** without a valid URI.

1. Go to **https://cloud.mongodb.com** and create a free account
2. Create a **Free Cluster** (M0 — Shared, no credit card needed)
3. Click **"Connect"** → **"Drivers"** → Copy the connection string
4. Create a **database user** (username + password)
5. Under **Network Access** → Add `0.0.0.0/0` to allow all IPs (for development)
6. Paste into `application.properties`:
   ```properties
   spring.data.mongodb.uri=mongodb+srv://YOUR_USER:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/tuckit?retryWrites=true&w=majority
   ```

> ⚠️ URL-encode special characters in passwords! Replace `@` with `%40`, `#` with `%23`, etc.

---

### 2. JWT Secret Key

Generate a secure random Base64 key (minimum 64 characters):

**Online:** Visit https://generate.plus/en/base64 → set length to 64 → copy

**Terminal (macOS/Linux):**
```bash
openssl rand -base64 64
```

**Terminal (Windows PowerShell):**
```powershell
[Convert]::ToBase64String((1..48 | ForEach-Object { [byte](Get-Random -Max 256) }))
```

Paste into `application.properties`:
```properties
app.jwt.secret=YOUR_GENERATED_64_CHAR_BASE64_STRING
```

---

### 3. Gmail App Password (for OTP emails)

The app sends OTP codes via email. You **cannot** use your regular Gmail password — you need an **App Password**.

1. Enable **2-Step Verification** on your Google account: https://myaccount.google.com/security
2. Go to **App Passwords**: https://myaccount.google.com/apppasswords
3. Select app: **"Mail"** → Select device: **"Other (Custom name)"** → give it any name
4. Click **Generate** → Copy the 16-character password (format: `xxxx xxxx xxxx xxxx`)
5. Paste into `application.properties`:
   ```properties
   spring.mail.username=your-gmail@gmail.com
   spring.mail.password=xxxx xxxx xxxx xxxx
   ```

---

### 4. Razorpay API Keys (for payments)

1. Create a free account at **https://dashboard.razorpay.com**
2. Go to **Settings** → **API Keys** → **Generate Test Key**
3. Copy the **Key ID** and **Key Secret**
4. Paste into `application.properties`:
   ```properties
   app.razorpay.key-id=rzp_test_XXXXXXXXXXXXX
   app.razorpay.key-secret=XXXXXXXXXXXXXXXXXXXXXXXXXX
   ```

> 💡 Use **test mode keys** (prefix: `rzp_test_`) for development. Switch to live keys only when deploying to production.

**Test Card for payments:**
| Field        | Value              |
|--------------|--------------------|
| Card Number  | `4111 1111 1111 1111` |
| Expiry       | Any future date    |
| CVV          | Any 3 digits       |
| OTP          | `123456`           |

---

## ▶️ Running the Application

Once setup is complete, use **two separate terminals**:

**Terminal 1 — Backend:**
```bash
cd backend
java -jar target/tuckit-backend-1.0.0.jar
```

**Terminal 2 — Frontend:**
```bash
cd client
npm run dev
```

Then open: **http://localhost:3000** 🎉

> The frontend Vite dev server automatically proxies all `/api/*` requests to `http://localhost:8080`, so no additional configuration is needed.

---

## 🏗️ Building for Production

### Backend (create a runnable JAR):
```bash
cd backend
mvn clean package -DskipTests
# JAR file created at: backend/target/tuckit-backend-1.0.0.jar
# Run it on any machine with Java 17:
java -jar target/tuckit-backend-1.0.0.jar
```

### Frontend (create optimized static files):
```bash
cd client
npm run build
# Output created at: client/dist/
# Serve this folder with any web server (Nginx, Apache, Vercel, Netlify, etc.)
```

---

## 📡 API Overview

All backend endpoints are prefixed with `/api`.

| Method | Endpoint                  | Auth Required | Description              |
|--------|--------------------------|---------------|--------------------------|
| POST   | `/api/auth/signup`       | No            | Register new user        |
| POST   | `/api/auth/login`        | No            | Login and get JWT token  |
| GET    | `/api/auth/me`           | Yes (JWT)     | Get current user profile |
| PUT    | `/api/auth/profile`      | Yes (JWT)     | Update user profile      |
| GET    | `/api/lockers`           | Yes (JWT)     | List all lockers         |
| POST   | `/api/lockers/acquire`   | Yes (JWT)     | Acquire a locker         |
| POST   | `/api/lockers/request-otp` | Yes (JWT)  | Send OTP to email        |
| POST   | `/api/lockers/verify-otp`  | Yes (JWT)  | Verify OTP, open locker  |
| POST   | `/api/lockers/pickup`    | Yes (JWT)     | Pickup items             |
| POST   | `/api/lockers/close`     | Yes (JWT)     | Close locker door        |
| POST   | `/api/payment/create-order` | Yes (JWT) | Create Razorpay order    |
| POST   | `/api/payment/verify`    | Yes (JWT)     | Verify payment signature |

> 💡 Health check: `GET http://localhost:8080/api/auth/health`

---

## 🔧 Common Errors & Fixes

### ❌ "java: command not found" or "'java' is not recognized"
**Fix:** Java is not installed or not in PATH.
- Install Java 17 from https://adoptium.net/
- On Windows: restart your terminal after installation

---

### ❌ "mvn: command not found"
**Fix:** Maven is not installed or not in PATH.
- See [Step 2](#step-2-install-maven) above
- On Windows: after adding to PATH, open a **new** terminal

---

### ❌ Backend won't start — `application.properties not found`
**Fix:** You haven't created the config file yet.
```bash
cd backend/src/main/resources
cp application.properties.example application.properties
# Now fill in your real values
```

---

### ❌ `MongoTimeoutException` or `MongoSocketOpenException`
**Fix:** Your MongoDB URI is wrong or your IP is not whitelisted.
1. Check your `spring.data.mongodb.uri` in `application.properties`
2. In MongoDB Atlas → **Network Access** → Add `0.0.0.0/0`
3. Make sure username/password are correct and special chars are URL-encoded

---

### ❌ "Invalid email or password" on login (even with correct credentials)
**Fix:** Old backend JAR may be running. Kill it and restart:
```bash
# Windows PowerShell:
Get-Process java | Stop-Process -Force
java -jar target/tuckit-backend-1.0.0.jar

# macOS/Linux:
pkill -f "tuckit-backend"
java -jar target/tuckit-backend-1.0.0.jar
```

---

### ❌ CORS Error when signing up / logging in
**Fix:** Your frontend URL is not in the CORS allowed list.  
Open `application.properties` and verify:
```properties
app.cors.origins=http://localhost:3000,http://localhost:5173
```
Then restart the backend.

---

### ❌ Email OTP not received
**Fix:** Gmail SMTP is not configured correctly.
1. Make sure you're using an **App Password** (not your Gmail password)
2. Check that 2-Step Verification is enabled on your Google account
3. Look for the email in your spam folder

---

### ❌ Razorpay checkout window not opening
**Fix:**
1. Make sure `app.razorpay.key-id` and `app.razorpay.key-secret` are set in `application.properties`
2. Make sure the Razorpay script is loaded in `client/index.html`:
   ```html
   <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
   ```
3. Rebuild and restart the backend after changing the key

---

### ❌ `npm install` fails
**Fix:** Clear the cache and retry:
```bash
npm cache clean --force
npm install
```
If still failing: delete `node_modules` and `package-lock.json`, then retry:
```bash
cd client
rm -rf node_modules package-lock.json
npm install
```

---

### ❌ Port 8080 already in use
```bash
# Windows:
netstat -ano | findstr :8080
taskkill /PID <PID_NUMBER> /F

# macOS/Linux:
lsof -ti:8080 | xargs kill -9
```

---

## 🐳 Docker (Optional Portable Setup)

If you have Docker installed, you can run the backend without needing Java or Maven.

> **Install Docker:** https://docs.docker.com/get-docker/

### Create `backend/Dockerfile`:
```dockerfile
FROM eclipse-temurin:17-jdk-alpine AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN ./mvnw package -DskipTests 2>/dev/null || mvn package -DskipTests

FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY --from=build /app/target/tuckit-backend-1.0.0.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
```

### Build and run:
```bash
# Build the Docker image
docker build -t tuckit-backend ./backend

# Run (mount your application.properties as a volume)
docker run -p 8080:8080 \
  -v $(pwd)/backend/src/main/resources/application.properties:/app/application.properties \
  tuckit-backend
```

---

## 🔒 Security Best Practices

> ⚠️ **Never commit real secrets to Git.** If you accidentally commit an API key, immediately revoke it and generate a new one.

| Practice | Why |
|----------|-----|
| ✅ Keep `application.properties` in `.gitignore` | Prevents leaking database credentials, API keys |
| ✅ Use Gmail **App Passwords**, not your real password | Real password gives full account access |
| ✅ Use Razorpay **test keys** during development | Prevents real charges |
| ✅ Generate a **strong, unique JWT secret** (64+ chars) | Prevents token forgery |
| ✅ Rotate API keys regularly | Limits damage if a key is ever exposed |
| ✅ Never log passwords or tokens in the code | Logs may be stored insecurely |
| ✅ Use MongoDB Atlas **IP whitelisting** in production | Restrict DB access to your server's IP only |

---

## 📝 Recommended `.gitignore`

The repo already includes a proper `.gitignore`. For reference, here are the critical entries:

```gitignore
# Secrets — NEVER commit these
backend/src/main/resources/application.properties
*.env
.env

# Build output
target/
client/dist/

# Node packages
client/node_modules/

# IDE files
.idea/
.vscode/
*.iml
```

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m "Add my feature"`
4. Push to the branch: `git push origin feature/my-feature`
5. Open a Pull Request

---

## 📜 License

This project is for educational and portfolio purposes.

---

<div align="center">

**Built with ❤️ using Spring Boot + React**

</div>
