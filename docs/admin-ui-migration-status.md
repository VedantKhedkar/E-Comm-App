# Admin UI Migration Status (Design System v2)

**Phase:** 10D  
**Updated:** 2026-11-19  

This document tracks the conversion of all administrative screens from dense, technical Stitch screens to the simplified, human-friendly **Admin Design System v2** standards.

---

## 1. Converted Screens (Phase 10D)

These screens have been fully redesigned to Admin Design System v2 standards: single-column or clean grid layouts, 40px/32px/48px standard buttons, no text under 13px, plain English terminology, responsive collapse below 1100px, and zero page-level horizontal overflow:

| Screen / Route | Status | Key Improvements |
| :--- | :---: | :--- |
| **Login** (`/login`) | **CONVERTED** | 48px submission CTA, 14px body text, technical clutter removed (RSA salted hashes, gateway status pills, UIDAI/GSTN strings), clear error banner, sentence case labels. |
| **Dashboard** (`/dashboard`, `/`) | **CONVERTED** | 4 key metric cards (Total Sales, Orders Today, Low Stock Products, Pending Returns) with honest "-" fallback on failure; "Getting started" setup checklist with live progress; simplified sales trend chart; recent orders and low-stock alerts. |
| **Products List** (`/products`) | **CONVERTED** | Simplified to 6 visible columns with ImageWithFallback; server-side debounced search; 2 quick status filters; min-h-56px rows; unified row actions with MoreMenu; bulk status & delete; export CSV. |
| **Product Create/Edit** (`/products/new`, `/products/[id]/edit`) | **CONVERTED** | Clean single-column layout grouped into intuitive sections (Basic info, Media, Pricing & inventory, Variants, Organization & SEO); sticky bottom save bar; required indicators; inline errors; image dropzone. |
| **Categories** (`/categories`) | **CONVERTED** | Visual tree with clean indented nodes; Add Root Category modal; subcategory inline creators; image/icon upload with fallback; sentence case labels. |
| **Banners List & Form** (`/banners`, `/banners/new`) | **CONVERTED** | Clean DataTable with preview thumbnail; direct active/inactive toggle switch; Add Banner form with single-column layout, image upload, link, and scheduling. |
| **Homepage CMS** (`/homepage-cms`) | **CONVERTED** | Simplified section sequence manager; Move Up / Move Down buttons; visibility toggles; save & publish layout action. |
| **Coupons & Promotions** (`/coupons`) | **CONVERTED** | Clean DataTable (6 visible columns) with real-time `/api/v1/admin/coupons` sync; 4 live KPI StatCards; Create/Edit modal with validation; active toggle switch; duplicate and soft/hard delete with ConfirmDialog; DemoDataBadge removed. |

---

## 2. Low-Value / Jargon Widgets Removed or Moved to Advanced

In accordance with Phase 10D standards, high-density decorative widgets and technical clutter have been removed or simplified:

1. **Top Nav Clutter Removed:**
   - Removed fake server IP indicator (`IN-MUM-10`).
   - Removed decorative "SSL 256-Bit TLS 1.3 Active" badge.
   - Removed mock "Hardware Token 2FA" and "UIDAI Merchant" footer strings from the login page.
   - Removed live telemetry / heuristic load percentages from the top bar.
2. **Dashboard Widgets Simplified:**
   - Replaced complex 8-chart multi-axis analytics with a single clean 7-day revenue trend chart.
   - Removed auto-moderation engine telemetry panel.
   - Replaced multi-layer fulfillment pipeline with 4 clear stat cards and an actionable "Getting started" checklist.
3. **Table Columns Streamlined:**
   - Reduced 11-column product tables to 6 essential columns: Product (Image + Title + SKU), Category, Price, Stock & Status, Last Updated, Actions.
   - Secondary technical data (EAN-13, HSN Code, Tax slab %, Dimensions, Weight) moved to the full edit form.

---

## 3. Legacy Screens (Marked with DemoDataBadge)

All other screens continue to function within the updated shell and global typography. Each features the standard `DemoDataBadge` (`Sample data`) next to its page title to indicate that mock data is shown pending future backend phases:

| Route | Title | Future Integration Phase |
| :--- | :--- | :--- |
| `/inventory` | Inventory & Stock Movements | Phase 13 (*Inventory and Admin Integration*) |
| `/orders` | Order Management & Fulfillment | Phase 12 (*Checkout, Orders, COD*) |
| `/returns` | Returns & Reverse Logistics | Phase 12 (*Checkout, Orders, COD*) |
| `/customers` | Customer Directory & Tiers | Phase 11 & 12 |
| `/delivery-partners` | Delivery Fleet & Zone Management | Phase 14 (*Delivery Management*) |
| `/payments` | Payments & Reconciliation | Phase 17 (*Deployment & Payment Gateway*) |
| `/reports` | Financial & Tax Reports | Phase 13 & 17 |
| `/reviews` | Product Reviews & Moderation | Phase 15 (*Notifications and Support*) |
| `/support` | Customer Support Desk | Phase 15 (*Notifications and Support*) |
| `/notifications` | Push & SMS Notifications | Phase 15 (*Notifications and Support*) |
| `/content-pages` | Legal & Policy Content CMS | Phase 16 (*Security & Optimization*) |
| `/tax-shipping` | Statutory GST & Delivery Zones | Phase 13 (*Inventory and Admin Integration*) |
| `/settings` | Store Settings & Profile | Phase 16 (*Security & Optimization*) |
| `/staff` | Staff Directory & RBAC Roles | Phase 16 (*Security & Optimization*) |
| `/audit-logs` | Security & Compliance Audit Log | Phase 16 (*Security & Optimization*) |
| `/help` | Store Operations Guide & Support | Phase 16 (*Security & Optimization*) |
