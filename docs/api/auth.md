# BharatEcommerce Authentication & RBAC API Specification

**Base URL:** `/api/v1/auth`  
**Authentication Scheme:** Bearer JWT Access Token (`Authorization: Bearer <token>`)  
**JWT Algorithm:** `HS256` pinned  
**Access Token Lifetime:** 15 minutes (`15m`)  
**Refresh Token Lifetime:** 30 days (`30d`)  
**Password Hashing:** `bcryptjs` with cost factor 12  
**OTP Policy:** 6-digit numeric, random, 5-minute expiry, 5 max attempts, 30-second resend cooldown. **No universal or fallback OTPs.**

---

## 1. Security Architecture & Standards

### 1.1 Password Security
- Passwords must be at least 8 characters and at most 128 characters.
- Must contain at least one uppercase letter, one lowercase letter, and one number.
- Rejects trivially weak passwords (`password`, `12345678`, `admin123`, `bharat123`).
- Stored exclusively as bcrypt hashes (cost factor 12). Plaintext passwords are never stored, logged, or returned in API responses.

### 1.2 Account Lockout & Generic Error Messages
- After 5 consecutive failed login attempts, the account is locked for 15 minutes (`lockedUntil = now + 15m`).
- All login endpoints return generic error messages (e.g. `Invalid phone number or password` or `Invalid admin credentials`) to prevent user enumeration attacks.

### 1.3 Refresh Token Family Rotation & Reuse Detection
- Refresh tokens are delivered in the JSON body for mobile clients.
- For the admin web client (`clientType: 'web'` or `X-Client-Type: web`), refresh tokens are also delivered via an `httpOnly`, `SameSite: 'lax'`, `secure` (in production) cookie (`Path: /api/v1/auth`).
- Refresh tokens are stored in the database hashed with SHA-256.
- Each login session creates a unique `familyId`.
- When a refresh token is exchanged via `POST /auth/refresh`, the old token is marked `revokedAt = now` and a new rotated refresh token is issued in the same family.
- **Reuse Detection:** If an already-revoked refresh token is ever presented again, the system detects a potential token theft and immediately revokes all tokens in the entire `familyId`, logging an `REFRESH_TOKEN_REUSE_DETECTED` audit security event.

### 1.4 Rate Limiting
- Sensitive authentication routes are guarded by `authRateLimiter` (strict limit per IP window).
- OTP requests enforce an explicit 30-second cooldown per target phone/email.

---

## 2. Customer Endpoints

### 2.1 Customer Registration
Creates an unverified customer account.
- **Method / Path:** `POST /api/v1/auth/register`
- **Caller:** Public

**Request Body:**
```json
{
  "name": "Arjun Sundaram",
  "phone": "+91 98200 99881",
  "email": "arjun.s@example.in",
  "password": "SecurePassword@2026!"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "statusCode": 201,
  "message": "Customer account created successfully. Please verify your phone number.",
  "data": {
    "user": {
      "id": "c7a8b9d0-...",
      "name": "Arjun Sundaram",
      "phone": "+91 98200 99881",
      "email": "arjun.s@example.in",
      "role": "CUSTOMER",
      "phoneVerifiedAt": null,
      "emailVerifiedAt": null,
      "isActive": true
    }
  }
}
```

---

### 2.2 Request Phone OTP
Dispatches an OTP to the target phone number for login or verification.
- **Method / Path:** `POST /api/v1/auth/phone-otp/request`
- **Caller:** Public

**Request Body:**
```json
{
  "phone": "+91 98200 99881",
  "purpose": "PHONE_VERIFICATION"
}
```
*Valid purposes:* `LOGIN`, `PHONE_VERIFICATION`, `PASSWORD_RESET`.

**Response (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "OTP sent successfully",
  "data": {
    "target": "+91 98200 99881",
    "expiresInSeconds": 300,
    "resendAvailableInSeconds": 30
  }
}
```

---

### 2.3 Verify Phone OTP
Verifies the OTP. If `purpose === 'LOGIN'`, completes authentication and issues JWT tokens.
- **Method / Path:** `POST /api/v1/auth/phone-otp/verify`
- **Caller:** Public

**Request Body:**
```json
{
  "phone": "+91 98200 99881",
  "code": "849201",
  "purpose": "LOGIN",
  "deviceInfo": "Customer Mobile App"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Verification successful",
  "data": {
    "user": { ... },
    "accessToken": "eyJhbGciOi...",
    "refreshToken": "4a7b8c...",
    "expiresIn": "15m"
  }
}
```

---

### 2.4 Email Verification Request & Confirm

#### Request Verification Code
- **Method / Path:** `POST /api/v1/auth/email-verification/request`
- **Request Body:** `{ "email": "customer@example.in" }`
- **Response (200 OK):** `{ "success": true, "message": "Verification code sent to your email" }`

#### Confirm Verification Code
- **Method / Path:** `POST /api/v1/auth/email-verification/confirm`
- **Request Body:** `{ "email": "customer@example.in", "code": "654321" }`
- **Response (200 OK):** `{ "success": true, "message": "Email verified successfully" }`

---

### 2.5 Customer Password Login
Authenticates customer using registered phone number and password.
- **Method / Path:** `POST /api/v1/auth/login`
- **Caller:** Public

**Request Body:**
```json
{
  "phone": "+91 98201 88921",
  "password": "SecurePassword@2026!",
  "deviceInfo": "Customer Android App"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "user-uuid",
      "name": "Rahul Sharma",
      "phone": "+91 98201 88921",
      "email": "rahul.sharma@gmail.com",
      "role": "CUSTOMER"
    },
    "accessToken": "eyJhbGciOi...",
    "refreshToken": "8f3b2a...",
    "expiresIn": "15m"
  }
}
```

---

## 3. Admin & Staff Endpoints

### 3.1 Admin & Staff Login
Authenticates store owner, managers, catalog managers, support agents, and dispatchers.
- **Method / Path:** `POST /api/v1/auth/admin/login`
- **Caller:** Staff only (Non-staff roles receive generic 401)
- **Headers:** `X-Client-Type: web` (optional, sets httpOnly cookie)

**Request Body:**
```json
{
  "identifier": "owner@bharatecommerce.in",
  "password": "Admin@Bharat2026!",
  "clientType": "web"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Admin login successful",
  "data": {
    "user": {
      "id": "owner-uuid",
      "name": "Vikramaditya Sengupta",
      "email": "owner@bharatecommerce.in",
      "role": "STORE_OWNER"
    },
    "permissions": ["*"],
    "accessToken": "eyJhbGciOi...",
    "refreshToken": "7d9e1f...",
    "expiresIn": "15m"
  }
}
```

---

## 4. Delivery Partner Endpoints

### 4.1 Delivery Partner Login
Authenticates registered last-mile delivery fleet riders using phone + PIN or phone + OTP.
- **Method / Path:** `POST /api/v1/auth/partner/login`
- **Caller:** Registered delivery partners only

**Request Body (4-Digit PIN or Password):**
```json
{
  "phone": "+91 98201 44521",
  "pin": "4829",
  "deviceInfo": "Ather 450X Fleet App"
}
```
*Note: In development, delivery partners are seeded with default dev PIN `4829`.*

**Response (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Delivery partner login successful",
  "data": {
    "user": {
      "name": "Ramesh Verma",
      "phone": "+91 98201 44521",
      "role": "DELIVERY_PARTNER"
    },
    "partner": {
      "code": "DP-001",
      "vehicleNumber": "MH 02 ER 8821",
      "currentHub": "Andheri West & Juhu Hub (Zone 1)"
    },
    "accessToken": "eyJhbGciOi...",
    "refreshToken": "1a2b3c...",
    "expiresIn": "15m"
  }
}
```

---

## 5. Session & Token Management

### 5.1 Rotate Refresh Token
Exchanges an active refresh token for a new access token and rotated refresh token.
- **Method / Path:** `POST /api/v1/auth/refresh`
- **Caller:** Public (Bearer token not required; token provided in body or cookie)

**Request Body:**
```json
{
  "refreshToken": "7d9e1f..."
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Token refreshed successfully",
  "data": {
    "accessToken": "eyJhbGciOi...",
    "refreshToken": "new_rotated_refresh_token_here",
    "expiresIn": "15m"
  }
}
```

---

### 5.2 Logout (Current Device)
Revokes the presented refresh token and clears auth cookies.
- **Method / Path:** `POST /api/v1/auth/logout`
- **Caller:** Public

---

### 5.3 Logout All Sessions
Revokes all active sessions and refresh tokens across all devices for the authenticated user.
- **Method / Path:** `POST /api/v1/auth/logout-all`
- **Caller:** Authenticated (`Authorization: Bearer <token>`)

---

### 5.4 Get Current User Profile & Permissions
Returns identity and permission list for the currently authenticated user.
- **Method / Path:** `GET /api/v1/auth/me`
- **Caller:** Authenticated (`Authorization: Bearer <token>`)

---

## 6. Password Recovery & Changes

### 6.1 Forgot Password
Dispatches a password reset code to phone (SMS) or email.
- **Method / Path:** `POST /api/v1/auth/password/forgot`
- **Caller:** Public

---

### 6.2 Reset Password
Verifies reset code, updates password (bcrypt cost 12), and **invalidates all active sessions**.
- **Method / Path:** `POST /api/v1/auth/password/reset`
- **Caller:** Public

---

### 6.3 Change Password
Changes password for an authenticated session and revokes other sessions.
- **Method / Path:** `POST /api/v1/auth/password/change`
- **Caller:** Authenticated (`Authorization: Bearer <token>`)

---

## 7. Protected Role Separation & Ping Endpoints

Used to verify role and permission enforcement across client boundaries:

| Method / Path | Required Role | Required Permission | Description |
| :--- | :--- | :--- | :--- |
| `GET /api/v1/admin/ping` | Staff roles | `dashboard:view` (Owner has `*`) | Verifies staff authorization |
| `GET /api/v1/customer/ping` | `CUSTOMER` | None | Verifies customer authorization |
| `GET /api/v1/partner/ping` | `DELIVERY_PARTNER` | None | Verifies delivery fleet authorization |

---

## 8. Standard Error Responses

All error responses adhere to the unified format:

```json
{
  "success": false,
  "statusCode": 401,
  "message": "Invalid phone number or password"
}
```

**Common Status Codes:**
- `400 Bad Request`: Missing fields or invalid OTP code.
- `401 Unauthorized`: Invalid credentials, expired token, or session invalidated.
- `403 Forbidden`: Insufficient role/permissions, deactivated account, or refresh token reuse detected.
- `409 Conflict`: Phone number or email already registered.
- `423 Locked`: Account locked for 15 minutes due to 5 consecutive failed login attempts.
- `429 Too Many Requests`: Rate limit exceeded or OTP resend cooldown active.
