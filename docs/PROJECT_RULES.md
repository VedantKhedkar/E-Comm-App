# BharatEcommerce – Standing Project Rules

> These rules apply to every phase, every PR, every feature. They are non-negotiable.

## Language & Runtime
- **Plain JavaScript (ES Modules) only.** No TypeScript, no transpilation step.
- Node.js ≥ 22. Express 4, Prisma 6, Zod, Next.js 14, Expo SDK 58.

## Money
- All monetary values are stored and calculated in **integer paise** (1 ₹ = 100 paise).
- The server is the **sole source of truth** for all prices, discounts, and totals.
- Reject any client request that sends price, total, discount, or tax fields.
- Never store floating-point rupee amounts in the database.

## Payments
- **COD only.** Online payments (UPI, CARD, NET_BANKING, WALLET) remain disabled with "Coming soon".

## Mobile UI
- **Frozen.** Do not change mobile screens unless explicitly instructed.
- All authenticated mobile API calls MUST pass `requiresAuth: true` on apiClient.
- Guests must NOT trigger cart, wishlist, address, or order API calls.

## Admin UI
- Follow `docs/design/admin-ui-standards.md` and Design System v2.
- No text below 13 px.
- No `DemoDataBadge` on screens connected to real data.
- No mock imports in production code paths.

## Tests
- Never mark a test PASS unless actually executed.
- Write BLOCKED + exact error if something cannot run.
- API tests run against a live local server (no mocks).

## Database
- Use local PostgreSQL (`bharat_dev`) for development and testing.
- All schema changes must produce a proper migration file under `apps/api/prisma/migrations/`.
- Never use `prisma db push` for production schema changes.
- Guard `db:test:reset` so it only drops databases whose name ends in `_test`.

## Order Numbers
- Format: `{PREFIX}{YYYYMMDD}-{RANDOM6}` where RANDOM6 is a collision-checked alphanumeric suffix.
- Never use a sequential counter as the suffix (leaks daily volume).

## Security
- Sanitize all user inputs via Zod at the route level.
- All admin routes require `role: ADMIN | STORE_OWNER | STORE_MANAGER`.
- Never log tokens, passwords, or PII.

## Code Style
- Keep modules small (< 400 lines). Split at 400.
- Each module gets: `module.routes.js`, `module.service.js`, `module.validation.js`.
- Errors thrown as `{ status, message }` objects; caught by the global error handler.
