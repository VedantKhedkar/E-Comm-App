# BharatEcommerce — Draft Database Entities & Schema Dictionary

This document drafts the relational database entities, attributes, data types, and foreign key relationships derived from the current frontend mock datasets. This serves as the blueprint for the upcoming PostgreSQL / Prisma migration.

---

## 1. Entity-Relationship Overview

```
[User] ──< [Address]
  │
  ├──< [Order] ──< [OrderItem] >── [Product] >── [ProductVariant]
  │      │                            │
  │      ├──< [PaymentTransaction]     └──> [Category]
  │      │
  │      └──< [ReturnRequest]
  │
  ├──< [ProductReview] >── [Product]
  │
  └──< [CartItem] >── [Product]

[Staff] ──< [AuditLog]
[Coupon]
[Banner]
[HomepageSection]
[DeliveryPartner]
[ContentPage]
[StoreSettings]
```

---

## 2. Entity Dictionaries

### 2.1 User (Customer Account)
| Field | Type | Modifiers | Description |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(36)` | PK | Unique user identifier (`usr_in_88291`). |
| `phone` | `VARCHAR(15)` | UNIQUE, NOT NULL | Customer primary 10-digit mobile number with +91 country code. |
| `name` | `VARCHAR(100)` | NULL | Customer full legal name. |
| `email` | `VARCHAR(255)` | NULL | Customer email address. |
| `avatar_url` | `VARCHAR(500)` | NULL | Profile image URL. |
| `membership_tier` | `VARCHAR(50)` | DEFAULT 'Standard' | Loyalty tier (`Standard`, `Bharat Club Elite`). |
| `reward_coins` | `INT` | DEFAULT 0 | Accrued Bharat loyalty reward balance. |
| `is_active` | `BOOLEAN` | DEFAULT TRUE | Account operational status. |
| `created_at` | `TIMESTAMPTZ` | DEFAULT NOW() | Registration timestamp. |
| `updated_at` | `TIMESTAMPTZ` | DEFAULT NOW() | Last modification timestamp. |

### 2.2 Address
| Field | Type | Modifiers | Description |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(36)` | PK | Unique address identifier (`addr_01`). |
| `user_id` | `VARCHAR(36)` | FK -> `User.id` | Owner customer ID. |
| `type` | `VARCHAR(20)` | DEFAULT 'Home' | `Home`, `Work`, `Other`. |
| `is_default` | `BOOLEAN` | DEFAULT FALSE | Default dispatch address flag. |
| `full_name` | `VARCHAR(100)` | NOT NULL | Recipient person name. |
| `phone` | `VARCHAR(15)` | NOT NULL | Delivery contact phone number. |
| `line1` | `VARCHAR(255)` | NOT NULL | House/flat number, building, apartment. |
| `landmark` | `VARCHAR(255)` | NULL | Nearby recognizable landmark. |
| `city` | `VARCHAR(100)` | NOT NULL | City / district. |
| `state` | `VARCHAR(100)` | NOT NULL | Indian State / Union Territory. |
| `pincode` | `VARCHAR(6)` | NOT NULL | 6-digit postal code. |

### 2.3 Category
| Field | Type | Modifiers | Description |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(50)` | PK | Category identifier (`cat-ethnic-wear`). |
| `parent_id` | `VARCHAR(50)` | FK -> `Category.id`, NULL | Parent category for multi-level taxonomy. |
| `name` | `VARCHAR(100)` | NOT NULL | Category display name (`Ethnic & Handloom`). |
| `slug` | `VARCHAR(100)` | UNIQUE, NOT NULL | URL-friendly slug (`ethnic-handloom`). |
| `description` | `TEXT` | NULL | Category summary. |
| `icon_name` | `VARCHAR(50)` | NULL | Lucide icon identifier. |
| `image_url` | `VARCHAR(500)` | NULL | Category tile banner image. |
| `display_order`| `INT` | DEFAULT 0 | Sorting sequence in storefront navigation. |
| `is_active` | `BOOLEAN` | DEFAULT TRUE | Active storefront visibility flag. |

### 2.4 Product
| Field | Type | Modifiers | Description |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(50)` | PK | Product ID (`prod-001`). |
| `sku` | `VARCHAR(50)` | UNIQUE, NOT NULL | Master Stock Keeping Unit (`BHT-SILK-001`). |
| `name` | `VARCHAR(255)` | NOT NULL | Product title. |
| `slug` | `VARCHAR(255)` | UNIQUE, NOT NULL | SEO URL slug. |
| `category_id` | `VARCHAR(50)` | FK -> `Category.id` | Primary category. |
| `brand` | `VARCHAR(100)` | NOT NULL | Brand / Artisan name (`Bharat Weaves`). |
| `description` | `TEXT` | NOT NULL | Full product markdown description. |
| `mrp` | `DECIMAL(10,2)`| NOT NULL | Maximum Retail Price inclusive of taxes. |
| `price` | `DECIMAL(10,2)`| NOT NULL | Selling price offered on store. |
| `stock` | `INT` | NOT NULL, DEFAULT 0 | Current inventory quantity. |
| `low_stock_threshold` | `INT` | DEFAULT 5 | Low inventory notification trigger. |
| `gst_slab` | `DECIMAL(4,2)` | NOT NULL | Statutory GST rate (`0`, `0.25`, `3`, `5`, `18`, `40`). |
| `hsn_code` | `VARCHAR(10)` | NOT NULL | 4-8 digit Harmonized System of Nomenclature code. |
| `rating` | `DECIMAL(2,1)` | DEFAULT 0.0 | Aggregated customer review score. |
| `review_count`| `INT` | DEFAULT 0 | Total number of approved reviews. |
| `images` | `JSONB` | NOT NULL | Array of hosted image URLs (`["https://..."]`). |
| `specifications` | `JSONB` | NULL | Key-value technical attributes (`[{"key":"Material","value":"Silk"}]`). |
| `meta_title` | `VARCHAR(255)` | NULL | Search engine title tag. |
| `meta_description`| `TEXT` | NULL | Meta description snippet. |
| `is_active` | `BOOLEAN` | DEFAULT TRUE | Published status flag. |
| `created_at` | `TIMESTAMPTZ` | DEFAULT NOW() | Creation timestamp. |

### 2.5 Order
| Field | Type | Modifiers | Description |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(50)` | PK | Order identifier (`ORD-2026-9921`). |
| `customer_id` | `VARCHAR(36)` | FK -> `User.id` | Buyer customer ID. |
| `status` | `VARCHAR(30)` | NOT NULL | `PENDING`, `CONFIRMED`, `PROCESSING`, `SHIPPED`, `OUT_FOR_DELIVERY`, `DELIVERED`, `CANCELLED`. |
| `payment_status`| `VARCHAR(30)` | NOT NULL | `PENDING`, `PAID`, `FAILED`, `REFUNDED`. |
| `payment_method`| `VARCHAR(30)` | NOT NULL | `UPI`, `CARD`, `NET_BANKING`, `COD`. |
| `subtotal` | `DECIMAL(10,2)`| NOT NULL | Sum of product prices before discounts. |
| `discount_amount`| `DECIMAL(10,2)`| DEFAULT 0.00 | Total discount applied (catalog + coupon). |
| `coupon_code` | `VARCHAR(30)` | NULL | Applied coupon code. |
| `shipping_fee`| `DECIMAL(10,2)`| DEFAULT 0.00 | Delivery charge. |
| `total_gst` | `DECIMAL(10,2)`| NOT NULL | Total embedded GST collected. |
| `total_amount`| `DECIMAL(10,2)`| NOT NULL | Final net payable amount. |
| `shipping_address`| `JSONB` | NOT NULL | Snapshot of customer address at order time. |
| `delivery_partner_id`| `VARCHAR(50)` | FK -> `DeliveryPartner.id`, NULL | Assigned courier carrier. |
| `tracking_number`| `VARCHAR(100)` | NULL | Carrier AWB tracking number. |
| `delivery_otp`| `VARCHAR(6)` | NULL | Secure 4-6 digit handover verification code. |
| `created_at` | `TIMESTAMPTZ` | DEFAULT NOW() | Order placement timestamp. |

### 2.6 OrderItem
| Field | Type | Modifiers | Description |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(36)` | PK | Unique order item ID. |
| `order_id` | `VARCHAR(50)` | FK -> `Order.id` | Parent order reference. |
| `product_id` | `VARCHAR(50)` | FK -> `Product.id` | Product reference. |
| `product_name`| `VARCHAR(255)` | NOT NULL | Historic product title snapshot. |
| `sku` | `VARCHAR(50)` | NOT NULL | Product SKU snapshot. |
| `quantity` | `INT` | NOT NULL | Quantity ordered. |
| `unit_price` | `DECIMAL(10,2)`| NOT NULL | Price per unit at purchase. |
| `gst_rate` | `DECIMAL(4,2)` | NOT NULL | Applicable GST slab at order time. |
| `gst_amount` | `DECIMAL(10,2)`| NOT NULL | Computed tax share for this item. |
| `total_price` | `DECIMAL(10,2)`| NOT NULL | `quantity * unit_price`. |

### 2.7 ReturnRequest
| Field | Type | Modifiers | Description |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(50)` | PK | Return reference (`RET-2026-104`). |
| `order_id` | `VARCHAR(50)` | FK -> `Order.id` | Original order reference. |
| `customer_id` | `VARCHAR(36)` | FK -> `User.id` | Customer requesting return. |
| `status` | `VARCHAR(30)` | NOT NULL | `Requested`, `Approved`, `Pickup Scheduled`, `Received`, `Refunded`, `Rejected`. |
| `reason` | `VARCHAR(255)` | NOT NULL | Return categorization reason. |
| `comments` | `TEXT` | NULL | Customer remarks. |
| `photo_urls` | `JSONB` | NULL | Array of uploaded defect photo URLs. |
| `rejection_reason`| `TEXT` | NULL | Justification if rejected by admin. |
| `delivery_partner_id`| `VARCHAR(50)` | NULL | Assigned reverse courier. |
| `pickup_date` | `DATE` | NULL | Scheduled courier pickup date. |
| `pickup_otp` | `VARCHAR(6)` | NULL | Handover verification OTP. |
| `refund_amount`| `DECIMAL(10,2)`| NOT NULL | Refundable value. |
| `created_at` | `TIMESTAMPTZ` | DEFAULT NOW() | Request submission timestamp. |

### 2.8 Coupon
| Field | Type | Modifiers | Description |
| :--- | :--- | :--- | :--- |
| `code` | `VARCHAR(30)` | PK | Promo voucher code (`BHARAT10`). |
| `discount_type`| `VARCHAR(20)` | NOT NULL | `PERCENTAGE` or `FLAT`. |
| `discount_value`| `DECIMAL(10,2)`| NOT NULL | Percentage rate or flat currency off. |
| `min_order_value`| `DECIMAL(10,2)`| DEFAULT 0.00 | Minimum cart gross value required. |
| `max_discount`| `DECIMAL(10,2)`| NULL | Maximum capping for percentage discounts. |
| `valid_from` | `TIMESTAMPTZ` | NOT NULL | Promotion start timestamp. |
| `valid_to` | `TIMESTAMPTZ` | NOT NULL | Promotion expiration timestamp. |
| `usage_limit` | `INT` | NULL | Maximum platform-wide redemptions. |
| `times_used` | `INT` | DEFAULT 0 | Count of successful redemptions. |
| `is_active` | `BOOLEAN` | DEFAULT TRUE | Active toggle. |

### 2.9 Banner
| Field | Type | Modifiers | Description |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(50)` | PK | Banner reference (`banner-01`). |
| `title` | `VARCHAR(255)` | NOT NULL | Marketing headline. |
| `subtitle` | `VARCHAR(255)` | NULL | Supporting promotional callout. |
| `image_url` | `VARCHAR(500)` | NOT NULL | CDN banner graphic URL. |
| `target_url` | `VARCHAR(500)` | NOT NULL | Deep link or category route. |
| `position` | `VARCHAR(50)` | DEFAULT 'Home Hero' | Display slot in storefront. |
| `status` | `VARCHAR(20)` | DEFAULT 'Active' | `Active`, `Scheduled`, `Paused`, `Expired`. |
| `priority` | `INT` | DEFAULT 1 | Display sequence order. |
| `start_date` | `TIMESTAMPTZ` | NULL | Activation date. |
| `end_date` | `TIMESTAMPTZ` | NULL | Expiry date. |

### 2.10 Staff & Role
| Field | Type | Modifiers | Description |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(50)` | PK | Staff identifier (`stf-01`). |
| `name` | `VARCHAR(100)` | NOT NULL | Employee full name. |
| `email` | `VARCHAR(255)` | UNIQUE, NOT NULL | Corporate login email. |
| `phone` | `VARCHAR(15)` | NOT NULL | Two-factor verification phone. |
| `password_hash`| `VARCHAR(255)` | NOT NULL | Argon2id / bcrypt password hash. |
| `role` | `VARCHAR(50)` | NOT NULL | `Store Owner`, `Store Manager`, `Catalog Manager`, `Support Lead`, `Accounts Exec`. |
| `permissions` | `JSONB` | NOT NULL | Specific granted scopes array (`["catalog:write", ...]`). |
| `status` | `VARCHAR(20)` | DEFAULT 'Active' | `Active`, `Suspended`. |
| `last_login` | `TIMESTAMPTZ` | NULL | Recent portal access timestamp. |

### 2.11 AuditLog
| Field | Type | Modifiers | Description |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(50)` | PK | Log reference (`log-01`). |
| `timestamp` | `TIMESTAMPTZ` | DEFAULT NOW() | Occurrence timestamp. |
| `actor_name` | `VARCHAR(100)` | NOT NULL | User or staff name. |
| `actor_email`| `VARCHAR(255)` | NOT NULL | Identity email. |
| `action` | `VARCHAR(100)` | NOT NULL | Operational verb (`PRODUCT_UPDATED`, `REFUND_ISSUED`). |
| `module` | `VARCHAR(50)` | NOT NULL | Domain area (`Catalog`, `Orders`, `Settings`). |
| `ip_address` | `VARCHAR(45)` | NOT NULL | Client IPv4 or IPv6. |
| `user_agent` | `VARCHAR(255)` | NULL | Browser / device client string. |
| `details` | `TEXT` | NOT NULL | Human-readable explanation of change. |
