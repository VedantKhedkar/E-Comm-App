# Tax Invoice & GST Treatment API Specification

## 1. Overview
The Invoice API generates structured JSON tax invoice documents for delivered or placed orders.

- **URL**: `GET /api/v1/orders/:id/invoice`
- **Auth**: Customer Bearer Token (Protected by IDOR checks)

---

## 2. Statutory GST Split Rules

Under the Indian Goods and Services Tax (GST) Act:
1. **Intra-State Supply**: When the supplier's registered principal place of business state equals the place of supply (customer delivery address state):
   - GST is split equally into **Central GST (CGST, 50%)** and **State GST (SGST, 50%)**.
   - Example: Store registered in Karnataka (`Karnataka`) and shipping to Bengaluru (`Karnataka`). Total tax ₹100 is split into ₹50 CGST and ₹50 SGST.
2. **Inter-State Supply**: When the supplier's state differs from the delivery state:
   - Full tax is categorized as **Integrated GST (IGST, 100%)**.
   - Example: Store registered in Karnataka (`Karnataka`) and shipping to Mumbai (`Maharashtra`). Total tax ₹100 is categorized under IGST.

> [!IMPORTANT]
> **Statutory Notice**: The store owner and merchant must confirm their GST treatment, registered state, and HSN-level exemptions with an accredited Chartered Accountant before filing formal GSTR-1 and GSTR-3B statutory tax returns.

---

## 3. Sample Response (`200 OK`)

```json
{
  "success": true,
  "message": "Invoice data retrieved successfully",
  "data": {
    "invoiceNumber": "INV-20261124-01001",
    "invoiceDate": "2026-11-24T06:48:47.000Z",
    "orderNumber": "ORD-20261124-01001",
    "orderStatus": "PLACED",
    "paymentMethod": "COD",
    "paymentStatus": "PENDING",
    "isInterState": false,
    "seller": {
      "companyName": "BharatEcommerce Retail Pvt Ltd",
      "registeredAddress": "100 Outer Ring Road, Bellandur, Bengaluru, Karnataka - 560103",
      "gstin": "29AAAAA0000A1Z5",
      "pan": "AAAAA0000A",
      "state": "Karnataka",
      "supportEmail": "support@bharatecommerce.in",
      "supportPhone": "+91 80 1234 5678"
    },
    "customer": {
      "name": "Vedant Khedkar",
      "phone": "+917887994593",
      "billingAddress": {
        "fullName": "Vedant Khedkar",
        "phone": "9876543210",
        "line1": "100 MG Road",
        "city": "Bengaluru",
        "state": "Karnataka",
        "pincode": "560001"
      },
      "shippingAddress": {
        "fullName": "Vedant Khedkar",
        "phone": "9876543210",
        "line1": "100 MG Road",
        "city": "Bengaluru",
        "state": "Karnataka",
        "pincode": "560001"
      }
    },
    "items": [
      {
        "id": "item_123",
        "title": "Pure Silk Kanchipuram Saree",
        "sku": "SAREE-KAN-BLU",
        "hsnCode": "5208",
        "quantity": 2,
        "unitPricePaise": 250000,
        "taxableAmountPaise": 476190,
        "gstRate": 5.0,
        "cgstRate": 2.5,
        "cgstAmountPaise": 11905,
        "sgstRate": 2.5,
        "sgstAmountPaise": 11905,
        "igstRate": 0,
        "igstAmountPaise": 0,
        "totalGstAmountPaise": 23810,
        "totalPaise": 500000
      }
    ],
    "summary": {
      "subtotalPaise": 500000,
      "discountPaise": 0,
      "couponDiscountPaise": 50000,
      "taxableAmountPaise": 426190,
      "cgstPaise": 11905,
      "sgstPaise": 11905,
      "igstPaise": 0,
      "totalGstPaise": 23810,
      "deliveryFeePaise": 0,
      "codFeePaise": 5000,
      "totalPaise": 455000
    },
    "statutoryNotice": "Computer generated invoice. Taxes calculated in accordance with the Central Goods and Services Tax Act, 2017. Merchants must independently verify tax classifications with an accredited Chartered Accountant."
  }
}
```
