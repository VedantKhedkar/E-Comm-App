# Dedicated Test Database Setup Guide (Neon Branching)

This guide documents how to create an isolated Neon PostgreSQL database branch for automated integration and E2E testing in BharatEcommerce.

---

## 1. Why Neon Database Branching?

Neon provides instant, copy-on-write database branching. A test branch shares zero mutable state with your development or production databases. Running destructive testing or large dataset fixtures on a branch guarantees:
- Zero data contamination of development seed records.
- Complete isolation during parallel CI/CD runs.
- Instant reset capability by re-branching from main.

---

## 2. Creating a Neon Test Branch

You can create a test branch using the Neon Console or the Neon CLI.

### Option A: Using the Neon Web Console
1. Navigate to your project on [console.neon.tech](https://console.neon.tech).
2. Open the **Branches** tab in the sidebar.
3. Click **Create Branch**.
4. Name the branch `test-runner` (parent: `main` or your active development branch).
5. Copy the connection details:
   - **Pooled connection string:** Used for application queries at runtime.
   - **Direct connection string:** Used by Prisma CLI for running migrations.

### Option B: Using the Neon CLI
```bash
# Install Neon CLI if not present
npm install -g neonctl

# Authenticate
neonctl auth

# Create branch from main
neonctl branches create --name test-runner
```

---

## 3. Configuring BharatEcommerce for Test Database

In `apps/api/.env`, add the test branch connection strings:

```env
# Dedicated Test Database (Neon Branch)
DATABASE_URL_TEST="postgresql://user:password@ep-sample-pooler.region.neon.tech/neondb?sslmode=require"
DIRECT_URL_TEST="postgresql://user:password@ep-sample.region.neon.tech/neondb?sslmode=require"
```

> [!NOTE]
> If `DATABASE_URL_TEST` and `DIRECT_URL_TEST` are defined in `apps/api/.env`, test runners (`npm test`, `e2e-playwright-runner.cjs`) automatically connect to the test database.
> If omitted, test runners log a prominent notice:
> `[WARN] DATABASE_URL_TEST not set. Running tests against development database with isolated test-run prefixes.`

---

## 4. Applying Schema & Seeding Test Branch

To prepare the fresh test branch with the statutory schema and baseline seed records:

```powershell
# 1. Generate Prisma Client
pnpm --filter @bharat/api db:generate

# 2. Deploy schema migrations to the test branch
$env:DATABASE_URL="$env:DATABASE_URL_TEST"
$env:DIRECT_URL="$env:DIRECT_URL_TEST"
npx prisma migrate deploy --schema=apps/api/prisma/schema.prisma

# 3. Seed baseline tax slabs, delivery zones, staff roles, and catalog
node apps/api/prisma/seed.js
```

---

## 5. Automated Cleanup & Reset Policy

All automated test suites in BharatEcommerce follow strict isolation rules:
- Any test-created records must use unique identifiers or timestamps (`TEST_E2E_`, `p10_`).
- All test suites must implement `after()` teardown blocks that purge only the records created during that run.
- Baseline seed records (16 categories, 42 products, 8 coupons, 6 tax slabs) are never deleted or modified by tests.
