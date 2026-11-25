PHASE 10D: ADMIN UI SIMPLIFICATION (admin design system v2). Phase 10C is approved. Do NOT change the API, database or apps/mobile. This phase only changes how apps/admin looks and reads. All existing functionality must keep working.

THE PROBLEM
The admin dashboard (built from dense Stitch screens) is too cramped, text is too small (10 to 12px), buttons and badges are inconsistent, tables are cut off on the right, order IDs wrap onto several lines, broken images show alt text, there is jargon with no explanation, there are too many competing buttons and widgets per screen, and hardcoded numbers appear next to real data. The store owner is not a technical person. GOAL: a first-time user understands every screen within 10 seconds.
The Stitch layout rule is replaced for the admin by this phase's standards. Keep: brand colors (primary blue, white cards, light gray background), Inter font, Lucide icons.

RULES
- Node v22.12.0 accepted. Plain JavaScript, no TypeScript. Add no new dependencies unless essential (explain any you add).
- Never weaken or delete tests. If the UI change breaks a test selector, update the selector. All browser E2E tests must still pass.
- Do not mark anything PASS unless you actually ran it. Unrunnable items: BLOCKED with the exact error.
- Never print secrets, hostnames or connection details.

PART A: STANDARDS DOCUMENT (write first: docs/design/admin-ui-standards.md)
Define, with exact values:
- Layout: sidebar 256px, top bar 64px, page padding 32px, content max width 1280px centered, 8px spacing grid, card padding 24px, gap 24px.
- Typography: page title 28px semibold, section title 20px, card title 16px semibold, body 14px, secondary text 13px. NO text smaller than 13px anywhere. Line height 1.5. Sentence case for all headings and labels (no ALL CAPS labels).
- Buttons: ONE set of sizes: default 40px height, small 32px (only for row actions inside tables), large 48px (login and form submit only). Variants: primary, secondary (outlined), ghost, danger (red outlined; solid red only inside confirm dialogs). Same radius and font weight everywhere. Labels start with a verb ("Add product", "Save changes"). At most ONE primary button per page area. Secondary actions go into a "More actions" menu. Icon-only buttons need a tooltip and aria-label.
- Badges: one size, semantic colors, at most two per table row.
- Tables: at most 6 visible columns (extra details go into a detail drawer), min row height 56px, no truncation of key information (wrap to 2 lines, full text in a tooltip), sticky header and sticky first column, horizontal scroll only inside the table container (never the page), one main row action plus a "More" menu, 10 rows per page by default with clear paging, search plus at most 2 visible filters (the rest under "More filters"), clear loading, empty and error states.
- Stat cards: at most 4 per row, one number, one short plain-language note. When data fails to load, show "-" and an error banner with a Retry button, never fake numbers.
- Forms: single column grouped in sections with headings, labels above inputs, help text, required markers, inline errors, sticky save bar, warn on unsaved changes.
- Language: plain words. A glossary table mapping jargon to plain wording, for example RTO to "Returned to us", TDR/MDR to "Payment gateway fee", HSN to "Tax product code (HSN)", GMV to "Total sales", AOV to "Average order value", LTV to "Total spent", SLA to "Delivery time promise", AWB to "Tracking number", Escrow to "Held payment", Cohort to "Customer group", Omnichannel, Heuristic, Telemetry and similar words removed. Every page gets a one-line subtitle in simple words saying what the page is for. Unavoidable terms get a small info tooltip.
- Remove or hide decorative and low-value widgets (fake "live" pills, gateway and partner badges, auto-moderation engine panels and similar). List everything removed or moved under "Advanced" in docs/admin-ui-migration-status.md.
- Images: an ImageWithFallback component (neutral placeholder with an icon). Never show broken-image alt text.
- Accessibility: contrast at least 4.5:1, visible focus rings, keyboard-usable menus and dialogs, click targets at least 40px.
- Responsive: verify at 1920, 1440, 1280 and 1024 wide. Sidebar collapses to icons or a drawer below 1100px. No horizontal page scroll, no cut-off columns.

PART B: SHARED COMPONENTS (apps/admin/src/components)
Build or refactor: PageHeader (title, plain subtitle, primary action, More actions menu), StatCard, DataTable (toolbar, filters, paging, sticky header, loading, empty, error), StatusBadge, Button and IconButton, FormSection and FormField, ConfirmDialog, EmptyState, InlineHelp (tooltip), ImageWithFallback, DemoDataBadge, MoreMenu.

PART C: SHELL
- Sidebar: group the links under plain headings with collapsible groups: Overview (Dashboard); Catalog (Products, Categories, Inventory); Orders and delivery (Orders, Returns, Delivery partners); Customers (Customers, Reviews, Support); Marketing (Banners and homepage, Coupons and offers, Notifications); Money (Payments, Reports); Settings (Store settings, Tax and delivery, Content pages, Staff and roles, Audit log, Help). Counts only where the owner must act (for example returns waiting).
- Top bar: page title or breadcrumb, search, notifications, profile menu containing logout. Remove clutter pills (currency, hub, fake status).
- Dashboard: a "Getting started" checklist card for new owners (Add categories, Add products, Add a banner, Set delivery and tax, Invite staff) with progress computed from real data when available.

PART D: CONVERT THESE SCREENS NOW (to the new standards)
Login, Dashboard (simplify to 4 key numbers, one sales chart, recent orders, low stock list), Products (list and create/edit form), Categories, Banners (list and form), Homepage sections.
All other admin screens must keep working with the new shell and global typography: show a "Demo data" badge (DemoDataBadge, tooltip: "This page shows sample data. It will be connected to real data in a later phase.") next to their title, and list them as "legacy, to convert" in docs/admin-ui-migration-status.md. Verify none of them overflow or break at 1440, 1280 and 1024.

PART E: PLACEHOLDER AND DATA ISSUES
- Flag in docs/placeholders.md: generic product names (Artisanal Heritage Craft Collection #n), repeated review text, mismatched thumbnails, hardcoded KPI numbers.
- Make mock data realistic where it affects layout testing: unique product names, a few very long names to test wrapping. Do not invent the final brand content.
- Fix hardcoded numbers on connected screens so they come from real API data or show "-".

VERIFICATION (real output only)
Write and run Playwright checks on all converted screens at 1440, 1280 and 1024 wide: no horizontal page scroll; no visible text below 13px (computed styles); all buttons within the allowed heights; no broken images; no table column cut off; every table has loading, empty and error states. Take before and after screenshots into docs/design/admin-v2/ with an index.html (before left, after right, each at 1440 and 1280). Run all existing E2E tests, API tests, admin unit tests, monorepo lint and the admin production build. Show real output with test names.

REPORT AND STOP
docs/reports/phase-10d.md: files created and modified, what changed per screen, what was removed or hidden, remaining legacy screens, tests with names, specific remaining issues, PASS/FAIL/BLOCKED checklist. Do not convert the remaining legacy screens. Update PHASE_STATUS.md. Show the report and STOP.