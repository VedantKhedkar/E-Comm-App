# BharatEcommerce - Phase Status Tracker

| Phase | Description | Status | Completion Date |
| :--- | :--- | :--- | :--- |
| **Phase 01** | Mobile Architecture, Design System, Navigation Skeleton, Mock Data Foundation | **COMPLETED** | 2026-11-14 |
| **Phase 02** | Customer App Core Screens & Flows (Entry, Discovery, PLP, Search, Auth) | **COMPLETED** | 2026-11-14 |
| **Phase 03** | Customer App Checkout, Orders & Account | **COMPLETED** | 2026-11-16 |
| **Phase 04** | Customer Mobile App Completion (Reviews, Returns, Invoicing, Policies, Settings, 42-Screen Coverage) | **COMPLETED** | 2026-11-16 |
| **Phase 05** | Delivery Partner UI (All 11 Stitch Screens, Role RBAC, Route Manifests, Navigation, OTP & COD Math) | **COMPLETED** | 2026-11-16 |
| **Phase 06** | Admin Dashboard UI (Web) (All 18 Stitch Screens, Real-time Operations, Fulfillment Desk, Fleet, Banners & CMS, Reports) | **COMPLETED** | 2026-11-16 |
| **Phase 06B** | Remaining Admin Modules (Returns & Reverse Logistics, Content CMS, Tax & Shipping, Store Settings, Staff RBAC, Audit Logs, Help) | **COMPLETED** | 2026-11-16 |
| **Phase 07** | Frontend Review, Statutory GST Reforms Update, Health Audit & Documentation | **COMPLETED** | 2026-11-16 |
| **Phase 08** | Backend Foundation | **COMPLETED** | 2026-11-17 |
| **Phase 09** | Authentication and Permissions | **COMPLETED** | 2026-11-17 |
| **Phase 10** | Catalogue and Homepage CMS APIs + Admin/Mobile Auth Connection | **COMPLETED** | 2026-11-17 |
| **Phase 10B** | Connect Admin App to Real API (Catalog, Banners, Homepage CMS, Auth, RBAC) | **COMPLETED** | 2026-11-18 |
| **Phase 10C** | Close Admin Gaps, Mobile API Integration (Customer & Fleet Auth, Catalog, PDP, Search) | **COMPLETED** | 2026-11-18 |
| **Phase 10D** | Admin UI Simplification (Admin Design System v2, 6 Converted Screens, Responsive Audit) | **COMPLETED** | 2026-11-20 |
| **Phase 11** | Cart, Wishlist, Coupons | **COMPLETED** | 2026-11-21 |
| **Phase 12** | Checkout, Orders, COD | **COMPLETED** | 2026-11-24 |
| **Phase 12B** | Speed Foundation, Seeding & Admin Screen Integration | **COMPLETED** | 2026-11-24 |
| **Phase 13** | Everything Operational | **COMPLETED** | 2026-11-24 |
| **Phase 14** | Delivery and Final Cleanup | **COMPLETED** | 2026-11-25 |
| **Later, only when asked** | Security hardening, SMS and payment providers, deployment | **DEFERRED** | - |

---

## Phase 01 Checklist (100% Passed)
- [x] Step 1: Study Design Theme from Stitch UI
- [x] Step 2: Monorepo Project Setup (pnpm workspace)
- [x] Step 3: Design System Components & Theme Tokens (20 components + hidden verification screen)
- [x] Step 4: Navigation Skeleton (Expo Router with auth, 5-tab bar, honest placeholders)
- [x] Step 5: Realistic Indian Mock Data Foundation & Async Promise Services
- [x] Step 6: Verification & Test Execution (Metro bundled 2,657 modules, dev server launched on port 8081)
- [x] Step 7: Phase 01 Report & Documentation ([phase-01.md](file:///c:/Users/lenovo/Desktop/All Ready Products/BharatEcommerce/docs/reports/phase-01.md))

---

## Phase 02 Checklist (Part A & Part B - Passed)
- [x] Part A: Design Audit of all 71 Stitch UI screens ([screen-inventory.md](file:///c:/Users/lenovo/Desktop/All Ready Products/BharatEcommerce/docs/design/screen-inventory.md))
- [x] Part A: Design Tokens extracted, color conflict resolved ([design-tokens.md](file:///c:/Users/lenovo/Desktop/All Ready Products/BharatEcommerce/docs/design/design-tokens.md))
- [x] Part A: Audit gap analysis (screens with no Stitch references cataloged)
- [x] Part B: Full Authentication suite (Splash, Onboarding, Mobile OTP Login, OTP Verification, Register, Email Verification, Forgot Password)
- [x] Part B: Home Screen (data-driven with auto-sliding carousel, category scroller, ticking flash sale countdown, ad strips, Deals/New/Best sections, skeleton & error retry)
- [x] Part B: Categories screen with two-column rail and subcategories wired to PLP
- [x] Part B: Search screen with persisted recent searches, auto-suggestions, live results, and empty search state
- [x] Part B: Product Listing Page (PLP) with Grid/List switcher, 2-column filter bottom sheet, sort bottom sheet, active filter pills, wishlist toggle, and add-to-cart
- [x] Part B: Honest Phase 03 Product Details placeholder route (`apps/mobile/app/product-details.jsx`)
- [x] Part B: Navigation back-stack and auth gating configured
- [x] Part B: Extended mock data to 24 products with variants, SKUs, and realistic Indian attributes
- [x] Part B: Upgraded Mobile Engine to Expo SDK 58 (Expo ~58.0.25, React Native 0.88.1, React 19.3.0, Expo Router ~58.0.12)
- [x] Part B: Metro Bundler verification (2,888 modules compiled with 0 errors)
- [x] Part B: Phase 02 Report & Documentation ([phase-02.md](file:///c:/Users/lenovo/Desktop/All Ready Products/BharatEcommerce/docs/reports/phase-02.md))

---

## Phase 03 Checklist (100% Passed)
- [x] Product Details Page (PDP) with multi-image zoom, GI Tagged Handloom badge, price/savings breakdown, variant selector, interactive PIN code SLA checker modal with `400050`, bank offer card, specifications accordion, review breakdown bars, and sticky bottom bar (`apps/mobile/app/product-details.jsx`)
- [x] Shopping Cart Screen matching Stitch 17, 18, 19 with delivery address strip, express SLA pill, free delivery threshold progress, quantity stepper, save for later, coupon selection modal (`BHARAT10`, `FESTIVE500`), bill details, and sticky checkout CTA (`apps/mobile/app/(tabs)/cart.jsx`)
- [x] Checkout Step 1: Shipping Address selection matching Stitch 20 & 21 with saved address radio list, default pills, and modal to add new address with Indian PIN code validation (`apps/mobile/app/checkout/shipping.jsx`)
- [x] Checkout Step 2: Payment Methods matching Stitch 23 with Cash on Delivery (doorstep inspection + 4-digit code verification `4829`), UPI, Cards, NetBanking, and order creation (`apps/mobile/app/checkout/payment.jsx`)
- [x] Order Confirmation Screen matching Stitch 24 with radiant emerald checkmark, order reference ID copy, live atelier status stepper, and CTAs (`apps/mobile/app/checkout/success.jsx`)
- [x] My Orders List matching Stitch 25 with filter tabs (All, On The Way, Delivered, Cancelled) and order cards (`apps/mobile/app/orders/index.jsx`)
- [x] Live Order Tracking & Details Screen matching Stitch 26, 27, 28 with 5-stage timeline, 4-digit delivery OTP box, assigned delivery executive card (Ramesh Verma 4.9 ★, call button), BlueDart courier AWB copy, and cancellation modal with reason selector (`apps/mobile/app/orders/[id].jsx`)
- [x] Wishlist Screen matching Stitch 16 with product cards, heart toggle, one-tap "Move to Cart", and empty state (`apps/mobile/app/(tabs)/wishlist.jsx`)
- [x] Saved Addresses Hub matching Stitch 34 with add/edit/default management (`apps/mobile/app/account/addresses.jsx`)
- [x] 24x7 Customer Support Hub & FAQs matching Stitch 36 & 37 with direct phone, WhatsApp, email, and expandable FAQs (`apps/mobile/app/account/support.jsx`)
- [x] Navigation wiring and stack screen registration in `apps/mobile/app/_layout.jsx` and `apps/mobile/app/(tabs)/account.jsx`
- [x] Metro compilation verification on Expo SDK 58: 2,899 modules compiled cleanly with 0 errors
- [x] Phase 03 Report & Documentation ([phase-03.md](file:///c:/Users/lenovo/Desktop/All Ready Products/BharatEcommerce/docs/reports/phase-03.md))

---

## Phase 04 Checklist (100% Passed)
- [x] Part A: Gap Audit and Coverage Matrix ([customer-coverage.md](file:///c:/Users/lenovo/Desktop/All Ready Products/BharatEcommerce/docs/design/customer-coverage.md) mapping all 42 Stitch Customer Mobile App screens with zero missing screens)
- [x] Part A: Expo Doctor health verification (20/20 checks passed with code 0)
- [x] Part A: Static code and JSX syntax linter (`node scripts/lint.js` auditing all 88 files with 0 errors)
- [x] Part A: Cart & order pricing math unit tests (`node scripts/test-cart-math.js` running 30 tests covering subtotals, savings, delivery fee threshold ₹500, coupon minOrder & caps — 30/30 passed)
- [x] Part A: Android production bundle verification (`expo export --platform android` compiling 2,912 modules into Hermes bytecode with 0 errors)
- [x] Part B: Reviews module: Dedicated reviews list with 5-star summary bars, star filter chips, photo filter (`apps/mobile/app/reviews/index.jsx`), and Write a Review screen matching Stitch 14 (`apps/mobile/app/reviews/write.jsx`)
- [x] Part B: Returns & Refunds module: Return/Replacement request screen matching Stitch 29 (`apps/mobile/app/orders/return.jsx`), and Live Refund Tracking screen matching Stitch 30 with IMPS UTR copy button (`apps/mobile/app/orders/refund-status.jsx`)
- [x] Part B: Tax Invoice module: Official GST-compliant tax invoice matching Stitch 31 with HSN/SAC codes, 5% IGST ledger, digital stamp, and print/share mock (`apps/mobile/app/orders/invoice.jsx`)
- [x] Part B: Account & Profile: Edit Profile matching Stitch 33 with legal name, phone, email, gender, DOB (`apps/mobile/app/account/edit-profile.jsx`)
- [x] Part B: Notifications Center matching Stitch 35 with All/Orders/Offers tabs and unread toggles (`apps/mobile/app/account/notifications.jsx`)
- [x] Part B: Settings & Security matching Stitch 39 with notification preferences, biometric lock, cache clear, language picker, and delete account modal (`apps/mobile/app/account/settings.jsx`)
- [x] Part B: Support Tickets: Interactive ticket thread with live conversation and simulated support replies (`apps/mobile/app/account/tickets.jsx`)
- [x] Part B: Legal Policies matching Stitch 38 with Terms of Use, DPDP Privacy Policy, Returns & Refund Policy, Shipping Policy, and Grievance Officer details (`apps/mobile/app/account/policies.jsx`)
- [x] Part C: Navigation Polish: Complete stack routing in `apps/mobile/app/_layout.jsx`, deep linking, and elimination of dead buttons
- [x] Part C: Customer Screen Index developer menu with direct links to all 42 screens (`apps/mobile/app/screen-index.jsx`)
- [x] Verification Report & SDK 58 documentation ([sdk-58-upgrade.md](file:///c:/Users/lenovo/Desktop/All Ready Products/BharatEcommerce/docs/reports/sdk-58-upgrade.md), [phase-04.md](file:///c:/Users/lenovo/Desktop/All Ready Products/BharatEcommerce/docs/reports/phase-04.md))

---

## Phase 05 Checklist (100% Passed)
- [x] Part A: Hide Developer Screen Index and Design System entry points from Account tab unless `__DEV__` is true ([account.jsx](file:///c:/Users/lenovo/Desktop/All Ready Products/BharatEcommerce/apps/mobile/app/(tabs)/account.jsx))
- [x] Part A: Babel Flow-strip plugin assessment: Verified that Hermes target with `babel-preset-expo` does not require standalone Flow-strip plugin (documented in [phase-05.md](file:///c:/Users/lenovo/Desktop/All Ready Products/BharatEcommerce/docs/reports/phase-05.md))
- [x] Part A: ESLint (`eslint-config-expo`) test: Tested real installation; documented unmet peer dependencies with `eslint@10` and Windows pnpm hoisted directory collisions; retained zero-dependency Babel AST static validator in `scripts/lint.js`
- [x] Part B: Architectural Isolation: Routes encapsulated in `apps/mobile/app/(delivery)/`, stores and services housed in `apps/mobile/src/delivery/`
- [x] Part B: Role handling & RBAC: `authStore` extended with `role` (`'customer' | 'delivery'`), `MOCK_DELIVERY_PARTNER`, and `loginAsPartner()`; customer login wired with clear "Delivery Partner Fleet Login" button
- [x] Part B: Screen 1: Partner Sign In matching Stitch 1 (`apps/mobile/app/(delivery)/login.jsx` with mobile, hub selector, PIN / OTP toggle)
- [x] Part B: Screen 2: Partner Dashboard matching Stitch 2 (`apps/mobile/app/(delivery)/index.jsx` with On-Duty toggle, payout ₹1,450, deliveries 8/12, COD cash in hand ₹31,499, and urgent priority task card)
- [x] Part B: Screen 3: Assigned Orders Manifest matching Stitch 3 (`apps/mobile/app/(delivery)/orders.jsx` with Assigned/In-Transit/Delivered tabs, accept action, and reject modal with 5 operational reasons)
- [x] Part B: Screen 4: Dispatch Order Detail matching Stitch 4 (`apps/mobile/app/(delivery)/orders/[id].jsx` with BKC hub pickup info, customer dropoff address, items summary, COD alert, and direct calling)
- [x] Part B: Screen 5: Turn-by-Turn Navigation matching Stitch 5 (`apps/mobile/app/(delivery)/navigation.jsx` with visual road graphics, external Google/Apple Maps linking, and customer/hub dials)
- [x] Part B: Screen 6: Delivery Milestones Stepper matching Stitch 6 (`apps/mobile/app/(delivery)/status-update.jsx` with 4 sequential stages and dynamic advancement CTA)
- [x] Part B: Screen 7: Doorstep OTP Handover matching Stitch 7 (`apps/mobile/app/(delivery)/otp-handover.jsx` with 4-digit code verification, COD cash received confirmation checkbox, touch digital signature pad, and payout credit alert)
- [x] Part B: Screen 8: Undelivered Issue Reporting matching Stitch 8 (`apps/mobile/app/(delivery)/failed-delivery.jsx` with 6 statutory failure reasons, remarks, and reschedule slot chips)
- [x] Part B: Screen 9: Deliveries History matching Stitch 9 (`apps/mobile/app/(delivery)/history.jsx` with date filter chips and shift cash reconciliation notice)
- [x] Part B: Screen 10: Partner Earnings matching Stitch 10 (`apps/mobile/app/(delivery)/earnings.jsx` with weekly payout hero ₹12,450, base pay breakdown, COD float ledger, and bank UTR settlement history)
- [x] Part B: Screen 11: Fleet Profile matching Stitch 11 (`apps/mobile/app/(delivery)/profile.jsx` with driver identity, Honda Activa 6G MH-02-EQ-8812, verified KYC badges, emergency helpline, and sign out)
- [x] Verification: Delivery state machine and earnings math test suite ([test-delivery-math.js](file:///c:/Users/lenovo/Desktop/All Ready Products/BharatEcommerce/scripts/test-delivery-math.js)) with 12/12 passed tests
- [x] Verification: Static code lint audit (`pnpm mobile:lint`) with 103/103 files passed and 0 errors
- [x] Verification: Expo Doctor (`npx expo-doctor`) passing 20/20 checks with code 0
- [x] Verification: Android production export (`expo export --platform android`) bundling 2,927 modules into Hermes bytecode (`5.2MB`) with 0 errors
- [x] Verification: Dev server startup probe tested with automated script, successfully listening on `http://localhost:8081`
- [x] Global Rules Preserved: Plain JavaScript/JSX only, Lucide icons only, INR format, `./StichUiAll` untouched

---

## Phase 06 Checklist (100% Passed)
- [x] All 18 Stitch screens aligned to `./StichUiAll/Admin dashboard (web)` (Dashboard, Orders, Products, Product Form, Inventory, Categories, Customers, Delivery Fleet, Coupons, Banners, Banner Form, Homepage CMS, Payments, Reports, Reviews, Support, Notifications, Login)
- [x] Pure JavaScript/JSX, Tailwind CSS, Lucide icons, Native SVG charts (Zero external chart libraries)
- [x] Next.js dev server route audit passing 27/27 routes with HTTP 200 OK
- [x] Next.js production build compiling 29/29 routes statically with 0 errors
- [x] Phase 06 Report created ([phase-06.md](file:///c:/Users/lenovo/Desktop/All Ready Products/BharatEcommerce/docs/reports/phase-06.md))

---

## Phase 06B Checklist (100% Passed)
- [x] Module 1: Returns, Refunds & Reverse Logistics (`/returns` with 4 KPI cards, filter tabs, data table, slide-in inspection drawer, approve/reject with mandatory reason, courier pickup assignment, QC receipt, and instant refund disbursement)
- [x] Module 2: Content & Legal Policy Pages CMS (`/content-pages` with About, Terms, Privacy, Returns, Shipping, FAQ with Q&A editor, Grievance Officer, and live mobile phone preview simulator)
- [x] Module 3: Delivery and Tax Settings (`/tax-shipping` with 0-28% GST slabs & HSN defaults, pan-India delivery rules, ₹499 free threshold, COD ₹10,000 limits & ₹25 handling fee, delivery zones matrix, and live 6-digit PIN code diagnostics checker)
- [x] Module 4: Store Configuration & Administration (`/settings` with legal entity identity, GSTIN, PAN, CIN, registered office, operating hours, escalation helpline, order ID prefixes, notification toggles, and maintenance mode)
- [x] Module 5: Staff Accounts & Role-Based Permissions (`/staff` with staff directory, role badges, add/edit staff modal, activate/deactivate toggles, and editable 15-module x 5-action RBAC permission matrix)
- [x] Module 6: System Security & Audit Logs (`/audit-logs` with immutable audit trail, filter by staff/module/action, search, CSV export, and side-by-side Before vs After JSON diff drawer; automatic mutation logging across all admin actions)
- [x] Module 7: Help Center & Documentation (`/help` with searchable category guides, console keyboard shortcuts, dedicated merchant escalation helpline)
- [x] Navigation Polish: Added real-time badge counters to `Sidebar.jsx` (Pending returns count & Pending orders count)
- [x] Zero Placeholders: All 7 "Phase 06B Placeholder" screens completely replaced with full, interactive, real screens. No sidebar link produces 404 or 500.
- [x] Playwright Integration: Added `playwright` devDependency and Chromium engine; captured 1440px full-page screenshots of all 7 Phase 06B screens into `docs/design/phase-06b-screenshots/`
- [x] Playwright Visual Comparison: Captured 1440px full-page screenshots of all 18 Stitch screens into `docs/design/compare/` for direct visual comparison
- [x] Playwright Real Browser Click Tests: Executed 5 automated click workflows (Return Approval, Content FAQ publishing, PIN diagnostics & Zone creation, Staff RBAC matrix edit, Audit log module filtering & diff inspection)
- [x] Monorepo Static Lint: Audited 165 files with 0 errors (`node scripts/lint.js`)
- [x] Phase 06B Logic Suite: Verified return transitions, GST inclusive math, delivery & COD rules, RBAC matrix, and audit emissions (`node scripts/test-admin-phase-06b-logic.js`, 5/5 PASS)
- [x] Next.js Production Build: Compiled 29/29 routes statically with 0 errors (`npm run admin:build`)
- [x] Dev Server Route Audit: Verified 27/27 routes on live dev server with HTTP 200 OK (`node scripts/test-admin-dev-routes.js`, 27/27 PASS)
- [x] Phase 06B Completion Report created ([phase-06b.md](file:///c:/Users/lenovo/Desktop/All Ready Products/BharatEcommerce/docs/reports/phase-06b.md))

---

## Phase 07 Checklist (100% Passed)
- [x] **Part A: Statutory GST Slab Modernization (Post-Sept 22 2025 Reforms)**
  - Centralized slabs in single constants files: `apps/admin/src/lib/gst.js` and `apps/mobile/src/constants/gst.js`
    - Slabs strictly aligned to current law: `0%` (nil), `0.25%` (diamonds), `3%` (gold/silver/jewelry), `5%`, `18%`, `40%` (obsolete 12% & 28% completely excised)
      - Updated Admin Tax and Shipping screen with statutory warning: *"Rates must be confirmed against the current GST notification and your accountant's HSN advice."*
        - Updated ProductForm tax slab dropdown and migrated mock product records from 12%/28% to 5%/18%
          - Updated mobile order invoice breakdown to read from unified GST helper
            - Updated Phase 06B logic test suite to assert 6 current slabs and verify reverse tax math (5/5 PASS)
            - [x] **Part B: Placeholder & Mock Inventory (`docs/placeholders.md`)**
              - Cataloged every piece of placeholder content across mobile & admin apps
                - Grouped by Category: App name & branding, logos, statutory IDs (GSTIN, PAN, CIN), physical addresses, phone & emails, policy & legal texts, mock credentials & OTPs (`123456`, `4829`, `7192`), sample customer/staff/courier profiles, banners & coupons, and 144 Unsplash URLs
                - [x] **Part C: Mock-Only Behavior Catalog (`docs/mock-only-behaviors.md`)**
                  - Detailed blueprint of frontend-only logic requiring backend replacement: client pricing & GST reverse math, client session management, non-enforcing RBAC, universal fallback OTPs, localStorage ephemeral mutations, direct URL media inputs, simulated payment callbacks, simulated courier tracking, and mock broadcast notifications
                  - [x] **Part D: Planned API Contracts & Entity Schemas**
                    - `docs/api/planned-endpoints.md`: Complete REST API contracts across Auth, Catalog, Cart, Orders, Payments, Returns, Delivery, and Admin modules with roles, payloads, and response schemas
                      - `docs/database/entities-draft.md`: Schema dictionary defining 11 entities (User, Address, Category, Product, Order, OrderItem, ReturnRequest, Coupon, Banner, Staff, AuditLog) with data types, modifiers, and relationships
                      - [x] **Part E: Side-by-Side Design Comparison Interface (`docs/design/compare/index.html`)**
                        - Interactive HTML review tool comparing Stitch reference screenshots on left (`../../../StichUiAll/Admin dashboard (web)/<folder>/screen.png`) with fresh built 1440px desktop screenshots on right (`./<built>.png`)
                          - Covers all 18 Stitch admin screens plus Admin Login authentication
                            - Fully neutral presentation allowing direct user visual judgment
                            - [x] **Part F: Health Checks, Audits & Architecture Documentation**
                              - Checked Node version (`v22.12.0` vs. Expo SDK 58 recommendation of `22.13+`)
                                - Verified unified React `19.3.0` across mobile and admin monorepo hoisting (Next.js compiles 29/29 routes statically with 0 errors)
                                  - Audited code for dead buttons, TODO/FIXME comments (0 found), console.log calls (0 found), fixed missing `onPress` in delivery login PIN reset, and added interactive handlers
                                    - Guarded mobile `/screen-index` and `/design-system` routes strictly by `__DEV__`
                                      - Fixed mobile product catalog field alignment: added `categoryId` across all 24 items, matching admin 9 required fields (`id`, `sku`, `mrp`, `price`, `stock`, `categoryId`, `brand`, `rating`, `createdAt`)
                                        - Written comprehensive architecture guide: `docs/architecture/overview.md`
                                          - Updated root `README.md` with explicit run and verification commands for all three apps
                                          - [x] **Part G: Full Verification Run**
                                            - `pnpm install`: Up to date (4.8s)
                                              - `node scripts/lint.js`: 168/168 files passed (104 mobile, 64 admin) with 0 errors
                                                - `npm run admin:build`: 29/29 routes compiled statically with 0 errors
                                                  - `expo export --platform android`: 2,928 Metro modules bundled successfully to `dist` (Exit 0)
                                                    - `npx expo-doctor`: 16/18 checks passed (app.json schema passed; metro monorepo watchFolders & patch version noted)
                                                      - All test scripts executed and passing: `test-cart-math.js` (30/30), `test-delivery-math.js` (12/12), `test-admin-tables.js` (9/9), `test-admin-batch-a-interactions.js` (7/7), `test-admin-batch-b-interactions.js` (5/5), `test-admin-phase-06b-logic.js` (5/5), `check-mock-data-alignment.js` (PASS)
                                                        - `test-admin-dev-routes.js`: 27/27 dev server routes responded HTTP 200 OK
                                                          - `run-playwright-audit.js`: All 7 Phase 06B screenshots captured, 5 click workflows passed, 18 Stitch screens captured at 1440px
                                                          - [x] **Phase 07 Completion Report created ([phase-07.md](file:///c:/Users/lenovo/Desktop/All Ready Products/BharatEcommerce/docs/reports/phase-07.md))**
                                                          

---

## Phase 08 Checklist (100% Passed)
- [x] **Part A: Mobile Health & Maintenance**:
  - Node version checked: `v22.12.0` (User explicitly waived `>= 22.13.0` requirement).
  - Pinned `react-native-svg` to `15.16.0` via `pnpm.overrides` to eliminate version divergence.
  - Preserved Expo default `watchFolders` in `apps/mobile/metro.config.js`.
  - Executed `npx expo-doctor` in `apps/mobile`: **18/18 checks passed. No issues detected!**
  - Android Export verified: Metro Bundler bundled 2,928 modules cleanly to `dist` with exit code 0.
- [x] **Environment & Git Hygiene**:
  - Updated root `.gitignore` to strictly exclude `.env`, `.env.*` (while keeping `!.env.example`).
  - Created `apps/api/.env.example` with documented fake placeholder URLs and configurations.
  - User provided valid `apps/api/.env`. Verified via safe parser with zero secret leakage.
- [x] **Part B: API Scaffolding (`apps/api`)**:
  - Plain JavaScript (ES Modules: `"type": "module"`), strictly no TypeScript.
  - Express, Prisma 6, Zod, Helmet, CORS, express-rate-limit, Dotenv, Bcryptjs installed.
  - Created `apps/api/src/lib/money.js` (integer paise conversion: `rupeesToPaise`, `paiseToRupees`, `formatINR`).
  - Created `apps/api/src/config/index.js` (Zod schema validation, fail-fast without secret leakage).
  - Created `apps/api/src/db/prisma.js` (PrismaClient singleton).
  - Standardized JSON responses (`successResponse`, `errorResponse`), async wrapper, request logger, not-found handler, global error handler, rate limiter.
  - Modular directory structure created with 10 feature placeholders (`auth`, `users`, `products`, `cart`, `orders`, `payments`, `delivery`, `coupons`, `marketing`, `cms`).
  - Implemented `GET /api/v1/health` with real DB round-trip query (`SELECT 1`).
- [x] **Part C: Database Schema & Documentation**:
  - Created `apps/api/prisma/schema.prisma` with 36 models and 16 enums covering all entities.
  - Dual connection strings: `DATABASE_URL` (pooled) for runtime, `DIRECT_URL` (direct) for migrations.
  - All monetary values stored as integers in paise (`Int`).
  - Snapshots on `Order` and `OrderItem` for immutable audit integrity.
  - Created `docs/database/schema.md` with complete Mermaid ER diagram and design rationales.
  - Created `docs/database/vps-migration-notes.md` detailing step-by-step VPS migration, backup strategy, and self-hosted PostgreSQL runbooks.
- [x] **Part D: Initial Migration Applied**:
  - Executed `prisma migrate dev --name init`: migration `20261117070243_init` created and applied to Neon PostgreSQL.
  - Prisma client v6.19.3 generated and verified.
- [x] **Part E: Idempotent Database Seeding**:
  - Created `apps/api/prisma/seed.js` with production guard and upsert-based idempotency.
  - Populated statutory GST tax slabs (0%, 0.25%, 3%, 5%, 18%, 40%), delivery zones & COD rules, store settings, 75 RBAC permissions, 7 system roles, staff directory, delivery fleet riders, category hierarchy, 42 products, variants, images, inventory, banners, coupons, customers, addresses, and sample orders.
  - Live row counts verified in Neon database:
    - `taxSlabs`: 6
    - `deliveryZones`: 4
    - `storeSettings`: 4
    - `permissions`: 75
    - `roles`: 7
    - `rolePermissions`: 185
    - `users`: 44
    - `staffProfiles`: 6
    - `deliveryPartners`: 6
    - `categories`: 16
    - `products`: 42
    - `productImages`: 42
    - `productVariants`: 45
    - `inventory`: 45
    - `banners`: 6
    - `coupons`: 8
    - `addresses`: 26
    - `orders`: 32
    - `orderItems`: 32
- [x] **Part F: Automated Testing & Verification**:
  - Unit tests (`tests/money.test.js`): 11 tests covering rupee/paise math, float rounding, zero, negative/invalid rejection.
  - Environment tests (`tests/env.test.js`): 4 tests covering Zod validation, missing required vars, zero secret leakage.
  - Integration tests (`tests/integration.test.js`): 3 tests covering `/api/v1/health` DB round-trip check, 404 handler, Helmet headers.
  - Schema sanity tests (`tests/schema-sanity.test.js`): 8 tests covering post-seed row counts, post-2025 GST rates, unique constraint enforcement (`P2002`), and order mathematical invariants (`totalPaise = subtotalPaise - discountPaise + shippingFeePaise`).
  - Total tests executed: **26/26 passed, 0 failed**.
- [x] **Part G: Monorepo Integration & Extended Linting**:
  - Extended `scripts/lint.js` to audit `apps/api/src`, `apps/api/prisma`, and `apps/api/tests`.
  - Monorepo lint audit: **184/184 files passed with 0 errors** (104 mobile, 64 admin, 16 api).
  - All previous verification scripts re-run and passing: `test-cart-math.js` (30/30), `test-delivery-math.js` (12/12), `test-admin-tables.js` (9/9), `test-admin-batch-a-interactions.js` (7/7), `test-admin-batch-b-interactions.js` (5/5), `test-admin-phase-06b-logic.js` (5/5), `check-mock-data-alignment.js`.
  - Admin production build verified: `apps/admin` next build compiled 29/29 routes cleanly with exit code 0.

---

## Phase 09 Checklist (100% Passed)
- [x] **Part A: Housekeeping & Roadmap**:
  - Node version checked: `v22.12.0` (User explicit waiver recorded).
  - Aligned `PHASE_STATUS.md` with standard roadmap (Phases 08 to 17), removing legacy rows.
  - Implemented missing Phase 08 tests: `tests/rate-limit.test.js` (429 handling) and `tests/error-format.test.js` (standard error formatting for 400, 404, 500).
  - Documented seed accounts in `docs/database/seed-accounts.md` (`STF-01` through `STF-06`, `DP-001` through `DP-006`, default dev password and production safeguards).
- [x] **Part B: Database Schema Additions & Migration**:
  - Extended `User` model with `failedLoginAttempts`, `lockedUntil`, `phoneVerifiedAt`, `emailVerifiedAt`, `passwordChangedAt`, and `refreshTokens`.
  - Created `OtpCode` model with SHA-256 code hashing, 60s cooldown, 3-attempt limit, and 5-minute expiry.
  - Created `RefreshToken` model with SHA-256 token hashing, token family tracking for reuse detection, and 30-day expiry.
  - Executed migration `20261117082700_auth_and_permissions` on Neon PostgreSQL. Prisma Client v6.19.3 generated cleanly. Zero secrets exposed.
- [x] **Part C: Auth Services & Scaffolding**:
  - Plain JavaScript (ES Modules), strictly no TypeScript.
  - Installed and configured `jsonwebtoken` (9.0.2) and `cookie-parser` (1.4.7).
  - Implemented `apps/api/src/modules/auth/auth.security.js`: Bcrypt hashing (cost 12), Zod strong password policy, HS256-pinned JWTs (15m), SHA-256 token hashing, CSPRNG 6-digit OTPs with constant-time verification.
  - Implemented dev console providers in `apps/api/src/modules/auth/providers/sms.provider.js` and `email.provider.js`.
  - Implemented zero-secret audit logging in `apps/api/src/modules/auth/auth.audit.js`.
  - Implemented complete business logic in `apps/api/src/modules/auth/auth.service.js`.
- [x] **Part D: Endpoints & RBAC Middleware**:
  - Implemented `apps/api/src/modules/auth/auth.middleware.js`: `authenticate`, `requireRole`, `requirePermission`.
  - Enforced deny-by-default, wildcard `*` for `STORE_OWNER`, fine-grained permissions for staff, and token invalidation on password change.
  - Mounted all 13 auth routes under `/api/v1/auth` in `apps/api/src/modules/auth/auth.routes.js`.
  - Supported dual token delivery: JSON body for mobile clients + `httpOnly` secure cookie for web admin.
  - Implemented protected test ping endpoints: `/api/v1/admin/ping`, `/api/v1/customer/ping`, `/api/v1/partner/ping`.
- [x] **Part E: Automated Testing & Verification**:
  - `tests/auth-unit.test.js`: 10 / 10 passed (bcrypt, Zod schema, JWT signing & verification, OTP hashing & verification, token family generation).
  - `tests/auth-integration.test.js`: 17 / 17 passed (registration, OTP verification, rate limiting cooldown, 5-attempt account lockout, session token rotation, family reuse revocation, role separation across ping routes, fine-grained permission denial, password reset session invalidation, zero-secret audit logs).
  - Full API test suite: **57 / 57 passed across 16 suites in 57.3s (0 failures, 0 skipped)**.
- [x] **Part F: Documentation & Monorepo Health**:
  - Created REST Client manual testing file: `apps/api/requests/auth.http`.
  - Created comprehensive API documentation: `docs/api/auth.md`.
  - Updated `docs/api/planned-endpoints.md` marking Section 1 endpoints as IMPLEMENTED.
  - Updated `docs/mock-only-behaviors.md` noting server implementations for auth, RBAC, and OTPs.
  - Monorepo AST static linter (`node scripts/lint.js`): **196 / 196 files passed with 0 errors**.
  - All 7 verification scripts verified and passing.
  - Created Phase 09 completion report: `docs/reports/phase-09.md`.

---

## Phase 10 Checklist (100% Passed)
- [x] **Part A: Close Phase 09 Gaps & Security Hardening**:
  - OTP Rules unified across schema, code, docs: 6 digits, 5-minute expiry, max 5 attempts, 30s resend cooldown.
  - Mobile OTP Login: `POST /api/v1/auth/phone-otp/verify` with purpose `LOGIN` issues session tokens (`accessToken` + `refreshToken`) for existing customers.
  - Email Verification Flow: `POST /api/v1/auth/email-verification/request` and `POST /api/v1/auth/email-verification/confirm` with dev console email provider.
  - Delivery Partner Login: Supports phone + 4-digit PIN (bcrypt hashed with 5-attempt lockout for 15m) and phone + OTP, seeded with dev PIN `4829`.
  - Zero TOTP references confirmed; documented that 2FA is Phase 16.
  - Database cleanup script: `npm run db:cleanup-expired` (`scripts/cleanup-expired.js`) deleting only expired OTPs and stale refresh tokens older than 30 days.
  - Automated tests added in `tests/auth-gaps.test.js` (12/12 passed).
  - Row counts audited before and after test runs; zero test data leakage into seed records.
- [x] **Part B: Database Additions & Migration**:
  - Prisma Schema updated with `ProductStatus` enum, `HomepageSectionType` enum, `HomepageSection` model, `CampaignProduct` model, and product flags (`isFeatured`, `isBestSeller`, `isNewArrival`, `taxSlabId`, `metaKeywords`).
  - Applied migration `20261117090141_catalogue_and_cms` to Neon PostgreSQL dev using direct URL. Prisma Client v6.19.3 generated cleanly. Zero secrets exposed.
  - Seed updated idempotently (`prisma/seed.js`): 42 products enriched with tax slabs and status, Diwali Mahotsav flash sale campaign seeded with 6 campaign products, 8 homepage sections seeded matching mobile home layout, 6 delivery partners updated with PIN hashes.
- [x] **Part C: Swappable Image Storage & Validation**:
  - `StorageProvider` interface with `LocalStorageProvider` implementation saving to `apps/api/uploads/`.
  - Magic byte inspection for JPEG (`ffd8ff`), PNG (`89504e47`), WebP (`52494646`...`57454250`); strict rejection of SVGs and disguised executables.
  - Sharp integration generating WebP thumbnails (150x150) and medium variants (600x600).
  - Upload endpoint `POST /api/v1/admin/uploads/image` with admin permission check and `uploadRateLimiter`.
  - Automated tests in `tests/storage.test.js` (10/10 passed).
- [x] **Part D: Public Discovery Endpoints**:
  - `GET /api/v1/home`: Returns ordered sections (1..N) with resolved banners, categories, flash sale countdown, and product cards.
  - `GET /api/v1/categories` & `GET /api/v1/categories/:slug`: Categories tree with subcategories and product counts.
  - `GET /api/v1/products`: Multi-criteria search, filters, sorting, integer paise pricing, stock status obfuscation (`IN_STOCK`, `LOW_STOCK` $\le 5$, `OUT_OF_STOCK`), pagination (max 50), and facets.
  - `GET /api/v1/products/:idOrSlug`: Full product detail with variants, images, specifications, and tax slabs.
  - `GET /api/v1/products/:id/similar`, `GET /api/v1/search/suggestions`, `GET /api/v1/brands`.
  - Standard HTTP caching: `ETag`, `Cache-Control`, and `304 Not Modified` on matching `If-None-Match`.
  - Automated tests in `tests/catalog-public.test.js` (14/14 passed).
- [x] **Part E: Admin Catalogue & CMS Endpoints**:
  - Category CRUD, reordering, and soft delete with audit logging.
  - Product CRUD, duplicate (`-COPY` SKU, `DRAFT` status), soft delete, bulk status update, bulk delete, and CSV export.
  - Initial `StockMovement` recorded on variant creation with stock.
  - Banner CRUD, priority reordering, and status toggle.
  - Homepage sections CRUD, position reordering, and visibility toggle.
  - Campaigns CRUD with start/end time and campaign products.
  - Every mutation logs an `AuditLog` entry in PostgreSQL with zero secrets.
  - Strict RBAC denial for customers and unauthorized staff roles.
  - Automated tests in `tests/catalog-admin.test.js` (14/14 passed).
- [x] **Part F: Automated Testing & Verification**:
  - Total API test suite: **107 / 107 passed across 20 suites in 285s (0 failures, 0 skipped)**.
- [x] **Part G: Documentation & Mapping**:
  - Created `docs/api/catalog.md`: Public discovery API specification.
  - Created `docs/api/admin-catalog.md`: Admin catalogue and CMS API specification.
  - Created `docs/api/ui-mapping.md`: Comprehensive mapping between frontend mock services and backend endpoints.
  - Created `apps/api/requests/catalog.http` and `apps/api/requests/admin-catalog.http`.
  - Updated `docs/api/auth.md`, `docs/api/planned-endpoints.md`, `docs/mock-only-behaviors.md`.
  - Monorepo AST static linter (`node scripts/lint.js`): **202 / 202 files passed with 0 errors**.
  - Created Phase 10 completion report: `docs/reports/phase-10.md`.

---

## Phase 10B Checklist (100% Passed)
- [x] **Part A: Backend Fixes & Hardening**:
  - Live Neon PostgreSQL verified with all 8 coupons (`BHARAT10`, `FESTIVE500`, `FIRSTORDER`, `SILK2000`, `ELEC50`, `DIWALI1000`, `VIPGOLD`, `SUMMERCOOL`). Seed log typo resolved with dynamic table count queries.
  - Purged 52 leftover test refresh tokens. Implemented strict teardown hooks across all test suites ensuring 0 test leakage into database.
  - Product CSV Export: Neutralized formula injection (`=`, `+`, `-`, `@`, `\t`, `\r` prefixed with `'`). Verified in `catalog-admin.test.js`.
  - Configured `--test-reporter=spec` and `--test-concurrency=1` in `apps/api/package.json`.
  - Scrubbed database hostnames and connection strings from `docs/reports/phase-10.md`.
  - Added `ADMIN_ORIGIN` environment variable support to `apps/api/src/config/index.js`, `.env.example`, and CORS middleware.
- [x] **Part B: Admin API Client & Architecture**:
  - Centralized API client `apps/admin/src/lib/api/client.js` with 15s timeout, credentials: 'include', normalized `ApiError` class, in-memory access token, and single-flight 401 refresh mutex with automatic request replay.
  - Data mappers `apps/admin/src/lib/api/mappers.js` translating between integer paise and decimal rupees, and between API uppercase enums and UI Title Case strings.
  - Service wrappers created: `authService`, `categoryService`, `productService`, `bannerService`, `homepageSectionService`, `campaignService`, and `uploadService`.
  - `adminContext.jsx` updated with real session restoration, live login/logout, and RBAC permission checks.
  - Route guard in `apps/admin/src/app/(admin)/layout.jsx` displaying 403 Access Denied screen with required permission code when unauthorized.
- [x] **Part C: Admin Modules Connected**:
  - Connected modules: `/login`, `/categories`, `/products`, `/products/new`, `/products/[id]/edit`, `/banners`, `/homepage-cms`.
  - Documented status of all 22 admin navigation modules in `docs/admin-integration-status.md`.
- [x] **Part D: Verification & Automated Tests**:
  - Admin unit tests: `apps/admin/tests/client.test.js` (9/9 passed), `apps/admin/tests/mappers.test.js` (10/10 passed).
  - Playwright E2E integration test suite (`scripts/e2e-playwright-runner.cjs`): 10/10 specifications passed against live Neon PostgreSQL database.
  - Captured full-page screenshot proofs in `docs/design/connected/` (`login.png`, `categories.png`, `products.png`, `banners.png`, `homepage-sections.png`, `access-denied.png`).
  - Monorepo static code lint (`node scripts/lint.js`): 219/219 files passed with 0 errors.
  - Next.js production build (`npm --prefix apps/admin run build`): 29/29 static pages compiled cleanly with 0 errors.
  - Full API test suite: 108/108 passed across 20 suites with spec reporter output.
  - Final database row count audit verified: 0 orphaned records.
  - Created Phase 10B completion report: `docs/reports/phase-10b.md`.

---

## Phase 10C Checklist (100% Passed)
- [x] **Part A: Close Admin Gaps**:
  - Real image upload via dropzone with progress and error states wired into products (multi-image reorder, primary toggle, delete), banners (`/banners/new`), and categories.
  - Homepage section reordering (`Move Up` / `Move Down`) calling `homepageSectionService.reorderSections`.
  - Next.js client-side route guard in `apps/admin/src/app/(admin)/layout.jsx` and login redirect in `/login`.
  - Extended Playwright E2E suite (`scripts/e2e-playwright-runner.cjs`): 10/10 specifications passed against live Neon PostgreSQL database with zero orphaned rows.
  - Full-page screenshots captured in `docs/design/connected/` (`login.png`, `categories.png`, `products.png`, `banners.png`, `homepage-sections.png`, `access-denied.png`).
  - Created `docs/database/test-database.md` for Neon database testing branches.
- [x] **Part B: API Enhancements for Mobile**:
  - Added `serverTime` (ISO) to `GET /home` and inside `FLASH_SALE` data with JSON replacer ETag fix preserving 304 caching.
  - Added `HOST=0.0.0.0` default in development mode for emulator (`10.0.2.2`) and physical phone LAN access.
  - Fixed partial product update Zod schema (`productUpdateInputSchema`).
  - Added `httpOnly` refresh cookie assignment for `clientType: "admin"`.
- [x] **Part C: Mobile API Client & Foundation**:
  - Centralized API client `apps/mobile/src/lib/api/client.js` with Bearer token in memory, `expo-secure-store` refresh token fallback, 15s timeout, and single-flight 401 refresh mutex with request replay.
  - Data mappers `apps/mobile/src/lib/api/mappers.js` translating between paise and rupees, computing discount percentages, mapping stock status, and formatting image URLs.
  - Thin service modules created: `authService`, `homeService`, `categoryService`, `productService`, `searchService`.
  - Reset `cartStore.js` and `wishlistStore.js` to empty initial arrays, stripping obsolete mock IDs.
- [x] **Part D: Mobile Modules Connected**:
  - Connected Customer Auth: Phone OTP request and verify with real countdown and terminal hint, session restore on splash, logout.
  - Connected Fleet Auth: Delivery partner PIN and OTP login with role verification.
  - Connected Discovery: Dynamic Homepage CMS with clock skew correction, categories tree, live search autocomplete suggestions.
  - Connected Catalog: Product Listing Page (PLP) with server-side filters, sort, and pagination; Product Details Page (PDP) with real variants, stock status, pricing, and similar products.
  - Created `docs/mobile-integration-status.md` tracking all 16 mobile modules.
- [x] **Part E: Verification & Automated Tests**:
  - Mobile unit & contract tests (`node --test apps/mobile/tests/**/*.test.js`): 29/29 passed (7 authStore, 6 client, 5 contract, 11 mappers).
  - Admin unit tests (`node --test apps/admin/tests/**/*.test.js`): 19/19 passed.
  - API test suite (`pnpm api:test`): 110/110 passed across 20 suites with spec reporter output.
  - Playwright E2E suite (`scripts/e2e-playwright-runner.cjs`): 12/12 specifications passed against live Neon PostgreSQL database (including silent token refresh and dispatcher 403 on product creation) with zero orphaned rows.
  - Expo doctor (`npx expo-doctor`): 18/18 checks passed with 0 issues detected.
  - Monorepo AST static linter (`node scripts/lint.js`): 228/228 files passed with 0 errors.
  - Expo Android bundle (`npx expo export --platform android`): 5.2 MB clean bytecode bundle.
  - Next.js production build (`pnpm admin:build`): 29/29 routes compiled with 0 errors.
  - Database teardown audit: verified 0 orphaned records left in database.
  - Created Phase 10C completion report: `docs/reports/phase-10c.md`.

---

## Phase 10D Checklist (100% Passed)
- [x] **Part A: Standards & Design System Documentation**:
  - Authored `docs/design/admin-ui-standards.md`: Full Design System v2 specification (256px sidebar, 64px top bar, 32px padding, 1280px max-width, 8px grid, >=13px typography, unified button sizes, plain language glossary).
  - Authored `docs/admin-ui-migration-status.md`: Audit of all 22 admin screens, cataloging converted vs. legacy screens, removed clutter widgets, and component inventory.
  - Authored `docs/placeholders.md`: Catalog of all sample data, mock entities, and hardcoded figures.
- [x] **Part B: Shared UI Component Library (`apps/admin/src/components/ui/`)**:
  - Implemented 14 accessible, human-friendly components: `Button.jsx`, `IconButton.jsx`, `StatusBadge.jsx`, `ImageWithFallback.jsx`, `InlineHelp.jsx`, `DemoDataBadge.jsx`, `MoreMenu.jsx`, `PageHeader.jsx`, `StatCard.jsx`, `EmptyState.jsx`, `ConfirmDialog.jsx`, `FormSection.jsx`, `FormField.jsx`, `DataTable.jsx`, and barrel export `index.js`.
- [x] **Part C: Modernized Admin Shell**:
  - `Sidebar.jsx`: Exact 256px width (`w-64`), collapsible below 1100px, 7 plain-language collapsible groups, action-required indicators.
  - `TopNav.jsx`: 64px height, dynamic title/breadcrumb, global search, profile menu with logout, removed fake gateway/status pills.
  - `layout.jsx`: Centered 1280px container, accessible 403 Access Denied card.
- [x] **Part D: Converted Core Screens to Design System v2**:
  - **Login (`/login`)**: 28px title, 14px body, 48px CTA, preserved automation selectors (`#adminId`, `#adminPassword`).
  - **Dashboard (`/dashboard`)**: Getting started checklist, 4 stat cards, 7-day revenue trend chart, recent orders table, low stock alerts list.
  - **Products List (`/products`)**: 6 visible columns, `ImageWithFallback`, debounced search, preserved Playwright selectors (`a[href="/products/new"]`, `input[placeholder*="Search"]`).
  - **Product Form (`/products/new`, `[id]/edit`)**: Single-column grouped sections, drag-and-drop image uploader, integer paise to rupee formatting, preserved form inputs.
  - **Categories (`/categories`)**: 56px tree rows, taxonomy inspector, root category modal, safe subcategory array handling.
  - **Banners List & Form (`/banners`, `/banners/new`)**: DataTable with live preview box (Desktop/Mobile toggle), toggle switch with `label input[type="checkbox"]`.
  - **Homepage Sections CMS (`/homepage-cms`)**: Display sequence reordering, Move up/down buttons, toggle visibility with `input[type="checkbox"]`.
  - **Legacy Screens Flagged**: Marked 15 remaining screens with `DemoDataBadge` without converting them.
- [x] **Part E: Verification & Automated Tests**:
  - Admin unit tests (`node --test apps/admin/tests/**/*.test.js`): **19/19 passed** (0 failed).
  - Monorepo AST static linter (`node scripts/lint.js`): **241/241 passed** (113 mobile, 88 admin, 40 api) with 0 errors.
  - Playwright E2E suite (`scripts/e2e-playwright-runner.cjs`): **13/13 passed** against live Neon PostgreSQL (including responsive visual audit and dispatcher 403 checks).
  - Full API test suite (`pnpm api:test`): **110/110 passed** across 20 suites with spec reporter output.
  - Next.js production build (`pnpm --filter @bharat/admin build`): **29/29 routes generated statically** with 0 errors.
  - Responsive visual audit: Verified 0px horizontal scroll & computed typography >= 13px across 1440, 1280, 1024 viewports for all converted screens.
  - Generated visual assets: 21 screenshots captured in `docs/design/admin-v2/` and gallery created at `docs/design/admin-v2/index.html`.
  - Database teardown audit: Verified 0 orphaned records left in database.
  - Created Phase 10D completion report: `docs/reports/phase-10d.md`.

---

## Phase 11 Checklist (100% Passed)
- [x] **Part A: Database Schema & Migration**:
  - Created migration `20261120090826_cart_wishlist_coupons` adding `CartItem` unique constraints, `WishlistItem`, and complete `Coupon` model (type `PERCENTAGE`, `FLAT`, `FREE_DELIVERY`, caps, limits, first-order, category & product restrictions).
  - Deployed cleanly to Neon PostgreSQL with `npx prisma migrate deploy`.
  - Seeded 8 promotional coupons idempotently with extended validity through 2027.
- [x] **Part B: Pure Pricing Engine (`apps/api/src/modules/pricing`)**:
  - Implemented in `apps/api/src/modules/pricing/pricing.service.js` with `calculatePricing` and `evaluateCouponEligibility`.
  - All amounts computed in integer paise; server is single source of truth for pricing.
  - Guaranteed invariant: `taxablePaise + gstPaise === sellingTotalPaise` for every line and grand total.
  - Created documentation `docs/api/pricing.md`.
  - Unit tests (`apps/api/tests/pricing.test.js`): **13/13 passed** including 100-iteration randomized stress test.
- [x] **Part C, D, E: Cart, Wishlist, and Admin Coupons APIs**:
  - Customer Cart API: `GET /api/v1/cart`, `POST /api/v1/cart/items`, `PATCH /api/v1/cart/items/:id`, `DELETE /api/v1/cart/items/:id`, `DELETE /api/v1/cart`, save-for-later, move-to-cart, merge guest cart, apply/delete coupon, and `GET /api/v1/coupons/available`.
  - Customer Wishlist API: `GET /api/v1/wishlist`, `POST /api/v1/wishlist`, `DELETE /api/v1/wishlist/:productId`, move-to-cart, merge guest wishlist.
  - Admin Coupons API: `GET /api/v1/admin/coupons`, create, update, toggle active switch, duplicate, delete (soft/hard delete safety), usage stats, and redemptions list. All mutations generate immutable `AuditLog` entries.
  - Integration tests (`apps/api/tests/cart-coupons-wishlist.test.js`): **17/17 passed**.
- [x] **Part F: Mobile App Connection**:
  - Created `cartService.js` and `wishlistService.js` in `apps/mobile/src/lib/api/services/`.
  - Updated `cartStore.js` and `wishlistStore.js` with optimistic updates, rollback on failure, `mergeOnLogin`, and server-driven pricing breakdown.
  - Connected `apps/mobile/app/(tabs)/cart.jsx` to live cart and dynamic available coupons modal.
  - Mobile store & unit tests (`apps/mobile/tests/`): **36/36 passed**; contract tests: **5/5 passed**.
- [x] **Part G: Admin Coupons Screen Conversion (Design System v2)**:
  - Created `couponService.js` and mappers in `apps/admin/src/lib/api/`.
  - Converted `apps/admin/src/app/(admin)/coupons/page.jsx` to Design System v2: 6 visible columns, sticky header, live KPI stats, active switch toggle, create/edit modal, duplicate, delete with `ConfirmDialog`, 0 demo badges.
  - Clean Next.js production build: 29/29 static pages generated. Direct SSR probe returns HTTP 200.
- [x] **Part H: Playwright E2E Suite & Responsive Audit**:
  - Executed `node scripts/e2e-playwright-runner.cjs`: **14/14 specifications passed** (100%).
  - Verified Admin UI coupon creation, live customer API availability, toggle to inactive, disappearance from customer API, and safe deletion.
  - Verified silent token refresh after 8s JWT expiration.
  - Verified RBAC access denial on `/products` and `/products/new` for non-permitted staff roles.
  - Responsive visual audit across 1440px, 1280px, and 1024px viewports: 0px horizontal scroll and 100% typography compliance (>= 13px).
  - Database teardown audit: baseline counts matched exactly with 0 orphaned records.
- [x] **Part I: Documentation & API Specs**:
  - Created `docs/api/pricing.md`, `docs/api/cart.md`, `docs/api/admin-coupons.md`.
  - Created `apps/api/requests/cart.http` and `apps/api/requests/admin-coupons.http`.
  - Updated `docs/admin-ui-migration-status.md`, `docs/admin-integration-status.md`, `docs/mobile-integration-status.md`, and `docs/mock-only-behaviors.md`.
  - Created Phase 11 completion report: `docs/reports/phase-11.md`.

---

## Phase 12 & 12B Checklist (100% Passed)
- [x] Checkout, Orders, and COD transaction lifecycle with atomic locking.
- [x] Speed Foundation: Local PostgreSQL migration, reference & demo seeding.
- [x] Admin screen integration: Orders, Customers, Inventory, Reports, Dashboard connected to live backend data.
- [x] Invariants verified: integer paise only, COD limits, pincode serviceability, coupon usage atomicity.
- [x] Phase 12B Report documented in `docs/reports/phase-12b.md`.

---

## Phase 13 Checklist (100% Passed)
- [x] **Part 0: Hardcoded Data Sweep**:
  - Executed hardcoded sweep across monorepo; created `docs/hardcoded-data-audit.md`.
  - Created zero-tolerance check `scripts/check-hardcoded-data.js` (0 violations found).
- [x] **Schema & Database Migrations**:
  - Created and applied `20261124180000_phase_13_all_modules` migration to PostgreSQL.
  - Added models: `ReasonOption`, `CannedReply`, `ReviewVote`; updated `Review` and `ReturnRequest`.
- [x] **Backend Modules Implemented & Mounted**:
  - `audit`: Audit logging query service & admin routes.
  - `notification`: In-app notification creation, user notification querying, read marking, admin broadcast.
  - `store`: Store settings, business profile, GSTIN, return windows, operational configuration.
  - `content`: Content pages (terms, privacy, shipping policy) and FAQ management.
  - `staff`: Staff user management, role & permission bindings, owner protection & self-lockout guards.
  - `returns`: Return window enforcement, 1-open-request rule, staff QC inspection, automatic restock on QC pass.
  - `review`: Delivered buyers only eligibility, 1 review per item rule, helpful voting, live product rating aggregation.
  - `support`: Support tickets, IDOR customer isolation, canned replies, ticket status transitions.
- [x] **Service Connections**:
  - Created mobile `operationalServices.js` and admin `operationalServices.js`.
  - Connected admin UI screens (reviews, returns, support, staff, settings, audit-logs, notifications).
- [x] **Verification & Tests**:
  - `apps/api/tests/phase-13-all-modules.test.js`: **5/5 subtests passed** (100%).
  - Monorepo AST static linter (`node scripts/lint.js`): **298/298 passed** (120 mobile, 90 admin, 88 api) with 0 errors.
  - Next.js production build (`pnpm --filter @bharat/admin build`): **29/29 routes generated statically** with 0 errors.
  - Mobile Hermes bundle export (`npx expo export --platform android`): **2,939 modules bundled** into Hermes bytecode (5.3MB) with 0 errors.
  - Phase 13 completion report: `docs/reports/phase-13.md`.

---

## Phase 14 Checklist (100% Passed)
- [x] **Database Schema & Migrations**:
  - Migration `20261125110000_phase_14_delivery_module` deployed: `delivery_partners` (vehicleType, zone, kycStatus, isOnline, cashInHandPaise), `delivery_assignments` (rejectionReason, rescheduleDate, deliveryOtpHash, otpAttempts, pickedUpAt, outForDeliveryAt), `delivery_remittances`, and `delivery_earnings`.
  - Prisma client generated and in sync.
- [x] **Backend Delivery Module (`apps/api/src/modules/delivery`)**:
  - Delivery partner management, assignment state machine (assign, accept, reject, pickup, out-for-delivery, OTP verification, failed delivery, reschedule).
  - 4-digit OTP generation, dev console logging, customer notification, and 5-attempt lockout security.
  - Atomic COD collection into partner cash-in-hand, admin remittance recording, COD cash matrix.
  - Fleet earnings calculation (₹50 base pay + ₹15 incentive) and dashboard aggregation.
- [x] **Admin Delivery Management & Payments (`apps/admin`)**:
  - Converted `/delivery-partners` to Design System v2: 4 live KPI StatCards, DataTable, Add Partner modal, Remittance modal.
  - Connected `/payments` COD cash matrix to live data.
  - Added Assign Partner action in `/orders` drawer.
- [x] **Mobile Delivery App (`apps/mobile/src/delivery`)**:
  - Connected delivery dashboard, duty toggle, order queue, accept/reject, status stepper, OTP verification, failure reporting, history, and earnings to live backend API.
  - Customer order tracking connected with 30s auto-refresh, delivery executive details, and handover OTP.
- [x] **Final Static-Data Cleanup**:
  - Deleted `apps/mobile/src/delivery/data/deliveryOrders.js` and all delivery mock logic.
  - Removed all `DemoDataBadge` instances from admin views.
  - Verified `scripts/check-hardcoded-data.js` and `scripts/check-no-mock-imports.js` pass with 0 violations.
  - Verified dev-only routes (`/design-system`, `/screen-index`) guarded by `__DEV__`.
  - Updated `docs/static-data-status.md`, `docs/placeholders.md`, and `README.md`.
- [x] **Verification & Tests**:
  - Delivery test suite (`apps/api/tests/delivery-flow.test.js`): **5/5 passed** (state transitions, OTP lockout, IDOR, COD remittance math, earnings math).
  - Service smoke tests extended to delivery endpoints (`scripts/service-smoke-tests.js`).
  - Monorepo AST static linter (`pnpm --filter @bharat/mobile lint`): **300/300 passed** (0 errors).
  - Next.js production build (`pnpm admin:build`): **29/29 routes compiled statically** (0 errors).
  - Mobile Hermes bundle export (`npx expo export --platform android`): **5.3MB bundle exported cleanly**.
  - Phase 14 completion report: `docs/reports/phase-14.md`.
