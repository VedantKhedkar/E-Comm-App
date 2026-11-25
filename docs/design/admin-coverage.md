# Admin Web Dashboard Screen Coverage Matrix

**Project:** BharatEcommerce  
**Single Source of Truth:** `./StichUiAll/Admin dashboard (web)/`  
**Total Stitch Screens:** 18  
**Audit Date:** 2026-11-16  

---

## 1. Complete 18-Screen Stitch Coverage Table

| # | Stitch Folder Reference | Screen Description & Purpose | Target Next.js Route | Status |
|---|---|---|---|---|
| 1 | `admin_login_bharatmart` | Store Owner Admin Sign In (Email/Password, 2FA security code) | `/login` | **PLANNED** |
| 2 | `admin_dashboard_bharatmart` | Executive Overview (KPIs, revenue charts, orders queue, low-stock alerts) | `/` (and `/dashboard`) | **PLANNED** |
| 3 | `product_catalog_inventory_bharatmart_admin` | Master Product Catalog (Search, category filter, stock badges, pricing table) | `/products` | **PLANNED** |
| 4 | `create_edit_product_bharatmart_admin` | Product Creator / Editor (Title, SKU, MRP, price, multi-variant, image preview) | `/products/new` (and `/products/[id]/edit`) | **PLANNED** |
| 5 | `category_hierarchy_taxonomy_bharatmart_admin` | Catalog Taxonomy (Tree view, subcategories, active counts, add/edit modal) | `/categories` | **PLANNED** |
| 6 | `inventory_stock_management_bharatmart_admin` | Real-time Stock Ledger (SKU tracking, low-stock threshold, restock modal) | `/inventory` | **PLANNED** |
| 7 | `orders_fulfillment_management_bharatmart_admin` | Orders Fulfillment Hub (Order ID, customer, INR total, stage, partner assign) | `/orders` | **PLANNED** |
| 8 | `delivery_partners_fleet_logistics_bharatmart_admin` | Fleet Logistics & Drivers (Active agents, duty status, vehicle, performance) | `/delivery-partners` | **PLANNED** |
| 9 | `customers_management_directory_bharatmart_admin` | Customer Directory (Patron records, phone, orders count, spend, active/block) | `/customers` | **PLANNED** |
| 10 | `banner_management_bharatmart_admin` | Storefront Banners (Carousels, promo strips, reorder, live mobile preview) | `/banners` | **PLANNED** |
| 11 | `create_edit_banner_bharatmart_admin` | Banner Composer (Title, subtitle, target link, image preview, date scheduling) | `/banners/new` (and `/banners/[id]/edit`) | **PLANNED** |
| 12 | `homepage_section_manager_bharatmart_admin` | Homepage Section Manager (Reorder Hero, Deals, Categories, Promo strips) | `/homepage-cms` | **PLANNED** |
| 13 | `coupons_promotions_management_bharatmart_admin` | Promotional Campaigns (Coupon codes, flat/%, min order, usage limits) | `/coupons` | **PLANNED** |
| 14 | `payments_financial_settlements_bharatmart_admin` | Financial Settlements (Gross sales, gateway fees, net payouts, COD ledger) | `/payments` | **PLANNED** |
| 15 | `reports_analytics_hub_bharatmart_admin` | Business Intelligence (Revenue trend, category shares, AOV, acquisition) | `/reports` | **PLANNED** |
| 16 | `customer_reviews_moderation_bharatmart_admin` | Reviews Moderation (Star ratings, review body, photos, approve/reject buttons) | `/reviews` | **PLANNED** |
| 17 | `notification_alerts_composer_bharatmart_admin` | Broadcast Notifications (Title, body, audience segment, deep link selector) | `/notifications` | **PLANNED** |
| 18 | `support_tickets_inbox_bharatmart_admin` | Customer Support Desk (Ticket ID, patron, issue category, priority, reply composer) | `/support` | **PLANNED** |

---

## 2. Requirement Gap Analysis: Covered vs. Uncovered Modules

In accordance with project guidelines, the table below catalogs all required platform modules and marks whether an explicit Stitch reference screen exists:

| Module from Requirements | Status | Stitch Reference Screen | Scope in Phase 06A |
|---|---|---|---|
| **Executive Dashboard & KPIs** | **COVERED** | `admin_dashboard_bharatmart` | Build in Phase 06A (`/`) |
| **Banners & Carousel CMS** | **COVERED** | `banner_management_bharatmart_admin`, `create_edit_banner_bharatmart_admin` | Build in Phase 06A (`/banners`) |
| **Homepage Section CMS** | **COVERED** | `homepage_section_manager_bharatmart_admin` | Build in Phase 06A (`/homepage-cms`) |
| **Category Taxonomy** | **COVERED** | `category_hierarchy_taxonomy_bharatmart_admin` | Build in Phase 06A (`/categories`) |
| **Product Catalog & Variants** | **COVERED** | `product_catalog_inventory_bharatmart_admin`, `create_edit_product_bharatmart_admin` | Build in Phase 06A (`/products`, `/products/new`) |
| **Inventory & Stock Management** | **COVERED** | `inventory_stock_management_bharatmart_admin` | Build in Phase 06A (`/inventory`) |
| **Orders & Fulfillment** | **COVERED** | `orders_fulfillment_management_bharatmart_admin` | Build in Phase 06A (`/orders`) |
| **Returns & Refunds Hub** | **NO STITCH SCREEN** | None (Partly embedded in Order detail fulfillment modal) | *Do NOT build in Phase 06A* |
| **Customers Directory** | **COVERED** | `customers_management_directory_bharatmart_admin` | Build in Phase 06A (`/customers`) |
| **Delivery Partners & Logistics** | **COVERED** | `delivery_partners_fleet_logistics_bharatmart_admin` | Build in Phase 06A (`/delivery-partners`) |
| **Payments & Settlements** | **COVERED** | `payments_financial_settlements_bharatmart_admin` | Build in Phase 06A (`/payments`) |
| **Coupons & Promotions** | **COVERED** | `coupons_promotions_management_bharatmart_admin` | Build in Phase 06A (`/coupons`) |
| **Reports & Business Intelligence** | **COVERED** | `reports_analytics_hub_bharatmart_admin` | Build in Phase 06A (`/reports`) |
| **Reviews Moderation** | **COVERED** | `customer_reviews_moderation_bharatmart_admin` | Build in Phase 06A (`/reviews`) |
| **Notification Broadcast Composer** | **COVERED** | `notification_alerts_composer_bharatmart_admin` | Build in Phase 06A (`/notifications`) |
| **Support Tickets Helpdesk** | **COVERED** | `support_tickets_inbox_bharatmart_admin` | Build in Phase 06A (`/support`) |
| **Content Pages (Legal/Policies CMS)** | **NO STITCH SCREEN** | None | *Do NOT build in Phase 06A* |
| **Delivery & Tax Configuration** | **NO STITCH SCREEN** | None | *Do NOT build in Phase 06A* |
| **Store Branding & Settings** | **NO STITCH SCREEN** | None | *Do NOT build in Phase 06A* |
| **Staff & Sub-Admin RBAC** | **NO STITCH SCREEN** | None | *Do NOT build in Phase 06A* |
| **Audit Logs** | **NO STITCH SCREEN** | None | *Do NOT build in Phase 06A* |

---

## 3. Implementation Rules for Phase 06A
1. Plain JavaScript/JSX only. Strictly **no TypeScript**.
2. Lucide icons only. **No emoji icons**.
3. All currency formatted in Indian Rupees: `₹1,29,999`.
4. Consistent Indian datasets (names, phone numbers, addresses, PIN codes, GSTINs, UTRs).
5. The 5 uncovered modules listed above are **omitted** from Phase 06A.
