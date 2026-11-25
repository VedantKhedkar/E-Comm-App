PHASE 14: DELIVERY MODULE AND FINAL STATIC-DATA CLEANUP. Follow docs/PROJECT_RULES.md and docs/dev/module-template.md. Admin screens use docs/design/admin-ui-standards.md. Mobile UI stays frozen. No deployment, no online payments, no maps SDK (navigation opens the external maps app), no live GPS tracking, no push.

SPEED RULES
Write only the tests listed at the end. No Playwright, no screenshots. Keep the report to 40 lines.

API AND ADMIN
1. Delivery partners: admin list, create (creates the partner user with PIN), edit, activate and deactivate, zone and vehicle info, KYC status field (manual), cash-in-hand and delivery counts from real data.
2. Assignment: admin assigns or reassigns a partner to an order (Orders screen enables the Assign partner action; the order state machine gets DISPATCHED when assigned and picked up). A partner can accept or reject an assignment (reject needs a reason and returns the order to unassigned). Partners only see their own assignments (IDOR safe).
3. Partner flow: picked up, out for delivery (generate a delivery OTP, hashed, shown to the customer in the order screen and as an in-app notification; also printed by the dev SMS console in development), reached, OTP confirmation marks the order DELIVERED, sets COD payment as collected and adds the amount to the partner's cash in hand. Wrong OTP attempts are limited. Failed delivery with reason, note and reschedule date returns the order to the right state; repeated failure rules from store settings.
4. Earnings: per-delivery pay from settings (base pay plus optional distance bonus field), history and totals per day and week from real data.
5. COD remittance: partner hands over cash; admin records a remittance (amount, reference); cash in hand decreases; admin Payments screen gets the COD cash matrix from real data.
6. Customer tracking: order detail shows partner name, phone, the delivery OTP while out for delivery and the status timeline from history; the screen refreshes every 30 seconds while open.
7. Admin Delivery partners screen converted to v2 and connected; remove fake carriers and fake performance numbers.

DELIVERY APP (apps/mobile, delivery group; no visual changes)
Connect every screen to the API: login (already), dashboard (duty toggle persisted on the server, today's deliveries, earnings, cash in hand), assigned orders with accept and reject, order details, external maps navigation, status steps, OTP handover with real verification, failed delivery, history, earnings, profile. Delete all delivery mock data and mock store logic.

SEED DATA
Extend db:seed:demo with partners, assignments, delivery history and remittances consistent with orders.

FINAL CLEANUP
1. Delete every remaining mock data file, mock service and mock store from apps/mobile and apps/admin, and every DemoDataBadge usage. The mock-import guard must pass with ZERO allowlist entries.
2. Dev-only routes (design system gallery, screen index) stay reachable only when __DEV__ is true.
3. Update docs/static-data-status.md (all done), docs/placeholders.md (everything the owner must replace before launch) and README.md (how to run the API, admin and mobile locally with local PostgreSQL, seed commands, test accounts and their dev passwords from docs/database/seed-accounts.md).
4. PHASE_STATUS.md: mark development complete and list "Later, only when asked: security hardening, SMS and payment providers, deployment".

TESTS (write only these, real output)
Delivery state transitions through the state machine (assign, accept, reject, pick up, OTP delivered, failed, reassign); wrong OTP limits; partner IDOR; COD collected and cash-in-hand math and remittance; earnings math; the service smoke test extended to the delivery services. Then run pnpm verify once and report any BLOCKED item with the exact error.

REPORT AND STOP
docs/reports/phase-14.md, at most 40 lines. Show the report and STOP.