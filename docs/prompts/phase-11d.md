PHASE 11: CART, WISHLIST AND COUPONS (server), THEN CONNECT MOBILE AND ADMIN. Phase 10D is approved. Do NOT build checkout, orders or payments (Phase 12). Mobile UI stays frozen (it follows the Stitch design). Admin screens you touch must follow docs/design/admin-ui-standards.md.

RULES
- Node v22.12.0 accepted. Plain JavaScript, no TypeScript. Free open-source libraries only; add no unnecessary dependencies.
- Secrets only from env files; never print secrets, tokens or hostnames. No destructive DB commands. Tests delete ONLY rows they created (unique test-run prefix); never touch seeded data.
- All money is integer paise. The SERVER computes every price, discount, tax and total. Never trust any price, discount or total sent by a client.
- Do not mark anything PASS unless you ran it. Unrunnable items: BLOCKED with the exact error.
- The report MUST list files created and modified, real test names, specific remaining issues (never just "None"), and a PASS/FAIL/BLOCKED checklist.

PART A: DATABASE (new migration, never edit applied ones)
Review the existing Cart, Wishlist and Coupon models and add what is missing: cart items (variant, quantity, savedForLater flag, unique per user and variant), applied coupon on the cart, wishlist items (unique per user and product), and for coupons: type (PERCENTAGE, FLAT, FREE_DELIVERY), value, max discount cap, minimum order value, total usage limit, per-user limit, first-order-only flag, valid from and until, active flag, optional applicable categories and products (join tables), description and terms. CouponUsage is only consumed at order placement in Phase 12; in this phase coupons are validated but NOT consumed. Apply to Neon dev with the direct URL (no secrets in output). Update the seed idempotently (never deleting) so the 8 existing coupons carry the new fields.

PART B: PRICING ENGINE (apps/api/src/modules/pricing)
One pure, well-tested module that takes cart lines (variant price, MRP, GST slab, quantity), an optional coupon, and an optional delivery pincode, and returns, in paise: per-line MRP total, selling total, product discount, GST included in price (prices are GST-inclusive; compute per line with one documented rounding rule so line sums equal the total), coupon discount, delivery fee, grand total, and total savings. Rules: delivery fee and free-delivery threshold from the store delivery rules or the matching delivery zone when a pincode is given; coupon types percentage (with cap), flat, free delivery; minimum order value; first-order-only; per-user and total usage limits (checked, not consumed); validity window; active flag; category or product restriction; one coupon per cart; discount can never exceed the subtotal; totals never negative. The same engine will be reused by checkout in Phase 12. Document the rounding rules in docs/api/pricing.md.

PART C: CART API (/api/v1, customer role, authenticated)
- GET /cart: items with current server prices and images, stock status per line, warnings (price changed since added, out of stock, quantity reduced to available stock, coupon no longer valid), applied coupon, and the full price breakdown from the pricing engine.
- POST /cart/items (variantId, quantity), PATCH /cart/items/:id, DELETE /cart/items/:id, DELETE /cart (clear). Validate stock and a maximum quantity per line (from store settings, default 10). Use upsert with the unique constraint so parallel requests cannot create duplicates.
- POST /cart/items/:id/save-for-later and /move-to-cart.
- POST /cart/merge: merge a guest's local cart (variant IDs and quantities only) into the server cart after login. Idempotent, quantities capped by stock and max per line, unknown or hidden variants skipped and reported.
- POST /cart/coupon (code) and DELETE /cart/coupon. If a quantity change makes an applied coupon invalid, remove it and return a clear warning.
- GET /coupons/available: for the current cart, every active coupon marked eligible or ineligible with a plain-language reason code and message (for example MIN_ORDER_NOT_MET with the amount still needed).
- Coupon apply endpoint has a strict rate limit per user and IP (anti brute force) and returns generic errors for unknown codes.
- Customers only access their own cart. Admin and partner tokens are rejected.

PART D: WISHLIST API
GET /wishlist (with availability and current price), POST /wishlist (productId, idempotent), DELETE /wishlist/:productId, POST /wishlist/:productId/move-to-cart (variantId), POST /wishlist/merge for guest items.

PART E: ADMIN COUPONS API (/api/v1/admin, permission promotions:*; deny by default)
List (search, filter by status and type, pagination), create, update, enable or disable, duplicate, delete (soft delete if it was ever used, hard delete only if unused), usage stats (redemptions, discount given) and redemption list. Zod strict validation (no mass assignment), code unique case-insensitively and normalized to uppercase, percentage 1 to 100, value and caps in paise, valid until after valid from. Every mutation writes an AuditLog entry. Keep the existing campaign and flash sale endpoints working.

PART F: CONNECT MOBILE (apps/mobile; no visual changes)
- Server is the source of truth for a logged-in customer: cart and wishlist load from the API with TanStack Query, with optimistic updates that roll back on error. Guests keep a local cart and wishlist; on login or registration call the merge endpoints, then clear the local copies.
- Cart screen shows the server price breakdown exactly as returned (remove client-side price math). Show server warnings with the existing toast or banner components. Coupon screen uses /coupons/available with eligible and ineligible reasons; apply and remove use the API; manual code entry shows the server's message.
- Cart and wishlist badges stay accurate. Move to cart, save for later and remove work through the API.
- Checkout screens keep working on the server cart totals. Placing an order stays mock until Phase 12; label it in docs/mobile-integration-status.md.
- Update docs/mobile-integration-status.md and docs/api/ui-mapping.md.

PART G: CONNECT ADMIN COUPONS (apps/admin)
Convert the Coupons screen to the Design System v2 standards and connect it fully to the API (list, filters, create, edit, enable or disable, duplicate, delete with confirm, usage stats), plain-language labels, field-level server errors, loading, empty and error states, no demo badge once connected. Connect the flash sale or campaign controls on that page to the existing campaign API if the UI has them. Update docs/admin-integration-status.md and docs/admin-ui-migration-status.md.

PART H: TESTS (real output with test names)
- Pricing engine unit tests: every coupon type, caps, minimum order, free delivery threshold and pincode zones, first-order, usage limits, expiry, product and category restriction, rounding with GST on mixed slabs, discount never above subtotal, no negative totals, and a randomized check that line sums always equal the grand total.
- API integration tests: cart add, update, remove, save for later, stock limits, max quantity, parallel add requests (no duplicates), merge idempotency, coupon apply and remove, auto-removal warning, price-change warning, role isolation (customer A cannot see customer B's cart; admin and partner tokens rejected), coupon rate limiting, wishlist flows, admin coupon CRUD with permission denial and audit entries.
- Mobile unit tests for the cart and wishlist stores (optimistic update, rollback, merge on login) and contract tests against the real API.
- Playwright: admin creates a coupon through the UI, then an API assertion confirms the coupon appears in /coupons/available for a test customer cart; disable it and confirm it disappears. Responsive and font-size checks for the Coupons screen at 1440, 1280 and 1024 (and 1920). Extend the checks to verify button heights, no broken images and no cut-off columns on all converted screens.
- Also run: prisma validate and generate, monorepo lint, the Android export, expo-doctor, the admin build, all earlier tests.
- Mobile device checks are BLOCKED; write exact manual test steps for me (guest cart then login merge, quantity limits, coupon eligible and ineligible, price change warning after editing a price in the admin, wishlist).

PART I: DOCS
docs/api/cart.md, docs/api/pricing.md, docs/api/admin-coupons.md, apps/api/requests/cart.http and admin-coupons.http, updates to planned-endpoints.md, mock-only-behaviors.md and PHASE_STATUS.md.

REPORT AND STOP
docs/reports/phase-11.md with all required sections. Show the report and STOP.