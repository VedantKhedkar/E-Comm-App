# Pre-Launch Production Readiness & Owner Handover Checklist

> **Target:** Store Owner & Deployment Engineering  
> **Phase:** Phase 14 Final Handover  
> **Status:** All code, schema, API, admin, and mobile features complete. The items below must be configured with real credentials/details by the store owner before commercial public launch.

---

## 1. Store Legal & Business Information (Database / Admin Settings)

Configure via Admin Portal `/settings` or direct database environment:
- [ ] **Store Legal Name & Trade Name:** Replace placeholder `"BharatEcommerce Private Limited"` with registered entity name.
- [ ] **GSTIN Number:** Replace dummy GSTIN with valid state GST identification number for Indian tax invoices.
- [ ] **PAN & CIN:** Provide company Permanent Account Number and Corporate Identity Number.
- [ ] **Registered Office Address:** Replace placeholder address with official business location.
- [ ] **Statutory Grievance Officer:** Consumer Protection (E-Commerce) Rules 2020 require publishing the name, designation, email, and phone number of the Indian Grievance Redressal Officer.
- [ ] **Customer Care Support:** Configure dedicated toll-free / landline telephone and support email (`support@<yourdomain>.in`).

---

## 2. Infrastructure & Environment Secrets (`apps/api/.env`)

Before exposing the API to public traffic:
- [ ] **JWT Secrets:** Set strong, random 64-character hex strings for `JWT_SECRET` and `JWT_REFRESH_SECRET`.
- [ ] **Database Connection:** Point `DATABASE_URL` and `DIRECT_URL` to dedicated production PostgreSQL instance (connection pooling recommended).
- [ ] **Production Passwords:** Ensure `ALLOW_SEED=false` in production. Change `DEFAULT_DEV_PASSWORD` or leave unset.
- [ ] **CORS Configuration:** Restrict `CORS_ORIGIN` to production storefront domains (e.g. `https://admin.yourdomain.in`, `https://yourdomain.in`).

---

## 3. External Service Providers & Integrations (Later, when asked)

In the current operational codebase, these are modeled locally or use dev logging:
- [ ] **SMS Gateway:** Replace the development console logger (`[DEV SMS GATEWAY]`) with a licensed Indian DLT-registered SMS provider (e.g., Twilio, MSG91, Gupshup, Fast2SMS) for transactional OTPs and order status SMS.
- [ ] **Payment Gateway:** The platform is currently operating in Cash on Delivery (COD) mode with full integer paise accounting and driver cash remittance. When enabling online payments, configure Razorpay, Cashfree, or PhonePe API credentials.
- [ ] **Cloud Asset Storage:** Replace local disk upload storage (`apps/api/uploads`) with an S3-compatible cloud object store (AWS S3, Cloudflare R2, or Google Cloud Storage) behind a CDN.
- [ ] **Push Notification Services:** Wire Expo Push Notifications or Firebase Cloud Messaging (FCM) credentials for background customer delivery alerts.

---

## 4. Mobile App Store Distribution

- [ ] **App Identifiers:** Update `package` in `apps/mobile/app.json` (currently `com.bharat.ecommerce`) to your organization's reverse-domain namespace.
- [ ] **App Icons & Splash:** Replace placeholder icons in `apps/mobile/assets/` with final brand iconography.
- [ ] **Android Keystore:** Generate production upload keystore for Google Play Console submission.
- [ ] **Deep Linking Scheme:** Configure verified universal links (`assetlinks.json`) for seamless Android intent handling.
