# Orders & Checkout API Specification

## 1. Overview
The Orders & Checkout API provides customer-facing checkout quote calculations and atomic order placement with strict server-side pricing guarantees.

### Key Policies
1. **Paise-Only Integer Math**: All monetary amounts (`subtotalPaise`, `discountPaise`, `couponDiscountPaise`, `shippingFeePaise`, `codFeePaise`, `gstPaise`, `totalPaise`) are stored and computed in integer paise.
2. **Server Sole Source of Truth**: Clients are strictly forbidden from passing prices, discounts, taxes, or totals. Client payloads containing any pricing fields are rejected with HTTP 400 Bad Request.
3. **Idempotency**: All `POST /api/v1/orders` requests MUST include a unique `Idempotency-Key` header. Duplicate submissions with identical keys and payloads return the cached original order; mismatched payloads under the same key are rejected with HTTP 409 Conflict.
4. **Conditional Stock Decrement**: Stock updates run with conditional raw SQL statements (`stock >= quantity`), guaranteeing zero negative overselling under high concurrency.
5. **Immutable Snapshots**: Order lines store immutable historical snapshots of product titles, variant SKUs, images, HSN codes, GST rates, and prices at the moment of order placement.
6. **Payment Support**: Cash on Delivery (COD) is supported in Phase 12. Online payment rails (UPI, Net Banking, Cards) display "Coming soon".

---

## 2. Order Status State Machine

Orders progress through a strict finite state machine. Transitions outside this matrix are rejected with HTTP 400 Bad Request.

```mermaid
stateDiagram-v2
    [*] --> PLACED: Customer Checkout
    PLACED --> CONFIRMED: Admin / Auto Approval
    PLACED --> CANCELLED: Customer / Admin Cancel
    CONFIRMED --> PACKED: Warehouse Packing
    CONFIRMED --> CANCELLED: Admin Cancel
    PACKED --> DISPATCHED: Handed to Courier
    PACKED --> CANCELLED: Admin Cancel
    DISPATCHED --> OUT_FOR_DELIVERY: Hub Out for Delivery
    DISPATCHED --> DELIVERY_FAILED: Undeliverable / RTO
    OUT_FOR_DELIVERY --> DELIVERED: Successful Delivery
    OUT_FOR_DELIVERY --> DELIVERY_FAILED: Customer Unavailable / Refused
    DELIVERY_FAILED --> OUT_FOR_DELIVERY: Re-attempt
    DELIVERY_FAILED --> CANCELLED: Returned to Origin (RTO)
    DELIVERED --> [*]
    CANCELLED --> [*]
```

### Transition Matrix
| From Status | Allowed Target Statuses | Cancellable by Customer? |
| :--- | :--- | :--- |
| `PLACED` | `CONFIRMED`, `CANCELLED` | Yes |
| `CONFIRMED` | `PACKED`, `CANCELLED` | Yes |
| `PACKED` | `DISPATCHED`, `CANCELLED` | No |
| `DISPATCHED` | `OUT_FOR_DELIVERY`, `DELIVERY_FAILED` | No |
| `OUT_FOR_DELIVERY`| `DELIVERED`, `DELIVERY_FAILED` | No |
| `DELIVERY_FAILED` | `OUT_FOR_DELIVERY`, `CANCELLED` | No |
| `DELIVERED` | None (Terminal) | No (Return Flow in Phase 13) |
| `CANCELLED` | None (Terminal) | No |

---

## 3. Endpoints

### 3.1 Get Checkout Quote
Calculates exact real-time delivery fee, COD fee, tax breakdown, and warnings (such as stock adjustments or price changes) based on the customer's cart and delivery address.

- **URL**: `POST /api/v1/checkout/quote`
- **Auth**: Customer Bearer Token
- **Headers**: `Content-Type: application/json`

#### Request Body
```json
{
  "addressId": "09cfc90a-2be5-4cf4-b86e-9ab1d1c33f20",
  "isExpress": false
}
```

#### Response (`200 OK`)
```json
{
  "success": true,
  "message": "Checkout quote generated successfully",
  "data": {
    "serviceable": true,
    "address": {
      "id": "09cfc90a-2be5-4cf4-b86e-9ab1d1c33f20",
      "fullName": "Vedant Khedkar",
      "pincode": "560001",
      "city": "Bengaluru",
      "state": "Karnataka"
    },
    "deliveryZone": {
      "name": "Bengaluru Metro",
      "code": "BLR_METRO",
      "deliveryTimePromise": "1-2 Business Days"
    },
    "cod": {
      "available": true,
      "feePaise": 5000,
      "limitPaise": 1000000,
      "reason": null
    },
    "summary": {
      "itemCount": 2,
      "subtotalPaise": 500000,
      "totalProductDiscountPaise": 0,
      "couponDiscountPaise": 50000,
      "deliveryFeePaise": 0,
      "totalGstPaise": 23810,
      "totalTaxablePaise": 426190,
      "grandTotalPaise": 450000,
      "codFeePaise": 5000,
      "grandTotalWithCodPaise": 455000
    },
    "warnings": []
  }
}
```

---

### 3.2 Place Order (COD)
Atomically executes stock decrement, coupon usage consumption, order and order item creation with immutable snapshots, payment record initialization, and cart line clearing.

- **URL**: `POST /api/v1/orders`
- **Auth**: Customer Bearer Token
- **Headers**:
  - `Content-Type: application/json`
  - `Idempotency-Key: <unique-uuid-or-timestamp-string>` (REQUIRED)

#### Request Body
```json
{
  "addressId": "09cfc90a-2be5-4cf4-b86e-9ab1d1c33f20",
  "paymentMethod": "COD",
  "customerNotes": "Please call before delivery"
}
```

#### Response (`201 Created`)
```json
{
  "success": true,
  "message": "Order placed successfully",
  "data": {
    "id": "b9a0bcdd-e4c4-4b70-a498-1e155653a37a",
    "orderNumber": "ORD-20261124-01001",
    "customerId": "d11ac4d8-bd50-412a-beb4-a9659962178e",
    "status": "PLACED",
    "paymentMethod": "COD",
    "paymentStatus": "PENDING",
    "subtotalPaise": 500000,
    "discountPaise": 0,
    "couponDiscountPaise": 50000,
    "couponCode": "BHARAT10",
    "deliveryFeePaise": 0,
    "codFeePaise": 5000,
    "gstPaise": 23810,
    "totalPaise": 455000,
    "shippingAddressSnapshot": {
      "fullName": "Vedant Khedkar",
      "phone": "9876543210",
      "line1": "100 MG Road",
      "city": "Bengaluru",
      "state": "Karnataka",
      "pincode": "560001"
    },
    "items": [
      {
        "id": "31b01c3e-c68e-4b2a-bf35-24d1a0f8bfd1",
        "titleSnapshot": "Pure Silk Kanchipuram Saree",
        "skuSnapshot": "SAREE-KAN-BLU",
        "quantity": 2,
        "unitPricePaise": 250000,
        "gstRateSnapshot": 5.0,
        "totalPaise": 500000
      }
    ],
    "payments": [
      {
        "paymentNumber": "PAY-ORD-20261124-01001",
        "gateway": "COD",
        "status": "PENDING",
        "amountPaise": 455000
      }
    ]
  }
}
```

---

### 3.3 List Customer Orders
- **URL**: `GET /api/v1/orders?status=PLACED&page=1&limit=10`
- **Auth**: Customer Bearer Token

---

### 3.4 Get Order Details
- **URL**: `GET /api/v1/orders/:id`
- **Auth**: Customer Bearer Token (Protected by IDOR checks)

---

### 3.5 Cancel Order
Allows cancellation only when order is in `PLACED` or `CONFIRMED` status. Restocks inventory with `RETURN_RESTOCK` stock movement and rolls back coupon usage counter atomically.

- **URL**: `POST /api/v1/orders/:id/cancel`
- **Auth**: Customer Bearer Token
- **Body**:
```json
{
  "reason": "Ordered by mistake"
}
```
