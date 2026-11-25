# Profile, Addresses & Serviceability API Specification

## 1. Customer Profile

### 1.1 Get Customer Profile
- **URL**: `GET /api/v1/me/profile`
- **Auth**: Customer Bearer Token
- **Response (`200 OK`)**:
```json
{
  "success": true,
  "data": {
    "id": "usr_91238491823",
    "name": "Vedant Khedkar",
    "phone": "+917887994593",
    "email": "vedantkhedkar420@gmail.com",
    "gender": "MALE",
    "dateOfBirth": "1998-05-15T00:00:00.000Z",
    "isPhoneVerified": true,
    "isEmailVerified": true,
    "createdAt": "2026-11-20T10:00:00.000Z"
  }
}
```

### 1.2 Update Profile
- **URL**: `PATCH /api/v1/me/profile`
- **Auth**: Customer Bearer Token
- **Rules**:
  - Updating `email` automatically resets `isEmailVerified: false`.
  - Updating `phone` requires passing OTP verification (request OTP first via `POST /api/v1/me/profile/phone-otp`).
- **Body**:
```json
{
  "name": "Vedant S. Khedkar",
  "gender": "MALE",
  "dateOfBirth": "1998-05-15"
}
```

### 1.3 Send Phone Verification OTP
- **URL**: `POST /api/v1/me/profile/phone-otp`
- **Auth**: Customer Bearer Token
- **Body**:
```json
{
  "newPhone": "+919876543210"
}
```

### 1.4 Delete Account (Soft Delete & Anonymization)
- **URL**: `POST /api/v1/me/delete-account`
- **Auth**: Customer Bearer Token
- **Safety Safeguard**: Strictly blocked if the user has active, undelivered orders (`PLACED`, `CONFIRMED`, `PACKED`, `DISPATCHED`, `OUT_FOR_DELIVERY`).
- **Action**: Anonymizes personal info, soft-deletes user record, purges active sessions, and preserves order history for statutory tax and accounting retention.
- **Body**:
```json
{
  "password": "CustomerPassword123!"
}
```

---

## 2. Customer Addresses

### 2.1 List Addresses
- **URL**: `GET /api/v1/addresses`
- **Auth**: Customer Bearer Token

### 2.2 Add Address
- **URL**: `POST /api/v1/addresses`
- **Auth**: Customer Bearer Token
- **Validation**:
  - Pincode must be exactly 6 digits.
  - Phone number must be exactly 10 digits.
  - Maximum 10 active addresses per customer.
  - Exactly one address is marked default at any given time.
- **Body**:
```json
{
  "label": "Home",
  "fullName": "Vedant Khedkar",
  "phone": "9876543210",
  "line1": "Flat 402, Nilgiri Heights",
  "line2": "Shivaji Nagar",
  "landmark": "Near Central Library",
  "city": "Bengaluru",
  "state": "Karnataka",
  "pincode": "560001",
  "isDefault": true
}
```

### 2.3 Update Address
- **URL**: `PUT /api/v1/addresses/:id`
- **Auth**: Customer Bearer Token (IDOR protected)

### 2.4 Delete Address
- **URL**: `DELETE /api/v1/addresses/:id`
- **Auth**: Customer Bearer Token (IDOR protected)
- **Note**: Soft-deletes the address. If deleted address was default, the next oldest address is automatically promoted to default.

---

## 3. Pincode Serviceability

- **URL**: `GET /api/v1/serviceability?pincode=560001`
- **Auth**: Public (Rate-limited)
- **Response (`200 OK`)**:
```json
{
  "success": true,
  "data": {
    "serviceable": true,
    "pincode": "560001",
    "zoneName": "Bengaluru Metro",
    "zoneCode": "BLR_METRO",
    "deliveryTimePromise": "1-2 Business Days",
    "deliveryFeePaise": 0,
    "codAvailable": true,
    "codFeePaise": 5000,
    "codLimitPaise": 1000000
  }
}
```
