PHASE 10C: CLOSE ADMIN GAPS, THEN CONNECT THE MOBILE APP TO THE REAL API. Phase 10B is approved with gaps. Do NOT redesign anything: the visual design of apps/mobile and apps/admin is frozen; only wire data, loading, error and empty states using existing components. Do NOT build cart, checkout, order or review endpoints.

RULES
- Node v22.12.0 accepted. Plain JavaScript, no TypeScript. Free open-source libraries only, no unnecessary dependencies.
- Secrets only from env files, never printed, logged or committed. Never print hostnames or connection details in reports or logs.
- NEVER run destructive database commands. Tests may delete ONLY rows they created (unique test-run prefix).
- Do not mark anything PASS unless you actually ran it. Unrunnable items: BLOCKED with the exact error.
- All money is paise in the API; convert at the boundary with mappers.
- The report MUST include: files created and modified, test names, specific remaining issues (never just "None"), and a PASS/FAIL/BLOCKED checklist.

PART A: CLOSE ADMIN GAPS (apps/admin)
1. Wire real image upload (existing dropzone, progress, error states, preview) into: product images (reorder, set primary, delete), banner desktop and mobile images, category image and icon. Confirm uploaded URLs are absolute and loadable from the admin app.
2. Connect if not already: product bulk status and bulk delete, CSV export, banner create and edit screens (/banners/new), homepage section reorder and schedule, and flash sale or campaign management wherever the UI has it. If a screen has no matching UI, say so in the report.
3. Extend the Playwright E2E suite with: edit a product, product with a variant and a tiny generated PNG upload, duplicate, soft delete, banner create and edit, homepage section reorder, logout then protected route redirect, silent token refresh after the access token expires (shorten the access TTL through an env variable in the test run only), and a support-agent account that lacks catalog permissions getting a clear message on create. Prefix and clean up everything the tests create.
4. Test database: if DATABASE_URL_TEST and DIRECT_URL_TEST exist in apps/api/.env, run all API and E2E tests against them; otherwise warn clearly and continue with the dev database. Add both variables (empty) to .env.example and document in docs/database/test-database.md how to create a Neon branch for tests and run migrations and seed on it.

PART B: API ADDITIONS NEEDED BY THE MOBILE APP (apps/api)
1. Add serverTime (ISO) to GET /home and to flash sale data, so clients can correct countdowns for clock skew.
2. Confirm the API listens on all interfaces in development (host from env, default 0.0.0.0 in dev only) so phones on the LAN can reach it. CORS rules must not block native clients.
3. Confirm every image URL returned by the API is absolute (built from a PUBLIC_BASE_URL env variable) and that thumbnail and medium sizes are exposed.
4. Check that phone-otp/request and verify (login), register, email verification, forgot and reset password, partner login (PIN and OTP), refresh (with refresh token in the body for mobile), logout and me all work for clientType "mobile". Fix anything missing.

PART C: MOBILE API LAYER (apps/mobile/src/lib/api)
- client.js: fetch wrapper with base URL from EXPO_PUBLIC_API_URL (add .env.example; document: Android emulator uses http://10.0.2.2:<port>, a physical phone uses the PC's LAN IP, and the PC firewall must allow the port; production must use HTTPS). Bearer access token in memory; refresh token in expo-secure-store (install with npx expo install). Normalized errors, request timeout, single refresh with a lock and replay after 401, offline and network error handling.
- mappers.js: API to existing UI shapes and back (paise to rupees, field names, status enums, stock status, image sizes) exactly as in docs/api/ui-mapping.md; unit-test them.
- services (auth, catalog, home, categories, products, search) replacing the mock services for connected modules. TanStack Query for fetching with caching, retries, stale times, debounced search, and infinite or paged queries for listings.
- authStore: real session (login, logout, restore on app start during the splash, role from /me), persisted safely. Guest browsing keeps working because catalogue endpoints are public.
- Remove the mock "auto-fill demo OTP" helper and any fixed demo OTPs (123456, 4829, 7192) from connected flows. In development builds only, show a small text hint "OTP is printed in the API terminal" where the helper was.
- Bump the persisted store versions and migrate or clear persisted cart and wishlist data that reference old mock product IDs.
- Use expo-image for remote images (included with Expo) where it helps performance; no other new UI libraries.

PART D: CONNECT THESE MOBILE FEATURES
1. Customer auth: login with mobile OTP, OTP verification with the real resend timer from the server, register, email verification, forgot and reset password, logout, session restore, blocked-account and locked-account messages. Real field errors on the right inputs.
2. Delivery partner login (PIN and OTP) with role gating. Delivery data screens stay on mock data until Phase 14.
3. Home screen from GET /home: banners, category row, flash sale countdown using serverTime, ad strips, deals, new arrivals, best sellers, in the admin-controlled order. Pull to refresh, skeletons, error with retry.
4. Categories and subcategories from the API.
5. Search with suggestions and results; recent searches stay local.
6. Product listing: category, subcategory, brand, price, rating, availability, discount filters and all sort options, server-side, with pagination and facets as the existing filter sheet shows.
7. Product details: images, variants with per-variant price and stock status (IN_STOCK, LOW_STOCK, OUT_OF_STOCK), specifications, tax info, similar products, share. Rating summary from the API. The reviews list and write-review stay on mock data until a later phase.
Modules without an API yet stay on mock data: cart, wishlist (local), checkout, orders, tracking, returns, invoices, reviews list, notifications, support, pincode checker. Create docs/mobile-integration-status.md listing each as CONNECTED or MOCK with endpoints. Adding to cart from a real product must use the real product and variant IDs and server prices.

PART E: TESTS (real output only)
- Unit tests for the mobile client (retry after 401, refresh lock, error normalization, offline handling), mappers, and authStore session logic with node:test.
- Contract tests: start the API test server, call the real public endpoints, run responses through the mobile mappers, and assert every field the UI needs exists with the right type (home, categories, products with every filter and sort, product detail with variants, search suggestions). Include a check that no mapped price is NaN or negative and that discount percentages match paise values.
- Run the Android export, expo-doctor, monorepo lint, all API tests, admin tests and the admin Playwright suite. Show real output with test names.
- You cannot run the app on a phone. Mark device checks BLOCKED and write exact manual test steps for me in the report: start API, set EXPO_PUBLIC_API_URL, run on emulator and on a phone, and a checklist for each connected flow.

REPORT AND STOP
docs/reports/phase-10c.md. Update PHASE_STATUS.md and the integration status docs. Show the report and STOP.