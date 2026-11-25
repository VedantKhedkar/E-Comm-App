PHASE 10: CATALOGUE AND HOMEPAGE CMS APIs (backend only). Phase 09 is approved with gaps (fix them in Part A). Do NOT modify apps/mobile or apps/admin UI. Do NOT build cart, checkout or order endpoints.

RULES (unchanged)
- Node v22.12.0 accepted. Plain JavaScript ES modules, no TypeScript. Express, Prisma 6, Zod. Free open-source libraries only, no unnecessary dependencies.
- Secrets only from apps/api/.env, never printed or committed.
- NEVER run destructive database commands. Tests may delete ONLY rows they created (unique test-run prefix) and must never touch seeded data.
- Do not mark anything PASS unless you actually ran it. Unrunnable items: BLOCKED with the exact error.
- All money is integer paise. The server computes discounts and totals; never trust a client-submitted discount.

PART A: CLOSE PHASE 09 GAPS
1. OTP rules: make schema defaults, code, tests and docs all say the same thing: 6 digits, 5 minute expiry, max 5 attempts, 30 second resend cooldown. Add a migration only if defaults change.
2. Mobile OTP login: phone-otp/verify with purpose LOGIN must issue access and refresh tokens (creating the session) for an existing verified customer. Add it if missing and test it.
3. Email verification: add POST email-verification/request and confirm if missing, using the dev console provider.
4. Partner login: support phone + 4-digit PIN (stored hashed, with lockout) and phone + OTP, matching the mobile UI. Seed PINs for dev partners (dev-only, documented).
5. TOTP: remove any half-built TOTP code or column references. No code path may accept, skip or ignore a TOTP value. Document that 2FA is Phase 16.
6. Add the missing tests: refresh reuse detection revokes the whole family, OTP expiry, OTP attempt exhaustion, resend cooldown, access token expiry, auth-route rate limiting, logout-all, password change invalidating sessions, admin cookie flags (httpOnly, SameSite, secure in production), blocked user cannot refresh.
7. Write docs/api/auth.md, and update docs/api/planned-endpoints.md, docs/mock-only-behaviors.md and PHASE_STATUS.md (use the roadmap order from the Phase 09 prompt).
8. Add a script db:cleanup-expired that deletes only expired OtpCode rows and expired or revoked RefreshToken rows older than 30 days. It must not touch any business data.
9. Verify test cleanup: report row counts of users, otp_codes and refresh_tokens before and after the test run, and remove only leftover rows created by tests.

PART B: DATABASE ADDITIONS (new migration)
Add what is missing: HomepageSection (type enum such as BANNER_CAROUSEL, CATEGORY_ROW, FLASH_SALE, PRODUCT_GRID, AD_STRIP, FEATURED_COLLECTION; title, subtitle, position, isVisible, config Json, startsAt, endsAt), CampaignProduct (campaign, product or variant, optional special price in paise), plus anything needed for brand, specifications (key/value rows), SEO fields, product flags (featured, bestSeller, newArrival), product status (DRAFT, ACTIVE, ARCHIVED) and HSN code with a link to TaxSlab. Add indexes for listing, filter and search queries. Apply to Neon dev with the direct URL and show the output without secrets. Update the seed (idempotent, never deleting anything) to add homepage sections that reproduce the current mobile home layout, and flash sale campaign data.

PART C: IMAGE STORAGE (swappable)
- A StorageProvider interface with a local-disk implementation for development (apps/api/uploads, served as static files with safe headers). Keep it replaceable by S3-compatible or VPS storage later. Uploads directory is gitignored.
- Upload endpoint: multipart via multer, allow only JPEG, PNG and WebP (check magic bytes, not just the extension), max 5 MB, random file names, no SVG. Generate a thumbnail and a medium size with sharp if it installs cleanly; if not, store the original only and report it. Requires admin permission and has its own rate limit.

PART D: PUBLIC CATALOGUE ENDPOINTS (/api/v1, no login needed, responses cached with ETag and Cache-Control)
- GET /home: returns visible, in-schedule homepage sections in order, each with its data resolved (active banners by placement and schedule, categories, flash sale with end time and products, deals, new arrivals, best sellers, ad strips).
- GET /categories (tree) and GET /categories/:slug
- GET /products: filters (category, subcategory, brand, min and max price in paise, rating, in-stock only, discount), sort (relevance, price low to high, price high to low, rating, newest), search q (case-insensitive match on title, brand, SKU, category; weights title higher; document the upgrade path to full-text), pagination (page and limit, max 50), and facet counts for brands and price ranges.
- GET /products/:idOrSlug with variants, images, specifications, tax info, rating summary and stock status per variant (never expose exact stock above a small threshold; return IN_STOCK, LOW_STOCK with count up to 5, or OUT_OF_STOCK).
- GET /products/:id/similar, GET /search/suggestions?q=, GET /brands
- Hidden or soft-deleted, draft and archived products and categories must never appear publicly.

PART E: ADMIN ENDPOINTS (/api/v1/admin, authenticate + requirePermission with the seeded module:action permissions; deny by default)
- Categories: CRUD, parent for subcategories, display order, visibility, image and icon, reorder.
- Products: create, read, update, soft delete, duplicate; variants (own SKU, price, MRP, stock; at least one variant per product), images (upload, reorder, set primary, delete), specifications, SEO fields, flags, status, GST slab and HSN. Bulk actions: set status, delete. List with search, filters, sort, pagination, and stock status filters.
- Validation with Zod using strict schemas (no mass assignment): MRP >= selling price, price and stock non-negative integers, SKU unique (case-insensitive), slug generated and unique, discount percentage COMPUTED by the server. Creating variants with stock writes an initial StockMovement.
- Product CSV export (respecting filters). CSV import is deferred to Phase 13.
- Banners: CRUD, placement, order, schedule, enable and disable, desktop and mobile image, target (product, category, campaign or URL), reorder.
- Homepage sections: list, create, update, reorder, toggle visibility, schedule.
- Campaigns and flash sales: create and edit with end time and products, enable and disable.
- Every admin mutation writes an AuditLog entry (staff id, module, action, entity, entity id, before and after summary, no secrets).

PART F: TESTS (real output only)
Write and run tests for: product list filters, sorting, search ranking, pagination limits and facets against the seeded data; hidden and draft products never public; banner schedule and visibility logic; homepage section ordering and schedule; price validation (MRP below price rejected, negative rejected, client discount ignored); SKU uniqueness; permission denial (a role without catalog permissions cannot create a product; customers cannot call admin endpoints); audit entries created; image upload validation (wrong type, fake extension, too large, SVG rejected); stock status mapping; cache headers; soft delete; category tree. Also run all earlier tests, monorepo lint (cover new files), prisma validate and generate.

PART G: DOCS AND MANUAL TEST FILES
- docs/api/catalog.md and docs/api/admin-catalog.md with every endpoint, params, example requests and responses, error codes.
- docs/api/ui-mapping.md: for each mock service function and admin store action used by the mobile and admin apps, list the matching API endpoint and every field that differs (rupees vs paise, naming, shapes). This prepares Phases 10B and 10C.
- apps/api/requests/catalog.http and admin-catalog.http with ready-made requests.
- Update planned-endpoints.md and mock-only-behaviors.md.

REPORT AND STOP
docs/reports/phase-10.md with the standard sections, Node version, migration and seed output (no secrets), row counts, tests with real output, remaining issues, PASS/FAIL/BLOCKED checklist. Update PHASE_STATUS.md. Show the report and STOP.