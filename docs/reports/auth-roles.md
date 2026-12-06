# Role-Based OTP Auth & Fake Login Removal Report

**Status:** COMPLETED | **Date:** 2026-11-25

## 1. Auth Model & Cleanup Summary
- **Schema & Migration (`20261125130000_role_based_otp_auth`):** Dropped `pinHash`/`failedPinAttempts` from `delivery_partners`; added `clientType` (`customer` | `partner` | `admin`) to `refresh_tokens`.
- **Backend (`apps/api/src/modules/auth`, `delivery`, `profile`):** Enforced single-role login endpoints (`/phone-otp/*`, `/partner/otp/*`, `/admin/login`) with identical generic cross-role rejections, cross-client refresh isolation, and OTP-only account deletion. Removed customer password endpoints, partner PIN login, and universal fallback OTPs.
- **Mobile & Admin (`apps/mobile`, `apps/admin`):** Removed customer password/strength/forgot-password UI, partner PIN/hub/biometric/autofill UI, and prefilled admin credentials. Added role-mismatch guards in `(tabs)/_layout.jsx` and `(delivery)/_layout.jsx` that log out and alert on mismatch.
- **Seeds & Docs:** Removed customer/partner passwords/PINs from `seed.js`/`seed-demo.js`, removed default literal from `config/index.js` & `.env.example`, scrubbed docs, updated `docs/database/seed-accounts.md`, `docs/api/auth.md`, and `scripts/service-smoke-tests.js`.

## 2. Verification & Test Results
- `apps/api/tests/auth-roles.test.js`: **5/5 PASSED** (role matrix, cross-role registration block, blocked/deactivated rejection, route token isolation, OTP expiry/5-attempts/cooldown/no-reuse/no-fixed).
- Auth & Core Suites: `auth-gaps.test.js` (**12/12 PASSED**), `auth-integration.test.js` (**14/14 PASSED**), `auth-unit.test.js` (**12/12 PASSED**), `delivery-flow.test.js` (**5/5 PASSED**), `profile-addresses.test.js` (**11/11 PASSED**).
- `node scripts/check-hardcoded-data.js`: **0 violations (PASSED)**.
- `pnpm --filter @bharat/mobile lint`: **301/301 files PASSED** (0 errors).
- `pnpm admin:build`: **29/29 routes compiled cleanly (PASSED)**.
- `npx expo export --platform android`: **5.3MB Hermes bundle exported cleanly (PASSED)**.
- `pnpm verify` notes: `cart-coupons-wishlist.test.js:585` hit `429 Too Many Requests` when all suites ran sequentially in one process; `schema-sanity.test.js:106` flagged pre-existing order `ORD-20261102-4MHGRB` (`totalPaise` includes GST).
