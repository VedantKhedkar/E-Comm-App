# BharatEcommerce — Planned REST API Specification

This document defines the complete backend API specification required to replace frontend mock data and services. Endpoints are grouped by domain module with HTTP method, URI path, authorized caller roles, request payloads, and response contracts.

---

## 1. Authentication & User Profile (`/auth`, `/users`) — **IMPLEMENTED (Phase 09)**

All authentication endpoints have been implemented in `apps/api/src/modules/auth/` with strict Zod validation, bcrypt (cost 12), HS256-pinned JWTs (15m access / 30d refresh), CSPRNG 6-digit OTPs with rate limits, account lockout (5 failed attempts / 15m), refresh token rotation with family reuse revocation, full RBAC middleware, and zero-secret audit logging.

### 1.1 Customer Registration
- **Method / Path:** `POST /api/v1/auth/register` — **IMPLEMENTED**
- **Caller Roles:** Public
- **Request Body:** `{ "phone": "+919820123456", "name": "Aditya Sharma", "email": "aditya@example.com", "password": "StrongPassword123!" }`
- **Response Shape (201 Created):** `{ "success": true, "data": { "accessToken", "refreshToken", "expiresIn": 900, "user": { ... } } }`

### 1.2 Request Phone OTP
- **Method / Path:** `POST /api/v1/auth/phone-otp/request` — **IMPLEMENTED**
- **Caller Roles:** Public
- **Request Body:** `{ "phone": "+919820123456", "purpose": "LOGIN" | "REGISTER" | "VERIFICATION" }`
- **Response Shape (200 OK):** `{ "success": true, "data": { "message": "OTP sent successfully to +919820123456", "expiresInSeconds": 300, "resendAvailableAt": "..." } }`

### 1.3 Verify Phone OTP & Issue Session
- **Method / Path:** `POST /api/v1/auth/phone-otp/verify` — **IMPLEMENTED**
- **Caller Roles:** Public
- **Request Body:** `{ "phone": "+919820123456", "code": "123456", "purpose": "LOGIN" | "REGISTER" | "VERIFICATION" }`
- **Response Shape (200 OK):** `{ "success": true, "data": { "accessToken", "refreshToken", "expiresIn": 900, "user": { ... } } }`

### 1.4 Customer Login (Password)
- **Method / Path:** `POST /api/v1/auth/login` — **IMPLEMENTED**
- **Caller Roles:** Public
- **Request Body:** `{ "identifier": "aditya@example.com" | "+919820123456", "password": "Password123!" }`
- **Response Shape (200 OK):** `{ "success": true, "data": { "accessToken", "refreshToken", "expiresIn": 900, "user": { ... } } }`

### 1.5 Admin & Staff Login
- **Method / Path:** `POST /api/v1/auth/admin/login` — **IMPLEMENTED**
- **Caller Roles:** Public
- **Request Body:** `{ "email": "rajesh.admin@bharatecommerce.in", "password": "DevPassword123!", "clientType": "web" }`
- **Response Shape (200 OK):** Sets `httpOnly` cookie (`bharat_admin_refresh`) + returns `{ "success": true, "data": { "accessToken", "refreshToken", "expiresIn": 900, "user": { "role": "STORE_OWNER", "permissions": ["*"] } } }`

### 1.6 Delivery Partner Login
- **Method / Path:** `POST /api/v1/auth/partner/login` — **IMPLEMENTED**
- **Caller Roles:** Public
- **Request Body:** `{ "phone": "+919811122201", "password": "DevPassword123!" }`
- **Response Shape (200 OK):** `{ "success": true, "data": { "accessToken", "refreshToken", "expiresIn": 900, "user": { "role": "DELIVERY_PARTNER" } } }`

### 1.7 Session Token Refresh (Rotation)
- **Method / Path:** `POST /api/v1/auth/refresh` — **IMPLEMENTED**
- **Caller Roles:** Public (with valid refresh token in body or cookie)
- **Request Body:** `{ "refreshToken": "..." }` (or cookie)
- **Response Shape (200 OK):** Returns fresh access token + newly rotated refresh token. Revokes entire token family if reuse detected.

### 1.8 Logout & Logout All
- **Method / Path:** `POST /api/v1/auth/logout` & `POST /api/v1/auth/logout-all` — **IMPLEMENTED**
- **Caller Roles:** Authenticated
- **Response Shape (200 OK):** Revokes single refresh token or all active sessions for user.

### 1.9 Password Reset Flow
- **Method / Path:** `POST /api/v1/auth/password/forgot`, `POST /api/v1/auth/password/reset`, `POST /api/v1/auth/password/change` — **IMPLEMENTED**
- **Caller Roles:** Public for forgot/reset; Authenticated for change.
- **Security:** Password changes invalidate all active refresh tokens and bump `passwordChangedAt`.

### 1.10 Current User Identity
- **Method / Path:** `GET /api/v1/auth/me` — **IMPLEMENTED**
- **Caller Roles:** Authenticated (`CUSTOMER`, staff roles, `DELIVERY_PARTNER`)
- **Response Shape (200 OK):** Full user profile with verified status, roles, and permissions.

---

## 2. Product Catalog, CMS & Discovery (`/home`, `/categories`, `/products`, `/admin/...`) — **IMPLEMENTED (Phase 10)**

All public discovery and admin catalogue/CMS endpoints have been implemented in `apps/api/src/modules/catalog/` with integer paise pricing, server-computed discounts, stock obfuscation (`IN_STOCK`, `LOW_STOCK` $\le 5$, `OUT_OF_STOCK`), HTTP 304 ETag caching, RBAC permissions, audit logging, and swappable local/sharp image storage. Detailed specifications available at `docs/api/catalog.md` and `docs/api/admin-catalog.md`.

### 2.1 Public Home Feed
- **Method / Path:** `GET /api/v1/home` — **IMPLEMENTED**
- **Caller Roles:** Public (Cached with ETag & Cache-Control)
- **Response Shape (200 OK):** Monotonic ordered sections (Banners, Categories, Flash Sales, Deals, Collections) with server-resolved content.

### 2.2 List Products (Search & Filter)
- **Method / Path:** `GET /api/v1/products` — **IMPLEMENTED**
- **Caller Roles:** Public
- **Query Parameters:** `category`, `subcategory`, `brand`, `minPrice`, `maxPrice`, `inStock`, `q`, `sortBy`, `page`, `limit`
- **Response Shape (200 OK):** Items array in integer paise, pagination metadata, brand & price facets.

### 2.3 Get Product Details
- **Method / Path:** `GET /api/v1/products/:idOrSlug` — **IMPLEMENTED**
- **Caller Roles:** Public
- **Response Shape (200 OK):** Full product details with variants, specifications, images, and tax slab.

### 2.4 Category Hierarchy
- **Method / Path:** `GET /api/v1/categories` & `GET /api/v1/categories/:slug` — **IMPLEMENTED**
- **Caller Roles:** Public
- **Response Shape (200 OK):** Nested tree of categories and subcategories with product counts.

### 2.5 Admin Catalogue & CMS Endpoints
- **Category Management:** `GET/POST /api/v1/admin/categories`, `PUT/DELETE /api/v1/admin/categories/:id`, `POST /api/v1/admin/categories/reorder` — **IMPLEMENTED**
- **Product Management:** `GET/POST /api/v1/admin/products`, `PUT/DELETE /api/v1/admin/products/:id`, `POST /api/v1/admin/products/:id/duplicate`, `POST /api/v1/admin/products/bulk-status`, `POST /api/v1/admin/products/bulk-delete`, `GET /api/v1/admin/products/export` — **IMPLEMENTED**
- **Banner Management:** `GET/POST /api/v1/admin/banners`, `PUT/DELETE /api/v1/admin/banners/:id`, `PATCH /api/v1/admin/banners/:id/status`, `POST /api/v1/admin/banners/reorder` — **IMPLEMENTED**
- **Homepage Sections:** `GET/POST /api/v1/admin/homepage-sections`, `PUT/DELETE /api/v1/admin/homepage-sections/:id`, `PATCH /api/v1/admin/homepage-sections/:id/visibility`, `POST /api/v1/admin/homepage-sections/reorder` — **IMPLEMENTED**
- **Campaigns:** `GET/POST /api/v1/admin/campaigns`, `PUT/DELETE /api/v1/admin/campaigns/:id`, `PATCH /api/v1/admin/campaigns/:id/status` — **IMPLEMENTED**
- **Image Uploads:** `POST /api/v1/admin/uploads/image` (with Sharp WebP processing & magic bytes validation) — **IMPLEMENTED**

---

## 3. Cart, Coupons & Quotation (`/cart`)
> **Phase 11 Status:** **IMPLEMENTED**. Authoritative Cart API (`GET/DELETE /api/v1/cart`, `POST/PATCH/DELETE /api/v1/cart/items`, `/save-for-later`, `/move-to-cart`, `/merge`, `POST/DELETE /api/v1/cart/coupon`, `GET /api/v1/coupons/available`), Customer Wishlist API (`GET/POST /api/v1/wishlist`, `DELETE /wishlist/:productId`, `/move-to-cart`, `/merge`), and Admin Coupons Management (`GET/POST /api/v1/admin/coupons`, `PUT/PATCH/DELETE /admin/coupons/:id`, `/duplicate`, `/stats`, `/redemptions`) are implemented with pure pricing engine in integer paise. See `docs/api/cart.md` and `docs/api/admin-coupons.md`.

### 3.1 Get Authoritative Cart Quote
- **Method / Path:** `POST /api/v1/cart/quote`
- **Caller Roles:** Authenticated (`customer`) or Guest with session
- **Request Body:**
  ```json
  {
    "items": [
      { "productId": "prod-001", "variantId": "var_01", "quantity": 1 }
    ],
    "couponCode": "BHARAT10",
    "shippingPincode": "560103"
  }
  ```
- **Response Shape (200 OK):**
  ```json
  {
    "items": [
      {
        "productId": "prod-001",
        "variantId": "var_01",
        "quantity": 1,
        "unitPrice": 14999,
        "unitMrp": 19999,
        "itemTotal": 14999,
        "gstRate": 5,
        "gstAmount": 714.24
      }
    ],
    "summary": {
      "subtotal": 14999,
      "totalDiscount": 5000,
      "couponDiscount": 500,
      "shippingFee": 0,
      "freeShippingEligible": true,
      "taxBreakdown": [
        { "slab": 5, "taxableAmount": 13808.57, "cgst": 345.22, "sgst": 345.22, "totalGst": 690.43 }
      ],
      "netPayable": 14499
    },
    "couponStatus": { "code": "BHARAT10", "valid": true, "savings": 500 }
  }
  ```

---

## 4. Orders & Fulfillment (`/orders`)

### 4.1 Create Order
- **Method / Path:** `POST /api/v1/orders`
- **Caller Roles:** `customer`
- **Request Body:**
  ```json
  {
    "addressId": "addr_01",
    "paymentMethod": "UPI", // "UPI" | "CARD" | "NET_BANKING" | "COD"
    "items": [{ "productId": "prod-001", "variantId": "var_01", "quantity": 1 }],
    "couponCode": "BHARAT10",
    "customerNotes": "Please deliver before 6 PM"
  }
  ```
- **Response Shape (201 Created):**
  ```json
  {
    "orderId": "ORD-2026-9921",
    "orderStatus": "PENDING_PAYMENT",
    "paymentGatewayPayload": {
      "gateway": "RAZORPAY",
      "gatewayOrderId": "order_Rz9104fa",
      "amount": 1449900,
      "currency": "INR"
    }
  }
  ```

### 4.2 List Customer Orders
- **Method / Path:** `GET /api/v1/orders/my-orders`
- **Caller Roles:** `customer`
- **Response Shape (200 OK):** Paginated array of customer orders with delivery tracking status.

### 4.3 Admin List Orders & Update Status
- **Method / Path:** `GET /api/v1/admin/orders`
- **Caller Roles:** `admin`, `staff`
- **Query Parameters:** `status`, `paymentStatus`, `dateFrom`, `dateTo`, `search`, `page`, `limit`

- **Method / Path:** `PATCH /api/v1/admin/orders/:id/status`
- **Caller Roles:** `admin`, `staff` (with `orders:write` permission)
- **Request Body:**
  ```json
  {
    "status": "PROCESSING", // "CONFIRMED" | "PROCESSING" | "DISPATCHED" | "DELIVERED" | "CANCELLED"
    "notes": "Packed and ready for pickup"
  }
  ```

---

## 5. Payments & Settlements (`/payments`)

### 5.1 Verify Payment Signature
- **Method / Path:** `POST /api/v1/payments/verify`
- **Caller Roles:** `customer`
- **Request Body:**
  ```json
  {
    "orderId": "ORD-2026-9921",
    "gatewayOrderId": "order_Rz9104fa",
    "gatewayPaymentId": "pay_Rz9104abc",
    "gatewaySignature": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
  }
  ```
- **Response Shape (200 OK):**
  ```json
  {
    "success": true,
    "paymentId": "PAY-88210",
    "orderStatus": "CONFIRMED",
    "invoiceUrl": "https://cdn.bharatecommerce.com/invoices/INV-2026-9921.pdf"
  }
  ```

### 5.2 Payment Gateway Webhook
- **Method / Path:** `POST /api/v1/webhooks/payment-gateway`
- **Caller Roles:** Upstream Gateway Server (validated via HMAC signature header)

---

## 6. Returns & Reverse Logistics (`/returns`)

### 6.1 Request Return / Refund
- **Method / Path:** `POST /api/v1/returns`
- **Caller Roles:** `customer`
- **Request Body:**
  ```json
  {
    "orderId": "ORD-2026-9921",
    "items": [{ "productId": "prod-001", "quantity": 1 }],
    "reason": "Size / fitting issue",
    "customerComments": "Saree border has a slight discoloration",
    "photoUrls": ["https://cdn.bharatecommerce.com/returns/photo1.webp"]
  }
  ```
- **Response Shape (201 Created):**
  ```json
  {
    "returnId": "RET-2026-104",
    "status": "Requested",
    "pickupSla": "Within 48 hours"
  }
  ```

### 6.2 Admin Approve / Reject / Schedule Pickup
- **Method / Path:** `PATCH /api/v1/admin/returns/:id`
- **Caller Roles:** `admin`, `staff` (`returns:write`)
- **Request Body:**
  ```json
  {
    "action": "SCHEDULE_PICKUP", // "APPROVE" | "REJECT" | "SCHEDULE_PICKUP" | "MARK_RECEIVED" | "PROCESS_REFUND"
    "rejectionReason": null,
    "deliveryPartnerId": "DP-101",
    "pickupDate": "2026-11-18",
    "refundAmount": 14499
  }
  ```

---

## 7. Delivery Fleet & Rider Logistics (`/delivery`)

### 7.1 Rider Active Deliveries
- **Method / Path:** `GET /api/v1/delivery/tasks/assigned`
- **Caller Roles:** `delivery`
- **Response Shape (200 OK):** Assigned delivery runs with customer address, map coordinates, and contact masking.

### 7.2 Handover Delivery with Customer OTP
- **Method / Path:** `POST /api/v1/delivery/tasks/:id/complete`
- **Caller Roles:** `delivery`
- **Request Body:**
  ```json
  {
    "deliveryOtp": "4829",
    "signatureUrl": "https://cdn.bharatecommerce.com/signatures/run_4082.webp",
    "codAmountCollected": 0
  }
  ```

---

## 8. Admin Management APIs (`/admin`)

### 8.1 Product Catalog CRUD
- `POST /api/v1/admin/products`: Create new product.
- `PUT /api/v1/admin/products/:id`: Update existing product.
- `DELETE /api/v1/admin/products/:id`: Soft delete product.

### 8.2 Marketing CMS
- `GET/POST/PUT /api/v1/admin/banners`: Manage promotional hero banners.
- `GET/POST/PUT /api/v1/admin/homepage-sections`: Reorder and configure storefront homepage widgets.
- `GET/POST/PUT /api/v1/admin/coupons`: Manage discount coupon rules.

### 8.3 Store Operations & Audit
- `GET/PUT /api/v1/admin/settings/tax-shipping`: Update GST registrations and shipping rates.
- `GET/PUT /api/v1/admin/settings/store`: Update store branding, contact info, and legal policies.
- `GET /api/v1/admin/audit-logs`: Query immutable security audit log trail.
