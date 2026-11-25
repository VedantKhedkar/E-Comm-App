# BharatEcommerce Admin App Integration Status

This document catalogs the integration status of all modules within the BharatEcommerce Admin Portal (`apps/admin`) following **Phase 10B: Connect Admin App to Real API**.

## 1. Overview & Architecture

- **Frontend Client:** Next.js (App Router, Plain JavaScript ES modules, Tailwind CSS)
- **API Boundary:** `apps/admin/src/lib/api/` (Client fetch wrapper with 15s timeout, cookie credentials, normalized errors, in-memory tokens, single-flight 401 refresh mutex, and bidirectional data mappers between UI decimal rupees and backend integer paise).
- **Security & RBAC:** Session restoration on mount via `POST /api/v1/auth/refresh` and `GET /api/v1/auth/me`. Route guard protects `(admin)` layout with 403 Access Denied screen upon missing permissions.
- **Data Policy:** Modules not yet wired to live APIs remain on their functional in-memory/localStorage stores to ensure zero disruption to administrative workflows.

---

## 2. Integration Matrix

| Module | Route(s) | Status | Backing API Endpoint(s) | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Authentication & RBAC** | `/login`, `(admin)/*` | **CONNECTED** | `POST /api/v1/auth/admin/login`<br>`POST /api/v1/auth/refresh`<br>`GET /api/v1/auth/me`<br>`POST /api/v1/auth/logout` | Real session tokens, 401 auto-retry, account lock handling (423), rate limiting (429), and role-based route guard. |
| **Categories & Hierarchy** | `/categories` | **CONNECTED** | `GET /api/v1/admin/categories`<br>`POST /api/v1/admin/categories`<br>`GET /api/v1/admin/categories/:id`<br>`PUT /api/v1/admin/categories/:id`<br>`DELETE /api/v1/admin/categories/:id`<br>`POST /api/v1/admin/categories/reorder` | Full CRUD, tree hierarchy inspection, reordering, soft-delete, and slug uniqueness validation. |
| **Product Catalog** | `/products`<br>`/products/new`<br>`/products/[id]/edit` | **CONNECTED** | `GET /api/v1/admin/products`<br>`POST /api/v1/admin/products`<br>`GET /api/v1/admin/products/:id`<br>`PUT /api/v1/admin/products/:id`<br>`DELETE /api/v1/admin/products/:id`<br>`POST /api/v1/admin/products/:id/duplicate`<br>`POST /api/v1/admin/products/bulk-status`<br>`POST /api/v1/admin/products/bulk-delete`<br>`GET /api/v1/admin/products/export`<br>`POST /api/v1/admin/uploads` | Real server pagination, filtering by category/status, variant & image creation, multipart file upload, CSV export with formula neutralization, and client/server validation mapping. |
| **Banners & Promotions** | `/banners`<br>`/banners/new` | **CONNECTED** | `GET /api/v1/admin/banners`<br>`POST /api/v1/admin/banners`<br>`PUT /api/v1/admin/banners/:id`<br>`PATCH /api/v1/admin/banners/:id/status`<br>`POST /api/v1/admin/banners/reorder`<br>`DELETE /api/v1/admin/banners/:id` | Promotional campaigns, responsive desktop/mobile asset uploads, live status toggling, and slot priority. |
| **Homepage Section CMS** | `/homepage-cms` | **CONNECTED** | `GET /api/v1/admin/homepage-sections`<br>`POST /api/v1/admin/homepage-sections`<br>`PUT /api/v1/admin/homepage-sections/:id`<br>`PATCH /api/v1/admin/homepage-sections/:id/visibility`<br>`POST /api/v1/admin/homepage-sections/reorder`<br>`DELETE /api/v1/admin/homepage-sections/:id`<br>`GET /api/v1/admin/campaigns`<br>`POST /api/v1/admin/campaigns` | Dynamic homepage block layout manager, visibility toggles, slot sequence reordering, and flash sale campaign linkage. |
| **Dashboard & Analytics** | `/dashboard`, `/` | **MOCK** | `GET /api/v1/admin/ping` (auth ping) | Aggregates store telemetry; will connect to backend analytical endpoints in Phase 13/16. |
| **Inventory & Stock** | `/inventory` | **MOCK** | Scheduled for Phase 13 | Multi-hub inventory, stock adjustments, and low-stock alerts. |
| **Orders Management** | `/orders` | **MOCK** | Scheduled for Phase 12 | Order status workflows, tracking numbers, customer invoices. |
| **Returns & Reverse Logistics** | `/returns` | **MOCK** | Scheduled for Phase 12 | Return authorization, reverse courier dispatch, refund issuing. |
| **Customer Directory** | `/customers` | **MOCK** | Scheduled for Phase 13 | Customer profiles, order history, lifetime value metrics. |
| **Delivery Fleet** | `/delivery-partners` | **MOCK** | Scheduled for Phase 14 | Rider onboarding, PIN & OTP verification, order assignment. |
| **Coupons & Promotions** | `/coupons` | **CONNECTED** | `GET /api/v1/admin/coupons`<br>`POST /api/v1/admin/coupons`<br>`GET /api/v1/admin/coupons/stats`<br>`GET /api/v1/admin/coupons/:id`<br>`PUT /api/v1/admin/coupons/:id`<br>`PATCH /api/v1/admin/coupons/:id/toggle`<br>`POST /api/v1/admin/coupons/:id/duplicate`<br>`DELETE /api/v1/admin/coupons/:id` | Full campaign CRUD, percentage caps, minimum order values, per-user limits, live toggle, duplicate, soft/hard delete, usage stats, and audit log tracking. |
| **Payments & Settlements** | `/payments` | **MOCK** | Scheduled for Phase 12 / Gateway | Payment gateways, payout schedules, COD reconciliations. |
| **Reports & Analytics** | `/reports` | **MOCK** | Scheduled for Phase 16 | Financial audits, sales reports, tax statements. |
| **Customer Reviews** | `/reviews` | **MOCK** | Scheduled for Phase 11 | Review moderation, photo verification, sentiment scoring. |
| **Support Helpdesk** | `/support` | **MOCK** | Scheduled for Phase 15 | Customer ticket resolution, live chat history, agent escalation. |
| **Broadcast Notifications** | `/notifications` | **MOCK** | Scheduled for Phase 15 | Push alerts, WhatsApp/SMS marketing campaigns. |
| **Content & Policy Pages** | `/content-pages` | **MOCK** | Scheduled for Phase 13 | Legal terms, privacy policy, grievance redressal pages. |
| **Delivery & Tax Settings** | `/tax-shipping` | **MOCK** | Scheduled for Phase 13 | GST slabs (0%, 5%, 18%, 40%), delivery zones, COD thresholds. |
| **Store Settings** | `/settings` | **MOCK** | Scheduled for Phase 13 | Organization profile, GSTIN/CIN records, contact details. |
| **Staff & Roles** | `/staff` | **MOCK** | Scheduled for Phase 13 | Staff creation, role assignments, custom permission matrix. |
| **Audit Logs Viewer** | `/audit-logs` | **MOCK** | Scheduled for Phase 13 | System activity auditing (backend records automatically via Prisma). |

---

## 3. Security & Compliance Notes

1. **Paise Boundary Rule:** The backend strictly stores and validates all monetary values in integer paise. The frontend admin displays and accepts values in decimal rupees. Currency conversion is enforced exclusively at `apps/admin/src/lib/api/mappers.js`.
2. **Formula Injection Neutralization:** Products exported via `GET /api/v1/admin/products/export` prefix sensitive spreadsheet formula triggers (`=`, `+`, `-`, `@`, `\t`, `\r`) with single quotes to protect staff spreadsheets from remote code execution.
3. **Credentials & Secrets:** Zero secrets or database connection strings are exposed in frontend bundles or logs. API access relies on in-memory access tokens with httpOnly cookie-based refresh tokens.
