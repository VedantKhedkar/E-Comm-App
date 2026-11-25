# BharatEcommerce — Database Schema Specification

This document provides the formal architectural specification of the normalized PostgreSQL database schema implemented via Prisma ORM for the BharatEcommerce platform.

---

## 1. Entity-Relationship Diagram (Mermaid)

```mermaid
erDiagram
  ROLE ||--o{ ROLE_PERMISSION : has
  PERMISSION ||--o{ ROLE_PERMISSION : grants
  ROLE ||--o{ USER : assigned_to

  USER ||--o{ ADDRESS : has
  USER ||--o| STAFF_PROFILE : manages
  USER ||--o{ CART_ITEM : owns
  USER ||--o{ WISHLIST_ITEM : saves
  USER ||--o{ ORDER : places
  USER ||--o{ RETURN_REQUEST : files
  USER ||--o{ REVIEW : writes
  USER ||--o{ SUPPORT_TICKET : creates
  USER ||--o{ TICKET_MESSAGE : sends
  USER ||--o{ NOTIFICATION : receives
  USER ||--o{ COUPON_USAGE : redeems
  USER ||--o{ AUDIT_LOG : triggers

  CATEGORY ||--o{ CATEGORY : subcategories
  CATEGORY ||--o{ PRODUCT : contains

  PRODUCT ||--o{ PRODUCT_IMAGE : displays
  PRODUCT ||--o{ PRODUCT_VARIANT : offers
  PRODUCT ||--o{ INVENTORY : stocks
  PRODUCT ||--o{ STOCK_MOVEMENT : tracks
  PRODUCT ||--o{ ORDER_ITEM : ordered_as
  PRODUCT ||--o{ CART_ITEM : added_to
  PRODUCT ||--o{ WISHLIST_ITEM : wishlisted_in
  PRODUCT ||--o{ REVIEW : reviewed_by

  PRODUCT_VARIANT ||--o| INVENTORY : variant_stock
  PRODUCT_VARIANT ||--o{ ORDER_ITEM : variant_ordered
  PRODUCT_VARIANT ||--o{ STOCK_MOVEMENT : variant_movement

  BANNER ||--o{ CAMPAIGN : promotes

  COUPON ||--o{ COUPON_USAGE : tracked_in
  COUPON ||--o{ ORDER : applied_to

  ORDER ||--o{ ORDER_ITEM : contains
  ORDER ||--o{ ORDER_STATUS_HISTORY : logs
  ORDER ||--o{ PAYMENT : paid_via
  ORDER ||--o{ RETURN_REQUEST : returned_in
  ORDER ||--o{ DELIVERY_ASSIGNMENT : dispatched_in

  PAYMENT ||--o{ REFUND : refunded_by

  DELIVERY_PARTNER ||--o{ ORDER : delivers
  DELIVERY_PARTNER ||--o{ DELIVERY_ASSIGNMENT : assigned
  DELIVERY_PARTNER ||--o{ RETURN_REQUEST : reverse_pickups

  DELIVERY_ASSIGNMENT ||--o{ DELIVERY_HISTORY : tracks

  SUPPORT_TICKET ||--o{ TICKET_MESSAGE : threads
```

---

## 2. Key Architectural Design Decisions

### 2.1 Integer Money Fields (Paise Representation)
- All monetary columns (`pricePaise`, `mrpPaise`, `subtotalPaise`, `discountPaise`, `shippingFeePaise`, `totalPaise`, `refundAmountPaise`, etc.) are modeled as 32-bit integers in paise (`1 INR = 100 paise`).
- **Rationale:** Prevents IEEE 754 binary floating-point rounding errors (e.g. `0.1 + 0.2 !== 0.3`) in financial transactions, tax apportionments, and audit reconciliation.
- **Conversion Boundary:** Floating point inputs from clients are rounded to nearest integer paise at the API validation boundary (`rupeesToPaise`), and converted to formatted strings (`formatINR`) or two-decimal numbers on egress.

### 2.2 Immutable Order & OrderItem Snapshots
- `Order` and `OrderItem` store deep snapshots of prices, product titles, variant titles, SKUs, and applicable GST rates at the instant of order confirmation.
- **Rationale:** Future catalog price adjustments, product renames, or tax slab changes will never alter historic legal tax invoices or financial records.

### 2.3 Post-September 2025 GST Reform Alignment
- India's 2025 GST overhaul removed 12% and 28% slabs.
- GST rates in `Product`, `OrderItem`, and `TaxSlab` are data-driven decimals (`0.00`, `0.25`, `3.00`, `5.00`, `18.00`, `40.00`).
- Calculations extract embedded CGST and SGST using statutory reverse math (`taxableValue = mrp / (1 + rate)`).

### 2.4 Soft Deletes vs. Hard Cascades
- `deletedAt` timestamps are implemented on `User`, `Category`, and `Product`.
- Inactive or discontinued catalog items remain in the database with `deletedAt` populated to preserve relational integrity with historical `Order`, `OrderItem`, and `Review` records.
- Ephemeral records (`CartItem`, `WishlistItem`, `ProductImage`) employ cascade deletes (`onDelete: Cascade`).

### 2.5 Role-Based Access Control (RBAC)
- Normalized permission matrix linking `Role` and `Permission` via `RolePermission`.
- Built-in system roles (`STORE_OWNER`, `STORE_MANAGER`, `CATALOG_MANAGER`, `SUPPORT_LEAD`, `ACCOUNTS_EXEC`, `CUSTOMER`, `DELIVERY_PARTNER`).
- `StaffProfile` links 1:1 with `User` to track organizational attributes (`employeeId`, `department`, `lastLoginAt`).

### 2.6 Dual-URL Neon PostgreSQL Connection Architecture
- `DATABASE_URL`: Pooled connection string with connection pooling enabled (`-pooler` endpoint) for high-concurrency runtime queries via Express.
- `DIRECT_URL`: Direct unpooled connection string without pgBouncer for schema migrations (`prisma migrate`), ensuring DDL statements and advisory locks execute without transaction pooling restrictions.
- **Zero Neon-Specific SQL:** No Neon-proprietary extensions or custom SQL dialects are used; standard ANSI SQL and PostgreSQL primitives guarantee seamless migration to self-hosted PostgreSQL VPS.

---

## 3. Database Indexes & Query Optimizations

| Table | Index Columns | Query Purpose |
| :--- | :--- | :--- |
| `products` | `[sku]`, `[slug]` | Fast lookup by SKU and SEO slug URL |
| `products` | `[categoryId]`, `[isActive]`, `[pricePaise]` | PLP catalog filtering, category rails, price range sorting |
| `orders` | `[orderNumber]` | Unique lookup for customer receipt & tracking |
| `orders` | `[customerId]`, `[createdAt]` | Customer order history pagination |
| `orders` | `[status]`, `[paymentStatus]` | Admin order fulfillment filtering and metrics |
| `inventory` | `[productId]`, `[variantId]` | Real-time stock reservation and availability checks |
| `audit_logs` | `[module]`, `[action]`, `[createdAt]` | Security log timeline querying and filter bars |
| `addresses` | `[userId]`, `[pincode]` | Customer checkout address lookup and delivery zone resolution |
