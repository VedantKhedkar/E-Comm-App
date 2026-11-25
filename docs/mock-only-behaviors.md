# BharatEcommerce — Mock-Only Behaviors & Backend Replacement Roadmap

This document enumerates all client-side mock logic, simulated state changes, and non-enforcing mock architectures currently operating in the frontend. Each item must be replaced by authoritative backend services, transactional database operations, and secure server-to-server APIs prior to production release.

---

## 1. Client-Side Pricing, Discount, GST & Delivery Math
> **Status:** **REPLACED BY AUTHORITATIVE SERVER ENGINE IN PHASE 11**. Pure pricing engine in `apps/api/src/modules/pricing/pricing.service.js` is the single source of truth for all cart totals, GST slab splits, coupon deductions, delivery fees, and line totals in integer paise. Mobile `cartStore.js` and `wishlistStore.js` now sync from the API with optimistic updates and server rollback. Order placement and payment verification transition to server authority in Phase 12.

### Current Frontend Behavior (Phase 11 Update)
- Cart totals, coupon eligibility, slab-based GST allocations, and delivery fees are computed entirely by the backend pricing engine (`calculatePricing`).
- Mobile cart displays server breakdown in rupees converted from paise; no client math is trusted.
- Checkout order creation and final payment capture remain to be connected in Phase 12.

### Affected Files
- `apps/mobile/src/store/cartStore.js`: Client-side cart item addition, quantity multiplication, coupon discount subtraction, and free shipping threshold checks.
- `apps/mobile/src/utils/pricing.js`: Price formatting, percentage discount math, and savings badges.
- `apps/mobile/src/constants/gst.js` & `apps/admin/src/lib/gst.js`: Backward GST tax split calculation (`taxableValue = mrp / (1 + rate)`).
- `apps/admin/src/data/taxShipping.js`: Hardcoded delivery zones, COD fees, and free delivery thresholds.

### Backend Replacement Architecture
- **Cart & Checkout Validation API (`POST /api/v1/cart/quote` & `POST /api/v1/orders/checkout`)**:
  - The server recalculates product prices directly from the PostgreSQL catalog database.
  - The server validates coupon codes against usage limits, user eligibility (e.g., first-time user for `WELCOME50`), minimum cart values, and expiry timestamps.
  - Delivery fees are computed based on destination PIN code serviceable zones and total volumetric weight.
  - Final gross invoice, CGST/SGST/IGST tax splits, and net payable amounts are signed and returned with an immutable order session token.

---

## 2. Client-Side Authentication, Session Tokens & Role Gating
> **Backend Status:** **IMPLEMENTED ON SERVER (Phase 09)**. Full JWT authentication, bcrypt (cost 12), token family rotation, dual token/cookie delivery, and session management are live in `apps/api/src/modules/auth/`. Frontend wiring to mobile and admin clients is scheduled for Phase 10.

### Current Frontend Behavior
- **Mobile Customer Auth**: Login and registration simulate success immediately upon entering any valid 10-digit mobile number and mock OTP. User state is kept in Zustand memory and persisted to device storage.
- **Admin Portal Auth**: Login checks hardcoded credentials in `apps/admin/src/store/adminContext.jsx` (`rajesh.admin@bharatecommerce.in` / `Admin@Bharat2024`). Successful login sets an `isAuthenticated: true` flag in browser `localStorage`.
- No HTTP-only cookies, JWT verification, token refresh loops, or cryptographic session invalidation exists.

### Affected Files
- `apps/mobile/src/store/authStore.js`
- `apps/mobile/app/(auth)/login.jsx`
- `apps/mobile/app/(auth)/otp.jsx`
- `apps/admin/src/store/adminContext.jsx`
- `apps/admin/src/app/login/page.jsx`
- `apps/admin/src/app/(admin)/layout.jsx`

### Backend Replacement Architecture (Implemented in Phase 09)
- **OAuth2 / OIDC / JWT Authentication Service**:
  - Secure HTTP-only `SameSite=Lax` cookie transmission for admin web sessions (`bharat_admin_refresh`).
  - Bearer Access Token (15m TTL) + SHA-256 hashed Refresh Token (30d TTL) stored in secure database family tree.
  - Revocation detection invalidating entire token families upon reuse attempts.
  - Invalidation of all sessions upon password reset or change (`passwordChangedAt`).

---

## 3. Non-Enforcing RBAC (Role-Based Access Control)
> **Backend Status:** **IMPLEMENTED ON SERVER (Phase 09)**. Authoritative server-side RBAC middleware (`authenticate`, `requireRole`, `requirePermission`) is live in `apps/api/src/modules/auth/auth.middleware.js` and verified with automated test suites.

### Current Frontend Behavior
- The Admin app includes a complete Staff & Roles module (`/staff`) with role permission toggles (Store Owner, Store Manager, Catalog Manager, Support Lead, Accounts Exec).
- While the UI toggles permissions and updates local staff profiles, **none of the pages or actions enforce permission gates**. Any logged-in staff member can edit products, issue refunds, delete categories, or alter tax rules.

### Affected Files
- `apps/admin/src/data/staff.js`: Initial dataset of staff accounts and assigned roles.
- `apps/admin/src/app/(admin)/staff/page.jsx`: UI role modal and permission matrix editor.
- `apps/admin/src/store/adminContext.jsx`: Store context holding active user identity.
- `apps/admin/src/app/(admin)/*`: Unrestricted access across all 29 admin routes.

### Backend Replacement Architecture (Implemented in Phase 09)
- **Enforced Server-Side RBAC Middleware**:
  - Fine-grained permission scopes (75 permissions seeded in PostgreSQL database).
  - Store Owner granted universal permission (`*`); all other staff checked against assigned role permissions.
  - Server endpoints reject unauthorized operations with `403 Forbidden` (`FORBIDDEN_RESOURCE`) and record security violations in `audit_logs`.

---

## 4. Universal Fallback OTPs & Unverified SMS
> **Backend Status:** **IMPLEMENTED ON SERVER (Phase 09)**. Secure CSPRNG 6-digit OTP generation, SHA-256 storage, constant-time verification, 60s cooldown, max 3 attempts, 5m expiry, and console SMS/Email development providers are live in `apps/api/src/modules/auth/`.

### Current Frontend Behavior
- The mobile app accepts `123456` as the customer OTP.
- The delivery dashboard accepts `4829` as the customer delivery handover OTP.
- The reverse logistics module accepts `7192` as the return pickup verification OTP.
- No real SMS is transmitted; timer countdowns run locally via `setInterval`.

### Affected Files
- `apps/mobile/app/(auth)/otp.jsx`
- `apps/mobile/app/(delivery)/detail.jsx`
- `apps/admin/src/app/(admin)/returns/page.jsx`
- `apps/admin/src/data/returns.js`
- `apps/admin/src/data/orders.js`

### Backend Replacement Architecture
- **OTP Generation & Verification Microservice**:
  - Secure CSPRNG 6-digit OTP generation with Redis key `otp:{phone}` (TTL 180 seconds, max 3 attempts).
  - Integration with Indian DLT-registered SMS provider (e.g., Karix, Twilio, Gupshup, Exotel).
  - Webhook delivery confirmation and IP/device rate-limiting to prevent SMS toll fraud.

---

## 5. LocalStorage & In-Memory State Persistence
### Current Frontend Behavior
- All admin mutations (creating products, rescheduling banners, assigning couriers, moderating reviews, editing content pages, updating store settings) write exclusively to React state (`useState`) and browser `localStorage`.
- Changes are ephemeral per device and browser session. If a user opens the admin portal in an incognito window or on a second laptop, all mutations disappear and revert to static mock data.

### Affected Files
- `apps/admin/src/store/adminContext.jsx` (Zustand/React context stores)
- `apps/admin/src/data/*.js` (Static dataset initializers)
- `apps/mobile/src/store/cartStore.js`
- `apps/mobile/src/store/wishlistStore.js`

### Backend Replacement Architecture
- **PostgreSQL Database with Prisma ORM**:
  - Full relational database persistence with foreign key constraints, atomic transactions, and ACID guarantees.
  - Mutation endpoints (`POST`, `PUT`, `PATCH`, `DELETE`) return updated records or HTTP 204.
  - Server-Sent Events (SSE) or WebSockets for live multi-user dashboard synchronization.

---

## 6. URL String-Based Media Fields vs. S3/CDN Multipart Uploads
> **Backend Status:** **IMPLEMENTED ON SERVER (Phase 10)**. Swappable `StorageProvider` with `LocalStorageProvider` for development, magic byte verification (JPEG, PNG, WebP), SVG rejection, 5MB limit, and Sharp thumbnail/medium WebP generation are live at `POST /api/v1/admin/uploads/image`. Frontend component integration scheduled for Phase 10C.

### Current Frontend Behavior
- The Product Form (`/products/new`), Banner Form (`/banners/new`), and Review Moderation screens accept direct text URLs (e.g., pasting an Unsplash URL).
- Image uploads do not parse binary streams, do not compress, and do not validate file MIME types or size limits.

### Affected Files
- `apps/admin/src/components/forms/ProductForm.jsx`
- `apps/admin/src/app/(admin)/banners/new/page.jsx`
- `apps/mobile/app/reviews/create.jsx`

### Backend Replacement Architecture
- **Presigned Upload Pipeline (`POST /api/v1/media/presign`)**:
  - Frontend requests a presigned PUT URL for AWS S3 / Cloudflare R2 with content type and SHA-256 checksum.
  - Client uploads binary stream directly to object storage (bypassing backend web servers).
  - Background Lambda / worker generates WebP/AVIF responsive thumbnails (320w, 640w, 1280w) and CDN cache-purges.

---

## 7. Simulated Payments & Payment Gateway Callbacks
### Current Frontend Behavior
- In the mobile checkout flow, clicking "Pay Now" shows a 1.5-second spinner and immediately routes to `/checkout/success` with a fabricated `orderId` and `PAY-XXXXX` transaction ID.
- UPI deep-linking (Google Pay, PhonePe, Paytm, Cred) launches fake intents without cryptographic payment signature verification.

### Affected Files
- `apps/mobile/app/checkout/payment.jsx`
- `apps/admin/src/data/payments.js`
- `apps/admin/src/app/(admin)/payments/page.jsx`

### Backend Replacement Architecture
- **Payment Gateway Integration (Razorpay / Cashfree / PhonePe)**:
  - `POST /api/v1/payments/create-order` creates an upstream gateway order and returns `gateway_order_id`.
  - Frontend opens Razorpay Standard SDK / native UPI intent.
  - Client returns `razorpay_payment_id` and `razorpay_signature`.
  - Server verifies HMAC SHA-256 signature using the merchant webhook secret before transitioning order status to `PAID`.

---

## 8. Simulated Courier Dispatch, Tracking & Reverse Logistics
### Current Frontend Behavior
- Selecting a courier in `/orders` or `/returns` updates an in-memory string field (e.g. `Bluedart Express`, `AWB-BLU-99214`).
- Tracking timeline updates and GPS coordinates are hardcoded static sequences.

### Affected Files
- `apps/admin/src/app/(admin)/orders/page.jsx`
- `apps/admin/src/app/(admin)/returns/page.jsx`
- `apps/mobile/app/orders/detail.jsx`
- `apps/mobile/app/(delivery)/detail.jsx`

### Backend Replacement Architecture
- **3PL Logistics Aggregator API (Shiprocket / Delhivery API)**:
  - `POST /api/v1/shipments/create`: Generates real shipping labels, barcode manifests, and carrier AWB numbers.
  - Carrier webhook receiver (`POST /api/v1/webhooks/carrier`) receives live tracking scan events (`IN_TRANSIT`, `OUT_FOR_DELIVERY`, `DELIVERED`, `RTO`) and broadcasts real-time push updates.

---

## 9. Simulated Notifications & Alerts
### Current Frontend Behavior
- The Notification Alert Composer (`/notifications`) simulates sending broadcast campaigns to "14,820 customers" with mock delivery statistics.
- No APNs (Apple Push Notification service), FCM (Firebase Cloud Messaging), or SMS messages are actually queued or dispatched.

### Affected Files
- `apps/admin/src/app/(admin)/notifications/page.jsx`
- `apps/admin/src/data/notifications.js`
- `apps/mobile/app/account/notifications.jsx`

### Backend Replacement Architecture
- **Background Job Queue (BullMQ / Redis / Celery)**:
  - Batching worker queries targeted audience segments from PostgreSQL.
  - Batched dispatch via Firebase Cloud Messaging (FCM v1 HTTP API) and transactional SMS.
  - Delivery receipt callbacks update open rates, click rates, and failed tokens.
