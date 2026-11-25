# Cart & Wishlist API Specification

## 1. Overview
The Cart and Wishlist API manages customer shopping carts, saved items, price breakdowns, and coupons.
All pricing, tax (GST), discounts, and delivery fees are computed by the server-side Pricing Engine in integer paise.
Prices received from clients are **never** trusted.

---

## 2. Authentication & Authorization
* **Base URL**: `/api/v1/cart` and `/api/v1/wishlist`
* **Role**: `CUSTOMER` only.
* **Token**: Bearer JWT in `Authorization` header (`Authorization: Bearer <accessToken>`).
* Admins and Delivery Partners attempting to access customer cart routes receive `403 Forbidden`.

---

## 3. Endpoints

### 3.1 Cart Endpoints

#### `GET /api/v1/cart`
Returns the active customer cart with live inventory status, computed pricing breakdown, applied coupon, and stock warnings.

* **Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "cart_cld...",
    "items": [
      {
        "id": "ci_123",
        "productId": "prod_456",
        "productName": "Organic Mustard Oil",
        "brand": "Bharat Organics",
        "thumbnailUrl": "https://...",
        "variantId": "var_789",
        "variantName": "1 Litre",
        "variantSku": "OIL-1L",
        "quantity": 2,
        "pricePaise": 24900,
        "mrpPaise": 29900,
        "stock": 45,
        "isOutOfStock": false
      }
    ],
    "savedForLaterItems": [],
    "appliedCoupon": {
      "code": "FESTIVE20",
      "discountType": "PERCENTAGE",
      "discountValue": 20,
      "discountPaise": 9960
    },
    "summary": {
      "mrpTotalPaise": 59800,
      "sellingTotalPaise": 49800,
      "productDiscountPaise": 10000,
      "couponDiscountPaise": 9960,
      "gstIncludedPaise": 2371,
      "deliveryFeePaise": 0,
      "grandTotalPaise": 39840,
      "totalSavingsPaise": 19960
    },
    "warnings": []
  }
}
```

#### `POST /api/v1/cart/items`
Adds an item variant to cart or increments quantity if already present (upsert).
* **Payload:** `{ "variantId": "var_789", "quantity": 1 }`
* **Validation:** Max 10 items per line, inventory stock checked.

#### `PATCH /api/v1/cart/items/:id`
Updates quantity for a cart line.
* **Payload:** `{ "quantity": 3 }`

#### `DELETE /api/v1/cart/items/:id`
Removes an item from the cart.

#### `DELETE /api/v1/cart`
Clears all active items from the customer cart.

#### `POST /api/v1/cart/items/:id/save-for-later`
Moves an active item to the `savedForLater` list.

#### `POST /api/v1/cart/items/:id/move-to-cart`
Moves an item from `savedForLater` back into the active shopping cart.

#### `POST /api/v1/cart/merge`
Merges a guest's local cart items into the server cart upon login or registration.
* **Payload:**
```json
{
  "items": [
    { "variantId": "var_1", "quantity": 2 },
    { "variantId": "var_2", "quantity": 1 }
  ]
}
```

#### `POST /api/v1/cart/coupon`
Applies a promo coupon code to the cart. Evaluates validity, minimum order value, first-order restriction, and user limits.
* **Payload:** `{ "code": "FESTIVE20" }`
* **Rate Limited:** Anti-brute force limiter (10 attempts per minute).

#### `DELETE /api/v1/cart/coupon`
Removes the currently applied coupon from the cart.

---

### 3.2 Public Coupons Endpoint

#### `GET /api/v1/coupons/available`
Returns all active store coupons with detailed eligibility criteria evaluated against the customer's current cart.
* **Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "code": "FESTIVE20",
      "description": "20% off up to ₹500 on festive orders",
      "discountType": "PERCENTAGE",
      "discountValue": 20,
      "maxDiscountPaise": 50000,
      "minOrderValuePaise": 149900,
      "isEligible": true,
      "ineligibleReason": null,
      "ineligibleMessage": null
    },
    {
      "code": "WELCOME100",
      "description": "Flat ₹100 off on first order",
      "discountType": "FLAT",
      "discountValuePaise": 10000,
      "minOrderValuePaise": 49900,
      "isEligible": false,
      "ineligibleReason": "FIRST_ORDER_ONLY",
      "ineligibleMessage": "This coupon is only valid for your first order"
    }
  ]
}
```

---

### 3.3 Wishlist Endpoints

* `GET /api/v1/wishlist`: List wishlisted products with live stock and pricing.
* `POST /api/v1/wishlist`: Idempotent addition (`{ "productId": "prod_123" }`).
* `DELETE /api/v1/wishlist/:productId`: Remove product from wishlist.
* `POST /api/v1/wishlist/:productId/move-to-cart`: Moves product to cart (`{ "variantId": "var_123" }`).
* `POST /api/v1/wishlist/merge`: Merges guest product IDs upon login (`{ "productIds": ["p1", "p2"] }`).
