# Hardcoded Business Data & Content Audit

> Generated: 2026-11-24 as part of Phase 13 Hardcoded Data Sweep.
> Rule: Anything the store owner might change, and any business data or content, lives in the database.

## 1. Summary of Audit Scope
Scanned `apps/api/src`, `apps/mobile`, and `apps/admin/src` (excluding test fixtures and database seed scripts) for hardcoded business values, contact details, legal compliance identifiers, policy content, reasons, and thresholds.

---

## 2. Audit Findings & Decisions

| File | Line(s) | Hardcoded Value / Content | Category | Decision | Target |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `apps/mobile/src/constants/config.js` | 8-9 | `appName`, `legalEntity` | Store Identity | **MOVE** | `StoreSettings` (`store.profile`) |
| `apps/mobile/src/constants/config.js` | 17-18 | Phone `+91 1800 200 8899`, Email `care@bharatecommerce.in` | Contact Helpline | **MOVE** | `StoreSettings` (`store.support`) & `GET /store/public-info` |
| `apps/mobile/src/constants/config.js` | 19-21 | Default City `Mumbai`, Pincode `400050` | Default Location | **MOVE** | `StoreSettings` (`store.profile`) |
| `apps/mobile/app/orders/invoice.jsx` | 148 | GSTIN `27AABCB1234F1Z8` | Tax Compliance | **MOVE** | `StoreSettings` (`store.profile.gstin`) |
| `apps/admin/src/data/storeSettings.js` | 10-25 | GSTIN `27AABCU9603R1ZM`, PAN, CIN, Address, Support Hours | Store Profile | **MOVE** | `StoreSettings` (`store.profile`, `store.compliance`) |
| `apps/admin/src/lib/config.js` | 8 | GSTIN `27AABCB1234F1Z8` | Tax Compliance | **MOVE** | `StoreSettings` (`store.profile.gstin`) |
| `apps/mobile/app/orders/return.jsx` | 33-40 | `RETURN_REASONS` (fabric defect, color differs, etc.) | Return Reasons | **MOVE** | Table `ReasonOption` (`type: RETURN`) & `GET /config/reasons` |
| `apps/admin/src/data/returns.js` | 20-35 | Return rejection and QC failure reason strings | Return Reasons | **MOVE** | Table `ReasonOption` (`type: RETURN_REJECT`, `QC_FAIL`) |
| `apps/mobile/app/account/support.jsx` | 34-55 | `FAQS` list (tracking, open-box, cancel, refunds) | FAQ Content | **MOVE** | Table `ContentPage` (`slug: faq`) & `GET /pages/faq` |
| `apps/mobile/app/account/policies.jsx` | 28-35 | Policy tabs & full legal prose (Terms, Privacy, Grievance) | Legal Prose | **MOVE** | Table `ContentPage` (`terms-of-use`, `privacy-policy`, etc.) |
| `apps/admin/src/data/help.js` | 10-180 | Knowledge base articles, FAQs, operational guides | Content CMS | **MOVE** | Table `ContentPage` (`slug: help-*`) |
| `apps/admin/src/data/supportTickets.js` | 15-40 | Canned replies ("Greeting", "Refund status", etc.) | Canned Replies | **MOVE** | Table `CannedReply` & Admin Support Settings |
| `apps/admin/src/data/taxShipping.js` | 10-50 | GST rates, delivery fee rules, free delivery threshold (₹999) | Delivery Rules | **MOVE** | Table `DeliveryZone` & `StoreSettings` (`shipping.rules`) |
| `apps/mobile/src/data/products.js` | All | Mock products, descriptions, prices | Product Catalog | **DELETE** | Live API `/products`, `/categories` |
| `apps/mobile/src/data/orders.js` | All | Mock orders, tracking statuses | Customer Orders | **DELETE** | Live API `/orders` |
| `apps/mobile/src/data/reviews.js` | All | Mock customer reviews and ratings | Product Reviews | **DELETE** | Live API `/products/:id/reviews` |
| `apps/admin/src/data/customers.js` | All | Mock customer directory | Customer Directory | **DELETE** | Live API `/admin/customers` |
| `apps/admin/src/data/orders.js` | All | Mock order records | Order Operations | **DELETE** | Live API `/admin/orders` |
| `apps/admin/src/data/returns.js` | All | Mock returns list | Reverse Logistics | **DELETE** | Live API `/admin/returns` |
| `apps/admin/src/data/supportTickets.js` | All | Mock support inbox | Customer Support | **DELETE** | Live API `/admin/support` |
| `apps/admin/src/data/notifications.js` | All | Mock notification log | Notifications | **DELETE** | Live API `/admin/notifications` |
| `apps/admin/src/data/staff.js` | All | Mock staff profiles & roles | Staff Directory | **MOVE/DELETE**| Seed script → DB `roles`, `staff_profiles` |
| `apps/mobile/src/constants/typography.js` | All | Font sizes, line heights, font family tokens | Design System | **KEEP** | Allowed: UI Design Tokens |
| `apps/mobile/src/constants/colors.js` | All | Hex color palettes and theme constants | Design System | **KEEP** | Allowed: UI Design Tokens |
| `apps/mobile/src/constants/spacing.js` | All | Spacing scale (4, 8, 12, 16...) | Design System | **KEEP** | Allowed: UI Layout Tokens |
| `apps/mobile/src/constants/radius.js` | All | Border radius tokens | Design System | **KEEP** | Allowed: UI Layout Tokens |

---

## 3. Allowlist Justifications (Retained in App Code)
1. **Design Tokens (`colors.js`, `typography.js`, `spacing.js`, `radius.js`):** Client-side presentation layer tokens; invariant across branding themes.
2. **Onboarding Slides (`apps/mobile/app/(auth)/onboarding.jsx`):** Packaged app binary introduction flow for initial first launch.
3. **App Navigation Structure (`_layout.jsx`, tab definitions):** Core Expo router layout definitions.
4. **Validation Schemas (Zod schemas):** Form structural boundaries (e.g. 10-digit mobile, 6-digit PIN).
