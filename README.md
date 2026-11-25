# BharatEcommerce

A modern, high-performance, single-store e-commerce platform engineered specifically for Indian digital commerce (Flipkart-style customer experience, single store owner, zero external sellers).

---

## 1. Monorepo Architecture

```text
BharatEcommerce/
├── apps/
│   ├── mobile/         # Customer Shopping App & Delivery Fleet Rider Portal (Expo SDK 52 + React Native)
│   ├── admin/          # Store Owner Admin Management Web Portal (Next.js 14 App Router + Tailwind)
│   └── api/            # Express.js REST API + Prisma ORM + PostgreSQL
├── docs/
│   ├── architecture/   # System overview and architectural blueprints
│   ├── database/       # Schema documentation and seed accounts directory
│   ├── design/         # Admin UI standards and screen inventory
│   ├── placeholders.md # Pre-launch checklist for store owner
│   ├── static-data-status.md # Complete audit of live API integration
│   └── reports/        # Phase completion reports (Phase 01 through Phase 14)
├── scripts/            # Linting tools, smoke tests, and mock-import guards
├── PHASE_STATUS.md     # Phase milestone tracker
└── package.json        # Workspace root package definition
```

---

## 2. Technology Stack & Key Policies

- **Customer Shopping App:** React Native, Expo SDK 52, Expo Router v3, Zustand, TanStack Query, `lucide-react-native`.
- **Delivery Partner Portal:** Integrated into `apps/mobile/app/(delivery)` with real-time assignment acceptance, pickup, OTP handover, and COD cash reconciliation.
- **Store Owner Admin Web:** Next.js 14 (App Router), Tailwind CSS v3, Design System v2, `lucide-react`.
- **Backend API:** Node.js Express, Prisma ORM, PostgreSQL database, JWT authentication with role-based access control (RBAC).
- **Language Policy:** Plain JavaScript (ESM) / JSX across the entire monorepo (strictly no TypeScript).
- **Currency & Taxation:** Strict integer paise math (₹1 = 100 paise), post-Sept 22 2025 Indian GST reform slabs (0%, 0.25%, 3%, 5%, 18%, 40%).

---

## 3. Getting Started Locally

### Prerequisites
- Node.js >= `22.12.0`
- pnpm >= `9.0.0`
- PostgreSQL 15+ (local instance or managed cloud instance)

### Setup & Database Migration
```bash
# Install workspace dependencies
pnpm install

# Configure environment files
# Copy apps/api/.env.example -> apps/api/.env and update DATABASE_URL

# Generate Prisma Client & Run Migrations
pnpm db:generate
pnpm db:migrate

# Seed Database with Realistic Demo Data (Categories, Products, Customers, Orders, Fleet)
pnpm db:seed:demo
```

---

## 4. How to Run Each Application

### 1. Backend REST API (Port 4000)
```bash
pnpm api:dev
# Health check: http://localhost:4000/api/v1/health
```

### 2. Admin Web Portal (Port 3000)
```bash
pnpm admin:dev
# Access portal: http://localhost:3000/login
```

### 3. Customer & Delivery Mobile App (Port 8081)
```bash
pnpm mobile:start
# Open on Android Emulator (press 'a') or scan QR code in Expo Go
```

---

## 5. Seed Accounts Directory (Development & Testing)

All seed accounts use the default development password:
**`Admin@Bharat2026!`** (from `DEFAULT_DEV_PASSWORD` in `apps/api/.env`).

| Application | User Type | Identifier / Email | Phone | Credentials |
| :--- | :--- | :--- | :--- | :--- |
| **Admin Portal** | Store Owner | `owner@bharatecommerce.in` | `+91 98201 11223` | `Admin@Bharat2026!` |
| **Admin Portal** | Store Manager | `ananya.ops@bharatecommerce.in` | `+91 98202 22334` | `Admin@Bharat2026!` |
| **Admin Portal** | Support Lead | `pooja.sup@bharatecommerce.in` | `+91 98111 44556` | `Admin@Bharat2026!` |
| **Delivery App** | Fleet Driver (Ramesh) | `ramesh.verma@bharatecommerce.in` | `+91 98201 44521` | PIN: `1234` |
| **Delivery App** | Fleet Driver (Suresh) | `suresh.patil@bharatecommerce.in` | `+91 97654 32180` | PIN: `1234` |
| **Customer App** | Elite Customer | `rahul.sharma@gmail.com` | `+91 98201 88921` | SMS OTP (logged to API console) |

*For complete account listings, consult [`docs/database/seed-accounts.md`](file:///c:/Users/lenovo/Desktop/All%20Ready%20Products/BharatEcommerce/docs/database/seed-accounts.md).*

---

## 6. Verification & Automated Quality Checks

```bash
# 1. Run Mock-Import Guard (ensures zero forbidden mocks in code paths)
node scripts/check-hardcoded-data.js

# 2. Run Monorepo AST Syntax & Lint Audit
pnpm mobile:lint

# 3. Compile Production Admin Web Build
pnpm admin:build

# 4. Export Android Hermes Bytecode Bundle
pnpm --filter @bharat/mobile run export:android

# 5. Run Delivery Flow Integration Test Suite
node --test apps/api/tests/delivery-flow.test.js
```
