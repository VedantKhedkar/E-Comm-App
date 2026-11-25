# Development-Only Seeded Accounts Directory

> [!CAUTION]
> **DEVELOPMENT & STAGING ONLY:** All accounts documented here are intended strictly for local development and integration verification. **None of these accounts, credentials, or mock customer records may ever exist in production.**
>
> In production environments (`NODE_ENV=production`), the database seed script ([apps/api/prisma/seed.js](file:///c:/Users/lenovo/Desktop/All%20Ready%20Products/BharatEcommerce/apps/api/prisma/seed.js)) strictly refuses to run unless explicitly overridden by `ALLOW_SEED=true`.

---

## 1. Password Source & Secret Handling

- **Source:** The password for all seeded test accounts is loaded from the `DEFAULT_DEV_PASSWORD` environment variable in `apps/api/.env`.
- **Default Fallback:** `Admin@Bharat2026!` (configured in `apps/api/src/config/index.js`).
- **Storage:** All passwords in the database are stored as salted bcrypt hashes (`$2a$10$...` or `$2a$12$...`). Plaintext passwords and hashes are never printed, logged, or returned via API responses.
- **Universal OTP Policy:** There is **NO** universal or fallback OTP seeded in the database. All OTPs are generated on demand, valid for 5 minutes, stored hashed, and logged to the console strictly in development mode.

---

## 2. Staff Accounts Directory (Admin Web Dashboard)

| Employee ID | Name | Role | Email Identifier | Phone Identifier | Department |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **STF-01** | Vikramaditya Sengupta | `STORE_OWNER` (`owner`) | `owner@bharatecommerce.in` | `+91 98201 11223` | Executive Operations |
| **STF-02** | Ananya Deshmukh | `STORE_MANAGER` (`manager`) | `ananya.ops@bharatecommerce.in` | `+91 98202 22334` | Store Operations & Fulfilment |
| **STF-03** | Karthik Ramanathan | `CATALOG_MANAGER` (`catalog-manager`) | `karthik.cat@bharatecommerce.in` | `+91 94440 33445` | Merchandising & Pricing |
| **STF-04** | Pooja Sharma | `SUPPORT_LEAD` (`support-agent`) | `pooja.sup@bharatecommerce.in` | `+91 98111 44556` | Customer Delight & Escalations |
| **STF-05** | Devendra Rawat | `ADMIN` (`dispatcher`) | `devendra.fleet@bharatecommerce.in` | `+91 98990 55667` | Fleet Logistics & Dispatch |
| **STF-06** | Manish Gupta | `CATALOG_MANAGER` (`catalog-manager`) | `manish.temp@bharatecommerce.in` | `+91 98220 66778` | Merchandising & Pricing |

---

## 3. Delivery Fleet Partner Accounts (Delivery Mobile App)

All delivery partners have the `DELIVERY_PARTNER` role and are registered with both a `User` record and a `DeliveryPartner` fleet profile.

| Partner Code | Name | Phone Identifier | Email | Vehicle Number | Hub Cluster |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **DP-001** | Ramesh Verma | `+91 98201 44521` | `ramesh.verma@bharatecommerce.in` | `MH 02 ER 8821` | Andheri West & Juhu Hub (Zone 1) |
| **DP-002** | Suresh Patil | `+91 97654 32180` | `suresh.patil@bharatecommerce.in` | `MH 03 BK 5142` | Bandra-BKC Cluster (Zone 2) |
| **DP-003** | Amit Shinde | `+91 98920 11993` | `amit.shinde@bharatecommerce.in` | `MH 01 EN 4092` | South Mumbai Heritage Hub (Zone 3) |
| **DP-004** | Ganesh Jadhav | `+91 98190 77623` | `ganesh.jadhav@bharatecommerce.in` | `MH 04 ET 2931` | Powai & Central Suburbs (Zone 4) |
| **DP-005** | Vikram Rajput | `+91 99302 88471` | `vikram.rajput@bharatecommerce.in` | `MH 02 DK 9918` | Borivali & North Suburbs (Zone 5) |
| **DP-006** | Pradeep Kamble | `+91 98700 44129` | `pradeep.kamble@bharatecommerce.in` | `MH 03 FE 3319` | Navi Mumbai Hub (Zone 6) |

---

## 4. Sample Customer Accounts (Customer Mobile App)

These accounts are seeded with pre-configured orders, addresses, and membership tiers for realistic testing:

| Customer ID | Name | Phone Identifier | Email Identifier | City / State | Tier |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **cust_1** | Rahul Sharma | `+91 98201 88921` | `rahul.sharma@gmail.com` | Mumbai, Maharashtra | Bharat Elite Club |
| **cust_2** | Ananya Deshmukh | `+91 98192 44321` | `ananya.d@outlook.com` | Mumbai, Maharashtra | Bharat Gold Member |
| **cust_3** | Vikram Patel | `+91 98334 11223` | `vikram.patel@adani.com` | Mumbai, Maharashtra | Bharat Platinum Member |
| **cust_4** | Priya Sundaram | `+91 98401 55667` | `priya.sundaram@tcs.com` | Chennai, Tamil Nadu | Bharat Gold Member |
| **cust_5** | Amit Banerjee | `+91 98300 22334` | `amit.banerjee@itc.in` | Kolkata, West Bengal | Bharat Silver Member |
| **cust_6** | Sneha Kulkarni | `+91 98230 44556` | `sneha.k@infosys.com` | Pune, Maharashtra | Bharat Elite Club |

*(Plus 20 additional customers from the `INITIAL_CUSTOMERS` dataset).*

---

## 5. Production Guard Verification

In [apps/api/prisma/seed.js](file:///c:/Users/lenovo/Desktop/All%20Ready%20Products/BharatEcommerce/apps/api/prisma/seed.js):

```javascript
// Guard against accidental production seeding
if (config.NODE_ENV === 'production' && !config.ALLOW_SEED) {
  console.error('====================================================');
  console.error('FATAL: Seeding is blocked in production environment.');
  console.error('Set ALLOW_SEED=true in apps/api/.env to proceed.');
  console.error('====================================================');
  process.exit(1);
}
```
Seeding fails immediately and safely whenever `NODE_ENV === 'production'` unless `ALLOW_SEED=true` is explicitly provided.
