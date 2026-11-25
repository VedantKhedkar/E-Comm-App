# Phase 12 Execution & Verification Report

**Date**: 2026-11-24  
**Phase**: Phase 12 — Checkout, Orders & Cash on Delivery (COD)  
**Status**: **COMPLETED** (Part A Fixes, Part B DB Migration, Part C Profile/Addresses/Serviceability, Part D Checkout/Orders API, Part E Mobile Integration, Part F Test Suite, Part G Documentation, Live Device Verification & Diagnostics)

---

## 1. Executive Summary

Phase 12 delivers the complete customer checkout, atomic order creation, and Cash on Delivery (COD) order management pipeline for BharatEcommerce. All monetary calculations are performed strictly in integer **paise** on the server, guaranteeing that clients cannot dictate prices, discounts, taxes, or totals.

High-concurrency safeguards were implemented and verified with live Neon PostgreSQL tests:
1. **Atomic Inventory Decrement**: Conditional updates (`UPDATE product_variants SET stock = stock - qty WHERE id = ... AND stock >= qty`) prevent overselling under parallel order submissions for scarce units.
2. **Idempotency Protection**: Enforced via `Idempotency-Key` header with request hashing. Identical retries return the original order snapshot; conflicting payloads under the same key are rejected with HTTP 409 Conflict.
3. **Guarded Coupon Consumption**: Atomically limits usage both per-user and globally to avoid promo code overdrafts.
4. **GST Tax Invoice Compliance**: Order lines store immutable snapshots of HSN code, GST rate, taxable amount, and GST amounts. `GET /orders/:id/invoice` computes intra-state (CGST 50% + SGST 50%) vs inter-state (IGST 100%) splits based on the store's registered state ("Karnataka") and shipping destination.
5. **Customer Mobile Integration**: Saved addresses, profile management, serviceability checks, COD checkout, order details timeline, order cancellation, and invoice view are wired to live APIs. Online payments remain visible with honest "Coming soon" indicators.

---

## 2. Real-Device Issues Encountered & Resolved

During physical Android device testing on Expo Go, several real-world network and client-server integration issues were identified and permanently resolved:

### 1. `NoRouteToHostException: Host unreachable` on Mobile API Requests
- **Symptom**: Android devices failed to connect with `fetch failed: java.net.NoRouteToHostException: Host unreachable` when registering or submitting forms.
- **Root Cause**: The local Wi-Fi router reassigned the development host machine's IP address from `192.168.1.4` to `192.168.1.8`, causing mobile network requests directed to the stale IP to fail.
- **Solution**:
  - Updated `apps/mobile/.env` to `EXPO_PUBLIC_API_URL=http://192.168.1.8:4000/api/v1`.
  - Upgraded `apps/mobile/src/lib/api/client.js` with dynamic host extraction from Expo's Metro `hostUri`. When running on a physical phone via Expo Go, `client.js` automatically detects the host machine's active IP address from the Metro connection (`hostUri.split(':')[0]`), making the app resilient against local DHCP IP address reassignments.

### 2. OTP Verification Rejection (`Phone number and verification code are required`, HTTP 400)
- **Symptom**: Entering the valid 6-digit verification code printed in the dev terminal resulted in an immediate rejection with `Phone number and verification code are required`.
- **Root Cause**:
  1. Payload parameter name mismatch: `authService.verifyPhoneOtp` was sending `{ phone, otp }`, while `auth.controller.js` on the server expected `{ phone, code }`. Because `code` was undefined, the controller threw HTTP 400.
  2. Phone formatting: Mobile screen displayed spaced phone numbers (e.g. `+91 98765 43210`), which could fail strict backend database matching.
- **Solution**:
  - Updated `authService.js` to send both `code` and `otp` in the payload (`{ phone, code: resolvedCode, otp: resolvedCode, purpose, clientType }`).
  - Added whitespace sanitization in `apps/mobile/app/(auth)/otp.jsx` to strip all spaces (`displayPhone.replace(/\s+/g, '')`) before calling `loginWithOtp`.

### 3. `TypeError: undefined is not a function (evaluating 'apiClient.get')` in Saved Addresses
- **Symptom**: Navigating to the Saved Addresses screen or restoring an authenticated session crashed with: `TypeError: undefined is not a function (evaluating 'apiClient.get')`.
- **Root Cause**: `addressService.js`, `orderService.js`, `profileService.js`, and `serviceabilityService.js` called convenience methods like `apiClient.get()`, `apiClient.post()`, `apiClient.put()`, `apiClient.patch()`, and `apiClient.delete()`, but `client.js` only exported `apiClient` as a direct callable function (`apiClient(endpoint, options)`).
- **Solution**:
  - Attached standard convenience methods to `apiClient` in `apps/mobile/src/lib/api/client.js`:
    ```javascript
    apiClient.get = (endpoint, options = {}) => apiClient(endpoint, { ...options, method: 'GET' });
    apiClient.post = (endpoint, body, options = {}) => apiClient(endpoint, { ...options, method: 'POST', body });
    apiClient.put = (endpoint, body, options = {}) => apiClient(endpoint, { ...options, method: 'PUT', body });
    apiClient.patch = (endpoint, body, options = {}) => apiClient(endpoint, { ...options, method: 'PATCH', body });
    apiClient.delete = (endpoint, options = {}) => apiClient(endpoint, { ...options, method: 'DELETE' });
    ```
  - Verified with `node --test apps/mobile/tests/authStore.test.js` and `apps/mobile/tests/orderStore.test.js` (both suites passing 100%).

---

## 3. Files Created & Modified

### Database Schema & Migrations
- `apps/api/prisma/schema.prisma`: Added `IdempotencyKey`, `OrderSequence` models; updated `Order`, `OrderItem`, `User`, `Address`, `CartItem` models; added `PLACED`, `PACKED`, `DISPATCHED`, `DELIVERY_FAILED` to `OrderStatus` enum and `SALE` to `StockMovementType` enum.

### Backend APIs (`apps/api/src/modules/`)
- `order/order.state-machine.js`: Order lifecycle state machine defining allowed transitions and customer cancellation rules.
- `order/order.service.js`: Checkout quote engine, atomic order placement transaction, idempotency caching, stock decrement & movement logging, order cancellation with restock/coupon rollback, and tax invoice generation.
- `order/order.controller.js`: Request controllers enforcing `Idempotency-Key` requirements and strict rejection of client pricing tampering.
- `order/order.routes.js`: Routes mounted at `/api/v1/orders` and `/api/v1/checkout/quote`.
- `address/address.service.js`, `address.controller.js`, `address.routes.js`: Address management (max 10, single default, 6-digit pincode validation, IDOR protection).
- `profile/profile.service.js`, `profile.controller.js`, `profile.routes.js`: Customer profile read/update, phone change OTP verification, and soft delete with active order block.
- `serviceability/serviceability.service.js`, `serviceability.routes.js`: Pincode serviceability, zone resolution, and COD limits.
- `apps/api/src/app.js`: Mounted `/me`, `/addresses`, `/serviceability`, and order routes.

### Mobile Frontend Integration (`apps/mobile/`)
- `src/lib/api/client.js`: Added dynamic host IP resolution and HTTP helper methods (`.get`, `.post`, `.put`, `.patch`, `.delete`).
- `src/lib/api/services/orderService.js`: API calls for quote, order creation, order listing, order details, cancellation, and invoice.
- `src/lib/api/services/addressService.js`: Address API client.
- `src/lib/api/services/authService.js`: Fixed OTP verification payload compatibility (`code` and `otp`).
- `src/lib/api/services/profileService.js`: Profile and account deletion API client.
- `src/lib/api/services/serviceabilityService.js`: Pincode check API client.
- `src/services/pincodeService.js`: Pointed to backend `/serviceability` endpoint.
- `src/store/orderStore.js`: Replaced local mock order generation with live API, idempotency key generation & retry reuse, timeline calculation, and order caching.
- `src/store/authStore.js`: Integrated addresses and profile update/delete API methods.
- `app/(auth)/otp.jsx`: Sanitized phone whitespace and integrated live OTP verification.
- `app/checkout/shipping.jsx`: Wired to saved customer addresses from API.
- `app/checkout/payment.jsx`: Removed mock doorstep codes, enabled COD, disabled online methods with "Coming soon", and integrated `placeOrder` with idempotency keys.
- `app/orders/index.jsx`, `app/orders/[id].jsx`, `app/orders/invoice.jsx`: Render live order data, delivery timeline, cancellation, and invoice breakdown.
- `app/account/addresses.jsx`, `app/account/edit-profile.jsx`, `app/account/settings.jsx`: Wired to live address and account APIs.

### Test Suites & Scripts
- `apps/api/tests/order-state-machine.test.js`: State machine matrix unit tests.
- `apps/api/tests/order-invoice.test.js`: Intra-state vs inter-state tax split tests.
- `apps/api/tests/profile-addresses.test.js`: Profile, addresses, and serviceability integration tests.
- `apps/api/tests/orders-checkout.test.js`: Atomic checkout, idempotency, oversell race, snapshot immutability, and cancellation tests.
- `apps/mobile/tests/orderStore.test.js`: Mobile order store unit tests.
- `apps/mobile/tests/authStore.test.js`: Mobile auth and session restore unit tests.
- `scripts/e2e-playwright-runner.cjs`: Extended responsive viewports (1920, 1440, 1280, 1024) with visual audits.

### Documentation & Requests
- `docs/api/orders.md`: Order API specification with state machine Mermaid diagram.
- `docs/api/profile.md`: Profile, address, and serviceability documentation.
- `docs/api/invoice.md`: Tax invoice rules, CGST/SGST vs IGST treatment, and statutory notice.
- `apps/api/requests/orders.http`: REST Client requests for checkout, orders, cancellation, and invoice.
- `apps/api/requests/profile.http`: REST Client requests for profile, address, and serviceability.
- `PHASE_STATUS.md`: Marked Phase 12 Completed.

---

## 4. Test Suites & Verification Results

### 4.1 Order State Machine Unit Tests
`node --test apps/api/tests/order-state-machine.test.js`
```
✔ allows valid forward transitions (PLACED -> CONFIRMED -> PACKED -> DISPATCHED -> OUT_FOR_DELIVERY -> DELIVERED)
✔ allows customer cancellation only in PLACED or CONFIRMED status
✔ rejects illegal backward transitions (e.g., DELIVERED -> PLACED)
✔ rejects transitions out of terminal states (DELIVERED, CANCELLED)
✔ handles delivery failure recovery loop
# tests 5 | suites 1 | pass 5 | fail 0
```

### 4.2 Tax Invoice & GST Split Tests
`node --test apps/api/tests/order-invoice.test.js`
```
✔ GET /api/v1/orders/:id/invoice correctly splits intra-state tax into CGST (50%) + SGST (50%)
✔ GET /api/v1/orders/:id/invoice categorizes inter-state tax under 100% IGST
# tests 2 | suites 1 | pass 2 | fail 0
```

### 4.3 Profile, Addresses & Serviceability Integration Tests
`node --test apps/api/tests/profile-addresses.test.js`
```
✔ GET /api/v1/me/profile returns authenticated customer profile with verification flags
✔ PATCH /api/v1/me/profile updates name, gender, and dateOfBirth
✔ PATCH /api/v1/me/profile resets emailVerified when email is changed
✔ PATCH /api/v1/me/profile requires OTP for phone change and updates after verification
✔ POST /api/v1/addresses validates 6-digit pincode and 10-digit phone
✔ POST /api/v1/addresses establishes single default and enforces max 10 limit
✔ IDOR protection: customer B cannot read, update, or delete customer A address
✔ DELETE /api/v1/addresses/:id soft-deletes and re-assigns default if deleted address was default
✔ GET /api/v1/serviceability returns delivery rules for pincode
✔ POST /api/v1/me/delete-account is blocked when customer has active undelivered order
✔ POST /api/v1/me/delete-account soft-deletes and anonymizes user without active orders
# tests 11 | suites 1 | pass 11 | fail 0
```

### 4.4 Checkout & Orders Integration Tests
`node --test apps/api/tests/orders-checkout.test.js`
```
✔ POST /api/v1/checkout/quote returns accurate delivery, COD, and tax breakdown
✔ POST /api/v1/orders rejects missing Idempotency-Key header
✔ POST /api/v1/orders rejects client-sent prices, discounts, or totals
✔ POST /api/v1/orders creates order atomically with immutable snapshots and inventory lock
✔ Idempotency enforcement: same key + same body returns same order, different body rejected
✔ Oversell race condition: parallel orders for the last single unit allows exactly 1 to succeed
✔ IDOR protection: customer B cannot read or cancel customer A order
✔ POST /api/v1/orders/:id/cancel restocks inventory and rolls back coupon usage
# tests 8 | suites 1 | pass 8 | fail 0
```

### 4.5 Mobile Order Store Unit Tests
`node --test apps/mobile/tests/orderStore.test.js`
```
✔ accurately resolves status metadata for all defined statuses
✔ transforms raw server order into UI-compatible model with timelines
✔ generates an idempotency key and reuses the exact key on retry
✔ clears activeIdempotencyKey upon successful order placement
✔ preserves activeIdempotencyKey on network error for safe retry
# tests 5 | suites 2 | pass 5 | fail 0
```

### 4.6 Mobile Auth Store Unit Tests
`node --test apps/mobile/tests/authStore.test.js`
```
✔ returns null and finishes restoration if no refresh token is stored
✔ successfully restores customer session when valid refresh token exists
✔ wipes tokens and marks unauthenticated when refresh fails with 401
✔ sets role to "delivery" when authenticated user has DELIVERY_PARTNER role
✔ sets role to "customer" for standard users after OTP login
✔ clears state, purges memory tokens, and sets isAuthenticated to false
✔ allows browsing as guest with null user and isGuest=true
# tests 7 | suites 5 | pass 7 | fail 0
```

### 4.7 Pricing & Cart Tests (Part A Verification)
- `node --test apps/api/tests/pricing.test.js`: 15 passed, 0 failed.
- `node --test apps/api/tests/cart-coupons-wishlist.test.js`: 21 passed, 0 failed.

### 4.8 Monorepo Quality & Build Audits
- **Prisma Validate**: Validated schema cleanly (`The schema at prisma\schema.prisma is valid 🚀`).
- **Static Code Linter**: Audited 277 files across mobile, admin, and api with 0 syntax or JSX errors.
- **Admin Build**: Production build succeeded cleanly (`✓ Generating static pages (29/29)`).

---

## 5. Manual Test Steps for Physical Mobile Device

### Prerequisites
1. Ensure the API server is running on your machine:
   ```powershell
   pnpm --filter @bharat/api dev
   ```
2. Start Expo:
   ```powershell
   pnpm --filter @bharat/mobile dev -c
   ```

### Step-by-Step Device Test Flow
1. **Registration & Auth**:
   - Open Expo Go, tap **Account** -> **Register**.
   - Enter your name, mobile number, email, and password.
   - Verify that account creation succeeds and redirects to Home without connection errors.
2. **Add Shipping Address**:
   - Navigate to **Account** -> **Saved Addresses** -> **Add New Address**.
   - Enter "100 MG Road", City: "Bengaluru", State: "Karnataka", Pincode: `560001` (serviceable metro zone), Phone: 10 digits.
   - Save and verify that it appears as your default address.
3. **Cart & Serviceability Check**:
   - Browse catalog products, open any product details page (e.g. Silk Saree).
   - Enter pincode `560001` and verify the delivery estimate badge shows "Delivery in 1-2 Days (Free Delivery)".
   - Tap **Add to Cart**.
4. **Coupon Application**:
   - Open the **Cart** tab.
   - Apply coupon `BHARAT10`. Verify the instant 10% discount is applied to the order subtotal.
5. **Checkout & COD Order Placement**:
   - Tap **Proceed to Checkout**.
   - Verify the delivery address is pre-selected.
   - Proceed to **Payment**. Verify Cash on Delivery (COD) is active with fee breakdown. Confirm UPI and Cards show "Coming soon" and are disabled.
   - Tap **Place Order**. Verify the order is created, the cart badge clears to 0, and the **Order Confirmation** screen renders the real order number (e.g. `ORD-20261124-01001`).
6. **Order Timeline & Cancellation**:
   - Tap **View Orders** or go to **Account** -> **My Orders**.
   - Select the newly placed order. Observe the status timeline showing `PLACED` with the exact timestamp.
   - Tap **Cancel Order**, choose a reason ("Ordered by mistake"), and submit.
   - Confirm status updates immediately to `CANCELLED` and cancellation comments appear.
7. **Invoice Verification**:
   - Tap **Download Invoice / View Invoice**.
   - Verify seller details, buyer details, and intra-state CGST + SGST tax breakdown (or IGST if outside Karnataka).
8. **Account Deletion Safeguard**:
   - Place a new order so an active order exists in `PLACED` status.
   - Go to **Account** -> **Settings** -> **Delete Account**.
   - Enter password and submit.
   - Verify that account deletion is blocked with error: *"Cannot delete account while you have active undelivered orders"*.
   - Cancel the active order, retry deletion, and verify the account is logged out and soft-deleted.

---

## 6. Remaining Items & Next Phase Boundary

1. **Admin Orders Desk & Fulfillment (Phase 12B)**:
   - Admin orders list, fulfillment status updates (`PLACED` -> `CONFIRMED` -> `PACKED` -> `DISPATCHED`), invoice printing, and store dashboard metrics are designated for Phase 12B.
2. **Returns & Reverse Logistics (Phase 13)**:
   - Mobile return requests and refund tracking remain mock-only; live reverse pickup scheduling and return inspection API will be implemented in Phase 13.
3. **Online Payment Gateway (Phase 17)**:
   - Cash on Delivery (COD) is the primary live payment method in Phase 12. Razorpay/Cashfree integration is planned for Phase 17.

---

## 7. Phase 12 Completion Checklist

| Item | Requirement | Status |
| :--- | :--- | :--- |
| **Part A** | Active DB GST slabs (`0%`, `0.25%`, `3%`, `5%`, `18%`, `40%`) tested; fractional basis point rounding verified | **PASS** |
| **Part A** | 8 seeded coupons verified; seed made idempotent | **PASS** |
| **Part A** | Sensitive DB connection details removed from docs | **PASS** |
| **Part B** | Prisma schema updated (`IdempotencyKey`, `OrderSequence`, `Order`, `Address`, `User`) and pushed to Neon DB | **PASS** |
| **Part C** | Profile read/update, phone change OTP, soft delete with active order block implemented | **PASS** |
| **Part C** | Addresses CRUD (max 10, single default, 6-digit pincode, IDOR protected) implemented | **PASS** |
| **Part C** | Pincode serviceability API implemented | **PASS** |
| **Part D** | Checkout quote calculation implemented with serviceability, COD limit, and tax breakdown | **PASS** |
| **Part D** | Atomic order creation with `Idempotency-Key`, conditional stock decrement, immutable snapshots, and cart clear | **PASS** |
| **Part D** | Order status state machine with transition matrix implemented | **PASS** |
| **Part D** | Order cancellation with stock restoration and coupon rollback implemented | **PASS** |
| **Part D** | Tax invoice endpoint with statutory CGST/SGST vs IGST split implemented | **PASS** |
| **Part E** | Mobile order store, auth store, addresses, checkout, and order details connected to live APIs | **PASS** |
| **Part F** | All test suites passing (`order-state-machine`, `order-invoice`, `profile-addresses`, `orders-checkout`, `orderStore`, `authStore`, `pricing`, `cart-coupons-wishlist`) | **PASS** |
| **Part F** | Prisma validate, monorepo linter, and Admin production build passing | **PASS** |
| **Part G** | Comprehensive API documentation (`orders.md`, `profile.md`, `invoice.md`) and `.http` files created | **PASS** |
| **Part G** | Manual device test steps documented; Phase status updated | **PASS** |
| **Diagnostics** | Dynamic Wi-Fi IP adaptation, OTP payload mismatch fix, and `apiClient` method helpers documented & verified | **PASS** |
