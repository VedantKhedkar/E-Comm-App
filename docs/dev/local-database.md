# Local PostgreSQL Setup

## Environment Variables

Set these in `apps/api/.env`:

```env
# Local PostgreSQL (development)
DATABASE_URL="postgresql://postgres:password@localhost:5432/bharat_dev"
DIRECT_URL="postgresql://postgres:password@localhost:5432/bharat_dev"

# Local PostgreSQL (test – only used by db:test:reset and test suite)
DATABASE_URL_TEST="postgresql://postgres:password@localhost:5432/bharat_test"
DIRECT_URL_TEST="postgresql://postgres:password@localhost:5432/bharat_test"

# Neon (kept for production reference – do not activate during local dev)
# NEON_DATABASE_URL="postgresql://neondb_owner:...@ep-rapid-pond-bdapm7tg-pooler.c-8.us-east-2.aws.neon.tech/neondb?sslmode=require"
```

## Creating the Local Databases

```sql
-- Connect as postgres superuser
CREATE DATABASE bharat_dev;
CREATE DATABASE bharat_test;
```

Or via psql:
```bash
psql -U postgres -c "CREATE DATABASE bharat_dev;"
psql -U postgres -c "CREATE DATABASE bharat_test;"
```

## Running Migrations

```bash
# Migrate dev database
pnpm --filter @bharat/api db:migrate

# Seed reference data (idempotent, prod-safe)
pnpm --filter @bharat/api db:seed

# Seed demo data (dev/test only)
pnpm --filter @bharat/api db:seed:demo
```

## Resetting the Test Database

```bash
pnpm --filter @bharat/api db:test:reset
```

This script:
1. Verifies `DATABASE_URL_TEST` ends in `_test` (refuses otherwise).
2. Drops and recreates `bharat_test`.
3. Runs `prisma migrate deploy` against it.

## Switching Between Local and Neon

To switch to Neon, copy the Neon URL into `DATABASE_URL` and `DIRECT_URL`. To return to local, restore the `localhost` URLs.

> [!WARNING]
> Never run `db:test:reset` or `db:seed:demo` against a production or Neon database.
