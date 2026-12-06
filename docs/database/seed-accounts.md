# Development-Only Seeded Accounts Directory

> [!CAUTION]
> **DEVELOPMENT & STAGING ONLY:** All accounts documented here are intended strictly for local development and integration verification. **None of these accounts may ever exist in production.**

---

## 1. Authentication Model Summary

- **Staff (Admin Web Dashboard):** Email or phone + password. Staff passwords are read strictly from `DEFAULT_DEV_PASSWORD` in `apps/api/.env` at seed time.
- **Delivery Partners (Delivery Mobile App):** Phone + OTP only (no password, no PIN). OTPs are logged to the API terminal in development mode.
- **Customers (Customer Mobile App):** Phone + OTP only (no password). OTPs are logged to the API terminal in development mode.

---

## 2. Staff Accounts (Admin Web Dashboard)

| Employee ID | Name | Role | Email | Phone |
| :--- | :--- | :--- | :--- | :--- |
| **STF-01** | Vikramaditya Sengupta | `STORE_OWNER` | `owner@bharatecommerce.in` | `+91 98201 11223` |
| **STF-02** | Ananya Deshmukh | `STORE_MANAGER` | `ananya.ops@bharatecommerce.in` | `+91 98202 22334` |
| **STF-03** | Karthik Ramanathan | `CATALOG_MANAGER` | `karthik.cat@bharatecommerce.in` | `+91 94440 33445` |
| **STF-04** | Pooja Sharma | `SUPPORT_LEAD` | `pooja.sup@bharatecommerce.in` | `+91 98111 44556` |
| **STF-05** | Devendra Rawat | `ADMIN` | `devendra.fleet@bharatecommerce.in` | `+91 98990 55667` |
| **STF-06** | Manish Gupta | `CATALOG_MANAGER` | `manish.temp@bharatecommerce.in` | `+91 98220 66778` |

---

## 3. Delivery Partner Accounts (Delivery Mobile App — OTP Only)

| Partner Code | Name | Role | Phone | Email |
| :--- | :--- | :--- | :--- | :--- |
| **DP-001** | Ramesh Verma | `DELIVERY_PARTNER` | `+91 98201 44521` | `ramesh.verma@bharatecommerce.in` |
| **DP-002** | Suresh Patil | `DELIVERY_PARTNER` | `+91 97654 32180` | `suresh.patil@bharatecommerce.in` |
| **DP-003** | Amit Shinde | `DELIVERY_PARTNER` | `+91 98920 11993` | `amit.shinde@bharatecommerce.in` |
| **DP-004** | Ganesh Jadhav | `DELIVERY_PARTNER` | `+91 98190 77623` | `ganesh.jadhav@bharatecommerce.in` |
| **DP-005** | Vikram Rajput | `DELIVERY_PARTNER` | `+91 99302 88471` | `vikram.rajput@bharatecommerce.in` |
| **DP-006** | Pradeep Kamble | `DELIVERY_PARTNER` | `+91 98700 44129` | `pradeep.kamble@bharatecommerce.in` |

---

## 4. Sample Customer Accounts (Customer Mobile App — OTP Only)

| Name | Role | Phone | Email |
| :--- | :--- | :--- | :--- |
| Rahul Sharma | `CUSTOMER` | `+91 98201 88921` | `rahul.sharma@bharatecommerce.in` |
| Ananya Deshmukh | `CUSTOMER` | `+91 98192 44321` | `ananya.d@outlook.com` |
| Vikram Patel | `CUSTOMER` | `+91 98334 11223` | `vikram.patel@adani.com` |
| Priya Sundaram | `CUSTOMER` | `+91 98401 55667` | `priya.sundaram@tcs.com` |
| Amit Banerjee | `CUSTOMER` | `+91 98300 22334` | `amit.banerjee@itc.in` |
| Sneha Kulkarni | `CUSTOMER` | `+91 98230 44556` | `sneha.k@infosys.com` |
