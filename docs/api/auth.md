# Authentication & Role-Based Access Control (API Reference)

**Base URL:** `/api/v1/auth`

---

## 1. Role Isolation Rules
- **One Account, One Role:** Every `User` has exactly one role (`CUSTOMER`, `DELIVERY_PARTNER`, or staff role `STORE_OWNER` / `STORE_MANAGER` / `CATALOG_MANAGER` / `SUPPORT_LEAD` / `ACCOUNTS_EXEC` / `ADMIN`).
- **Endpoint Separation:** Each login flow accepts **only** its matching role and returns a generic error for any other role so roles are never leaked.
- **Refresh Token Isolation:** Refresh tokens bind to a `clientType` (`customer`, `partner`, `admin`) and are rejected if used from another client type.

---

## 2. Customer Authentication (Phone OTP Only, No Password)

### `POST /api/v1/auth/register`
Creates an unverified `CUSTOMER` account (`phoneVerifiedAt: null`, `passwordHash: null`). Rejects any phone or email already belonging to a customer, partner, or staff account (`409`).
- **Body:** `{ "name": "Aarav Sharma", "phone": "+919876543210", "email": "optional@example.com" }`

### `POST /api/v1/auth/phone-otp/request`
Dispatches a 6-digit OTP (`LOGIN`, `PHONE_VERIFICATION`, `ACCOUNT_DELETION`).
- **Body:** `{ "phone": "+919876543210", "purpose": "LOGIN" }`
- **Rules:** For `LOGIN`, returns `404 "No account found, please register"` if unregistered, generic `401` if non-customer role, `403` if deactivated. Enforces 30s resend cooldown (`429`).

### `POST /api/v1/auth/phone-otp/verify`
Verifies the 6-digit OTP (5m expiry, max 5 attempts, single-use) and issues `accessToken` + `refreshToken` (`clientType: "customer"`).
- **Body:** `{ "phone": "+919876543210", "code": "123456", "purpose": "LOGIN" }`

---

## 3. Delivery Partner Authentication (Phone OTP Only, Admin-Created)

### `POST /api/v1/auth/partner/otp/request`
Dispatches a 6-digit OTP (`PARTNER_LOGIN`) for active `DELIVERY_PARTNER` accounts only. Rejects customers, staff, or unknown phones with generic `401`. Rejects deactivated partners with `403`.
- **Body:** `{ "phone": "+919820144521" }`

### `POST /api/v1/auth/partner/otp/verify`
Verifies the 6-digit OTP and issues `accessToken` + `refreshToken` (`clientType: "partner"`).
- **Body:** `{ "phone": "+919820144521", "code": "123456" }`

---

## 4. Admin & Staff Authentication (Web Admin Only)

### `POST /api/v1/auth/admin/login`
Authenticates staff roles via email or phone + password. Rejects customers and delivery partners with generic `401 "Invalid admin credentials"`. Issues `refreshToken` (`clientType: "admin"`).
- **Body:** `{ "identifier": "owner@bharatecommerce.in", "password": "<staff_password>" }`

---

## 5. Session Endpoints
- `POST /api/v1/auth/refresh` — Rotates refresh token; rejects cross-`clientType` usage (`403`) and deactivated accounts (`403`).
- `POST /api/v1/auth/logout` — Revokes the current refresh token.
- `POST /api/v1/auth/logout-all` — Revokes all active sessions for the authenticated user.
- `GET /api/v1/auth/me` — Returns current user profile, `role`, and `permissions`.

---

## 6. Removed Endpoints
- Customer password login (`POST /api/v1/auth/login`), password reset/change (`/password/forgot`, `/password/reset`, `/password/change`), and partner PIN login (`POST /api/v1/auth/partner/login`) have been permanently removed.
