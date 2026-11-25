PHASE 12: PROFILE, ADDRESSES, CHECKOUT AND COD ORDERS (server), THEN CONNECT MOBILE. Phase 11 is approved with fixes (Part A). Admin orders and dashboard are Phase 12B, so do NOT convert or connect admin screens now. No online payments (a payment gateway is chosen later): only Cash on Delivery. Mobile UI stays frozen (Stitch design).

RULES
- Node v22.12.0 accepted. Plain JavaScript, no TypeScript. Free open-source libraries only; no unnecessary dependencies.
- Secrets only from env; never print secrets, tokens, hostnames or connection details anywhere (reports included).
- No destructive DB commands. Tests delete ONLY rows they created (unique test-run prefix) and never touch seeded data.
- All money is integer paise. The SERVER computes every price, discount, tax and total; the client never sends prices.
- Do not mark anything PASS unless you ran it. Unrunnable items: BLOCKED with the exact error.
- The report MUST list files created and modified, real test names, specific remaining issues (never just "None"), and a PASS/FAIL/BLOCKED checklist.

PART A: PHASE 11 FIXES
1. Pricing tests: use the CURRENT GST slabs from the database (0%, 0.25%, 3%, 5%, 18%, 40%); remove 12% and 28% from tests and docs. Make sure the engine handles fractional rates (0.25%, 3%) with the documented rounding rule and add tests for them.
2. Coupons: report the exact coupon rows in the database now (codes and count). The Phase 08 coupons were BHARAT10, FESTIVE500, FIRSTORDER, SILK2000, ELEC50, DIWALI1000, VIPGOLD, SUMMERCOOL; Phase 11 seed uses different codes. Explain what happened. Make the seed idempotent and keep ONE consistent set (upgrade the original 8 in place with the new fields; do not delete anything; if extra coupons were created, list them and ask me before removing).
3. Add the missing tests: cart price-change warning, coupon auto-removal when quantity drops below the minimum order, coupon apply rate limiting, product-restricted coupon.
4. Remove database hostnames and connection details from docs/reports/phase-11.md and all docs. Correct any wrong versions in the report.
5. Extend the Playwright checks on ALL converted admin screens at 1920, 1440, 1280 and 1024: button heights within the standard (40px default, 32px small, 48px large), no broken images, no cut-off table columns, loading, empty and error states present. Show real output.
6. Flash sale or campaign controls: connect them to the campaign API if the UI has them, otherwise state that the UI has none.

PART B: DATABASE (new migration)
Add what is missing: Idempotency keys (userId, key, request hash, orderId, unique per user and key); a safe atomic counter for order numbers; on Order: store payment method, status, snapshot of shipping address, delivery fee, COD fee, GST totals, coupon code and discount; on User: deletedAt and anonymization fields if missing. Addresses: label, full name, phone, line1, line2, landmark, city, state, pincode, isDefault, deletedAt. Apply to Neon dev with the direct URL (no secrets in output). Seed idempotently, never deleting.

PART C: PROFILE AND ADDRESSES API (customer, authenticated)
- GET and PATCH /me/profile (name, gender, date of birth, email; changing the email resets email verification and requires the existing verification flow). Changing the phone requires an OTP sent to the NEW number.
- Addresses: list, create, update, delete (soft), set default. Max 10 per user, exactly one default, validate 6-digit pincode and 10-digit phone, validate ownership on every call (no IDOR).
- GET /serviceability?pincode= using the delivery zones: serviceable or not, delivery time promise, delivery fee, COD available. Public, rate limited.
- POST /me/delete-account: requires confirmation (password or OTP), soft-deletes and anonymizes personal data, revokes all sessions, keeps orders (they hold their own snapshots) for tax record purposes. Blocked if the customer has an active undelivered order, with a clear message.

PART D: CHECKOUT AND ORDERS API (customer, authenticated)
- POST /checkout/quote (addressId, optional coupon from the cart): runs the shared pricing engine with the address pincode, returns delivery fee, COD fee and limits, serviceability, per-line warnings (stock, price changes), full breakdown.
- POST /orders with a REQUIRED Idempotency-Key header. The body contains ONLY addressId and paymentMethod (COD for now); any price, discount or total in the body is rejected by strict validation. Inside ONE database transaction: re-validate the cart, lock and decrement stock safely (conditional update so stock never goes negative), re-run the pricing engine, re-validate the coupon including per-user and total usage limits and consume it atomically (CouponUsage plus counter guarded so the usage limit can never be exceeded under concurrency), create the Order and OrderItems with immutable snapshots (title, SKU, image, unit MRP and price, GST rate and amount, HSN, address), OrderStatusHistory (PLACED), Payment (COD, PENDING), StockMovement (SALE), clear the ordered lines from the cart, write an AuditLog entry. A repeated request with the same key and body returns the same order; a different body with the same key is rejected.
- COD rules from the seeded store settings: maximum order value and handling fee; not serviceable pincodes rejected.
- Order number format uses the store order prefix setting plus a date part and an atomic counter, unique and non-guessable enough not to leak volume.
- GET /orders (my orders, status filter, pagination), GET /orders/:id (items, address snapshot, price breakdown, payment, status history timeline). Only the owner can read an order (IDOR protection).
- POST /orders/:id/cancel (reason): allowed only in statuses before dispatch; restocks via StockMovement, rolls back coupon usage, records status history; COD needs no refund.
- Order status state machine module: defined statuses (PLACED, CONFIRMED, PACKED, DISPATCHED, OUT_FOR_DELIVERY, DELIVERED, CANCELLED, DELIVERY_FAILED) with a table of allowed transitions enforced in one place; every transition writes history. It will be reused by the admin (12B) and delivery (14) phases.
- GET /orders/:id/invoice: JSON invoice data (seller details from store settings, buyer, lines with HSN, taxable value, tax). Split into CGST+SGST when the store state equals the delivery state, otherwise IGST. Document the rule in docs/api/invoice.md and note that the owner must confirm GST treatment with an accountant. PDF generation is a later phase.

PART E: CONNECT MOBILE (no visual changes)
- Saved addresses, edit profile, delete account and settings use the API. Address form validates like the server and shows server field errors.
- Cart screen and PDP pincode checker use /serviceability.
- Checkout: shipping step uses real addresses; payment step shows COD enabled; UPI, cards and net banking stay visible but disabled with the label "Coming soon" (no fake payment, no fake codes: remove the mock 4829 doorstep code and show an info line only); place order calls POST /orders with a generated idempotency key (reuse it on retry after a network error); confirmation screen shows the real order; the cart badge clears.
- Orders list, order details, timeline, cancel, and the invoice screen use real data. Return and refund screens stay mock (Phase 13); label it in docs/mobile-integration-status.md.
- Remove the local mock order creation from orderStore. Handle errors well: out of stock at checkout, price changed, coupon no longer valid, not serviceable, COD limit exceeded, network failure with safe retry.
- Update docs/api/ui-mapping.md and docs/mobile-integration-status.md.

PART F: TESTS (real output with test names)
- State machine unit tests (every allowed and every forbidden transition).
- Order creation integration tests: totals equal item sums minus discount plus fees; GST per line sums correctly; snapshot immutability (editing a product price or title after ordering does not change the order); client-sent prices rejected; idempotency (same key returns same order, different body rejected); oversell race (two parallel orders for the last unit: exactly one succeeds); coupon usage limit race (parallel orders on the last allowed use: exactly one gets the coupon); stock decrement and StockMovement; cart cleared; COD limit; unserviceable pincode; address ownership (IDOR); another customer cannot read or cancel an order; cancel restocks and rolls back the coupon; cancel not allowed after dispatch.
- Profile and address tests: limits, single default, soft delete, phone change OTP, email change resets verification, delete-account anonymizes, active order blocks deletion.
- Invoice tests: CGST/SGST versus IGST split and rounding.
- Mobile unit tests for checkout and orders stores (idempotency key reuse on retry, error mapping) and contract tests against the real API.
- Also run: prisma validate and generate, monorepo lint, the Android export, expo-doctor, the admin build, all earlier API, admin and browser tests.
- Mobile device checks are BLOCKED; write exact manual test steps for me: register, add address, add items, apply coupon, check out with COD, see the order, cancel it, check stock in the admin, view the invoice, delete account blocked with an active order.

PART G: DOCS
docs/api/orders.md, docs/api/profile.md, docs/api/invoice.md, apps/api/requests/orders.http and profile.http, updates to planned-endpoints.md, mock-only-behaviors.md and PHASE_STATUS.md. Include the state machine diagram (Mermaid).

REPORT AND STOP
docs/reports/phase-12.md with all required sections. Show the report and STOP.