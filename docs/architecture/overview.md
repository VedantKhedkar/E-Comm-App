# BharatEcommerce — Architecture & System Overview

This document describes the architectural layout, core technology stack, design system foundations, state management patterns, and operational execution workflows for the BharatEcommerce monorepo.

---

## 1. System Vision & Domain Model
BharatEcommerce is a single-store, direct-to-consumer (D2C) e-commerce platform purpose-built for the Indian digital market:
- **Single Store Owner, Zero Sellers:** Unlike multi-vendor marketplaces (e.g. Amazon seller central), BharatEcommerce is operated by ONE merchant business. Every SKU is owned, warehoused, and dispatched directly by the store.
- **Indian Locale & Statutory Compliance First:**
  - Complete INR currency localization (`₹1,49,999`) using Indian numbering formatting (`en-IN`).
  - Strict compliance with post-Sept 22, 2025 GST reforms: slabs are centralized as `0%`, `0.25%`, `3%`, `5%`, `18%`, and `40%` with backward tax extraction formulas.
  - Consumer Protection (E-Commerce) Rules 2020: statutory disclosures for Registered Office, Grievance Officer, HSN codes, and 7-day return timelines.

---

## 2. Monorepo Organization

```text
BharatEcommerce/
├── apps/
│   ├── mobile/                  # Customer & Delivery Rider App (Expo SDK 52, React Native, Expo Router)
│   │   ├── app/                 # File-based routing (Customer tabs, Auth, Checkout, Delivery portal)
│   │   │   ├── (auth)/          # Phone OTP authentication, registration, password recovery
│   │   │   ├── (delivery)/      # Delivery rider fleet execution portal (OTP handover, COD receipts)
│   │   │   ├── (tabs)/          # Customer navigation (Home, Categories, Explore, Cart, Account)
│   │   │   ├── account/         # Profile, addresses, policy CMS, support desk, notifications
│   │   │   ├── checkout/        # Address selection, delivery slot, payment gateway simulation
│   │   │   ├── orders/          # Live delivery tracking, order history, GST tax invoices
│   │   │   ├── reviews/         # Verified buyer reviews and star ratings
│   │   │   ├── design-system.jsx# Component visual verification gallery (gated by __DEV__)
│   │   │   └── screen-index.jsx # Complete 42-screen developer directory (gated by __DEV__)
│   │   ├── assets/              # Local icons, splash screens, vector graphics
│   │   └── src/                 # Reusable components, state stores, constants, mock datasets
│   │       ├── components/      # Button, Input, SearchBar, Card, Badge, Header, etc.
│   │       ├── constants/       # colors.js, typography.js, spacing.js, gst.js, config.js
│   │       ├── data/            # Mock products (24), categories (6), banners, user, reviews
│   │       ├── store/           # authStore.js, cartStore.js, wishlistStore.js (Zustand)
│   │       └── utils/           # Currency, date, pricing, GST calculations
│   │
│   └── admin/                   # Store Owner Administration Portal (Next.js 14 App Router, Tailwind CSS)
│       └── src/
│           ├── app/             # App router pages (29 routes: 18 Stitch screens + 7 Phase 06B modules + login)
│           │   ├── (admin)/     # Layout with Sidebar and TopNav
│           │   │   ├── dashboard/       # Executive KPI cards, sales charts, fulfillment donut
│           │   │   ├── orders/          # Orders fulfillment table, invoice generation, status transitions
│           │   │   ├── products/        # Catalog management, multi-variant form, specifications, SEO
│           │   │   ├── inventory/       # Stock auditing, reorder alerts, low-stock thresholding
│           │   │   ├── categories/      # Multi-level taxonomy and category hierarchy manager
│           │   │   ├── customers/       # Customer directory, lifetime value metrics, account status
│           │   │   ├── delivery-partners# Fleet logistics, carrier API configs, SLA metrics
│           │   │   ├── coupons/         # Discount vouchers, minimum order rules, validity periods
│           │   │   ├── banners/         # Promotional hero banners, priority scheduling, viewport previews
│           │   │   ├── homepage-cms/    # Storefront section manager, drag ordering, layout widgets
│           │   │   ├── payments/        # Financial settlements, TDR math, net payouts, gateway logs
│           │   │   ├── reports/         # Analytics hub, revenue breakdowns, top SKUs, customer cohorts
│           │   │   ├── reviews/         # Moderation queue, verified buyer badges, spam filtering
│           │   │   ├── support/         # Customer support inbox, ticket lifecycle, SLA escalation
│           │   │   ├── notifications/   # Push/SMS broadcast composer, audience segmentation
│           │   │   ├── returns/         # Reverse logistics, return reasons, partner assignment, refunds
│           │   │   ├── content-pages/   # Legal, policy & about CMS editor
│           │   │   ├── tax-shipping/    # GST registrations, statutory disclaimer, shipping rate zones
│           │   │   ├── settings/        # Store profile, CIN/PAN/GSTIN, brand identity, maintenance mode
│           │   │   ├── staff/           # Staff accounts, RBAC role permissions
│           │   │   ├── audit-logs/      # Immutable security log trail
│           │   │   └── help/            # Store owner knowledgebase and documentation
│           │   └── login/       # Admin authentication screen
│           ├── components/      # UI components, data tables, SVG charts, modals, drawers
│           ├── data/            # Realistic Indian mock datasets for all 29 admin modules
│           ├── lib/             # config.js, gst.js (GST slabs, statutory notices, math)
│           └── store/           # adminContext.jsx (session, reactive store mutations)
│
├── docs/                        # Architecture specs, launch checklists, audit reports
├── scripts/                     # Verification test suites, Playwright audits, linting tools
└── StichUiAll/                  # Design references (Screenshots & HTML)
```

---

## 3. Technology Stack Summary

| Layer | Customer Mobile App | Store Owner Admin Web |
| :--- | :--- | :--- |
| **Framework** | React Native, Expo SDK 52, Expo Router v3 | Next.js 14 (App Router) |
| **Language** | Plain JavaScript / JSX (Strictly no TypeScript) | Plain JavaScript / JSX (Strictly no TypeScript) |
| **Styling** | StyleSheet with centralized design tokens | Tailwind CSS v3 with Stitch tokens |
| **Typography** | Inter, Roboto, System Fonts | Inter (Google Fonts) |
| **Icons** | `lucide-react-native` | `lucide-react` |
| **State Management**| Zustand (with AsyncStorage persistence) | React Context + LocalStorage persistence |
| **Charts** | Native SVG bezier curves and sparklines | Pure Native SVG responsive charts |
| **Testing** | Node.js verification scripts & Expo Doctor | Playwright 1440px visual & click tests |

---

## 4. How to Run Each Application

### 4.1 Prerequisites
- Node.js `v22.12.0` or higher (Expo SDK 58 recommends `22.13+`).
- pnpm `v9.0` or higher (`corepack enable pnpm`).

### 4.2 Installation
From the repository root:
```bash
pnpm install
```

### 4.3 Running the Mobile Customer & Delivery App
```bash
# Start the Expo development server:
pnpm mobile:start

# Or navigate directly:
cd apps/mobile
npx expo start
```
- Press `a` for Android emulator, `i` for iOS simulator, or `w` for web preview.
- To open the **Delivery Rider Fleet Portal**, navigate to `/login` within the delivery group or select "Delivery Fleet" from the customer account switch.
- To open the **Design System Gallery**, navigate to `/design-system` (available when `__DEV__` is true).
- To open the **42-Screen Customer Directory**, navigate to `/screen-index` (available when `__DEV__` is true).

### 4.4 Running the Store Owner Admin Portal (Dev Mode)
```bash
# Start the Next.js dev server from root:
pnpm admin:dev

# Dev server runs on http://localhost:3000 (or http://localhost:3002 if port 3000 is occupied)
```
Default administrator credentials:
- **Email:** `rajesh.admin@bharatecommerce.in`
- **Password:** `Admin@Bharat2024`

### 4.5 Building and Running Admin in Production Mode
```bash
# Create optimized production build:
pnpm admin:build

# Launch production server:
pnpm admin:start
```

### 4.6 Running Automated Test & Verification Suites
```bash
# Monorepo linting:
node scripts/lint.js

# Cart & Delivery Math verification:
node scripts/test-cart-math.js
node scripts/test-delivery-math.js

# Admin Data Tables & Batch Interactions:
node scripts/test-admin-tables.js
node scripts/test-admin-batch-a-interactions.js
node scripts/test-admin-batch-b-interactions.js
node scripts/test-admin-phase-06b-logic.js

# Admin Dev Server Route Audit (all 29 routes):
node scripts/test-admin-dev-routes.js

# Playwright 1440px Visual & Click Audit:
node scripts/run-playwright-audit.js

# Product Mock Data Field Alignment:
node scripts/check-mock-data-alignment.js
```
