# Phase 13B Completion Report: Part 0 Hardcoded Data Sweep

**Status:** COMPLETED | **Date:** 2026-11-24 | **Scope:** Static Data Sweep & Database Migration

---

## 1. Objectives & Rule
- **Core Principle:** Anything the store owner might change, and any business data or content, lives in the PostgreSQL database—not hardcoded in client or server application code.
- **Audited Roots:** `apps/api/src`, `apps/mobile`, and `apps/admin/src` (excluding tests and seed fixtures).

---

## 2. What Was Audited & Moved to Database

| Domain / Item | Original Location | Target in Database / Schema | Public API Route |
| :--- | :--- | :--- | :--- |
| **Store Identity & Support** | `apps/mobile/src/constants/config.js` | `StoreSettings` (`store.profile`, `store.support`) | `GET /store/public-info` |
| **Compliance & Tax Identifiers** | `apps/admin/src/data/storeSettings.js` | `StoreSettings` (`store.profile.gstin`, `pan`, `cin`) | `GET /store/public-info` |
| **Return & Cancellation Reasons** | `apps/mobile/app/orders/return.jsx` | Table `ReasonOption` (`type: RETURN`, `CANCEL`) | `GET /config/reasons?type=` |
| **QC Failure & Reject Reasons** | `apps/admin/src/data/returns.js` | Table `ReasonOption` (`type: QC_FAIL`, `RETURN_REJECT`) | `GET /config/reasons?type=` |
| **Customer Support FAQs** | `apps/mobile/app/account/support.jsx` | Table `ContentPage` (`slug: faq`) | `GET /pages/faq` |
| **Legal & Grievance Prose** | `apps/mobile/app/account/policies.jsx` | Table `ContentPage` (`terms-of-use`, `privacy-policy`) | `GET /pages/:slug` |
| **Canned Support Replies** | `apps/admin/src/data/supportTickets.js`| Table `CannedReply` | Admin Support Desk |
| **Delivery & Fee Thresholds** | `apps/admin/src/data/taxShipping.js` | `StoreSettings` (`shipping.rules`, free threshold) | `GET /store/public-info` |
| **Customer & Order Mocks** | `apps/mobile/src/data/*` | Live database tables (`User`, `Order`, `Review`) | Respective REST endpoints |

---

## 3. Retained Invariant Code Allowlist
- **UI Design Tokens:** `colors.js`, `typography.js`, `spacing.js`, `radius.js` (presentation layer).
- **Static Static Reference:** Fixed Indian state list, standard HTTP status text.
- **Binary Assets:** Static app branding icons (`logo.png`, `splash.png`, onboarding illustrations).
- **Validation Rules:** Structural client schemas (e.g. 10-digit mobile number, 6-digit PIN code).

---

## 4. Automated Guard & Enforcement
- Replaced legacy import checkers with zero-tolerance `scripts/check-hardcoded-data.js`.
- Checks for unapproved hardcoded contact information, GSTINs, rupee amounts, and forbidden mock imports.
- **Audit Outcome:** Passed with **0 violations found**.
