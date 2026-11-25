# Admin Coupons API Specification

## 1. Overview
The Admin Coupons API manages promotional campaigns, discount coupons, redemption limits, and usage analytics.
All mutations require administrative authorization and automatically append immutable records to the `AuditLog`.

---

## 2. Authentication & Authorization
* **Base URL**: `/api/v1/admin/coupons`
* **Permission**: `promotions:*` (Store Owner, Admin, Marketing Staff).
* **Token**: Bearer JWT in `Authorization` header (`Authorization: Bearer <adminToken>`).

---

## 3. Endpoints

### 3.1 `GET /api/v1/admin/coupons`
List all coupons with optional search query, status filter, type filter, and pagination.
* **Query Parameters:**
  * `search` (optional string): Case-insensitive match on code or description.
  * `status` (optional `ACTIVE` | `INACTIVE` | `EXPIRED`).
  * `type` (optional `PERCENTAGE` | `FLAT` | `FREE_DELIVERY`).
  * `page` (optional integer, default 1).
  * `limit` (optional integer, default 20, max 100).

### 3.2 `GET /api/v1/admin/coupons/stats`
Returns aggregated coupon KPIs:
* Total coupons configured
* Active coupons count
* Total redemptions claimed
* Total discount paise passed to customers

### 3.3 `GET /api/v1/admin/coupons/:id`
Retrieves a single coupon by ID including category and product eligibility join lists.

### 3.4 `POST /api/v1/admin/coupons`
Creates a new coupon.
* **Payload:**
```json
{
  "code": "SUMMER30",
  "description": "30% off summer essentials",
  "discountType": "PERCENTAGE",
  "discountValue": 30,
  "maxDiscountPaise": 60000,
  "minOrderValuePaise": 199900,
  "totalUsageLimit": 5000,
  "perUserLimit": 1,
  "firstOrderOnly": false,
  "validFrom": "2026-06-01T00:00:00.000Z",
  "validTo": "2026-08-31T23:59:59.000Z",
  "terms": "Valid only once per user."
}
```

### 3.5 `PUT /api/v1/admin/coupons/:id`
Updates an existing coupon's terms, caps, or validity period.

### 3.6 `PATCH /api/v1/admin/coupons/:id/toggle`
Toggles active state (`{ "isActive": true | false }`).

### 3.7 `POST /api/v1/admin/coupons/:id/duplicate`
Duplicates a coupon configuration under a new unique code (`{ "code": "SUMMER30_COPY" }`).

### 3.8 `DELETE /api/v1/admin/coupons/:id`
Safely deletes a coupon. If the coupon has recorded order redemptions, it is soft-deleted (`deletedAt = now()`) to maintain accounting and audit integrity; otherwise, it is hard-deleted.
