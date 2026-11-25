# BharatEcommerce - Admin UI Standards (Design System v2)

**Version:** 2.0  
**Target:** Single-Store Owner & Store Management Console (`apps/admin`)  
**Audience:** Non-technical Indian business owners, store managers, and fulfillment operators.  
**Core Objective:** A first-time user must understand every screen within 10 seconds.

---

## 1. Visual Theme & Layout Grid

- **Base Colors:**
  - Background: Clean light neutral `#fcf9f8` (Surface)
  - Cards & Containers: Solid white `#ffffff` with subtle borders (`#e5e2e1`)
  - Primary Brand Accent: Trustworthy Bharat Blue (`#0056c3`, container `#1f6feb`)
  - Text: High-contrast charcoal `#1b1c1c` on light, secondary `#424754`
- **Grid & Dimensions:**
  - **Sidebar:** Exactly `256px` width (`w-64`). Collapses to icon rail / responsive drawer below `1100px`.
  - **Top Bar:** Exactly `64px` height (`h-16`) with sticky positioning (`sticky top-0 z-20`).
  - **Page Padding:** Exactly `32px` (`p-8`).
  - **Content Max Width:** `1280px` centered (`max-w-[1280px] mx-auto w-full`).
  - **Spacing Unit:** `8px` grid system (`gap-2` = 8px, `gap-4` = 16px, `gap-6` = 24px, `gap-8` = 32px).
  - **Card Padding:** Exactly `24px` (`p-6`).
  - **Card Gap:** Exactly `24px` (`gap-6`).
  - **Horizontal Page Scroll:** Strictly **forbidden** (`overflow-x-hidden` on outer shell). Horizontal scrolling is allowed only inside explicit table containers.

---

## 2. Typography Rules

- **Font Family:** `Inter`, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif.
- **Hierarchy:**
  - **Page Title:** `28px` semibold (`text-[28px] font-semibold leading-tight text-on-surface`).
  - **Section Title:** `20px` semibold (`text-[20px] font-semibold text-on-surface`).
  - **Card Title / Modal Header:** `16px` semibold (`text-[16px] font-semibold text-on-surface`).
  - **Body / Form Labels / Table Cells:** `14px` regular or medium (`text-[14px] leading-relaxed text-on-surface`).
  - **Secondary / Captions / Helpers:** `13px` regular (`text-[13px] leading-normal text-on-surface-variant`).
- **Strict Size Floor:** **NO visible text smaller than 13px anywhere.** (No 10px, 11px, or 12px text).
- **Line Height:** Standard `1.5` (`leading-relaxed` / `leading-normal`).
- **Casing:** **Sentence case for all headings, table headers, buttons, and labels.** NO ALL CAPS headers (e.g. use "Product name", "Created date", "Actions" instead of "PRODUCT NAME", "ACTIONS").

---

## 3. Button Standards

Buttons must follow a strictly unified set of sizes, radius, and weights:
- **Button Heights:**
  - **Default (40px):** `h-10 px-4 text-[14px] font-medium rounded-lg` — standard actions, filter triggers, search buttons.
  - **Small (32px):** `h-8 px-3 text-[13px] font-medium rounded-md` — strictly reserved for row actions inside table cells.
  - **Large (48px):** `h-12 px-6 text-[15px] font-medium rounded-xl` — strictly reserved for `/login` sign-in and major sticky form submission CTAs.
- **Variants:**
  - **Primary:** Solid brand blue (`bg-primary hover:bg-primary-container text-on-primary shadow-sm`). At most **ONE** primary button per page area.
  - **Secondary:** Clean outlined (`bg-white hover:bg-surface-container border border-outline/30 text-on-surface`).
  - **Ghost:** Borderless text button with hover highlight (`hover:bg-surface-container text-on-surface-variant hover:text-on-surface`).
  - **Danger:** Red outlined for standard triggers (`border border-red-300 text-red-600 hover:bg-red-50`); solid red (`bg-red-600 hover:bg-red-700 text-white`) **only** inside confirmation dialogs.
- **Verbs:** Every button label must start with a clear, active verb (e.g., "Add product", "Save changes", "Export CSV", "Delete category", "Sign in").
- **Secondary Actions:** Grouped neatly into a dropdown "More actions" menu rather than sprawling rows of competing buttons.
- **Icon-Only Buttons:** Must always include an explicit `title`, `aria-label`, and tooltip. Click targets must measure at least `40px` (or padded `32px` in tables).

---

## 4. Status Badges

- **Unified Size:** Fixed height `24px` (`h-6 px-2.5 text-[13px] font-medium rounded-full inline-flex items-center gap-1.5`).
- **Semantic Palette:**
  - **Success / Active / In Stock:** Soft green background (`bg-emerald-50 text-emerald-700 border border-emerald-200`).
  - **Warning / Low Stock / Pending:** Soft amber background (`bg-amber-50 text-amber-700 border border-amber-200`).
  - **Danger / Out of Stock / Cancelled:** Soft red background (`bg-rose-50 text-rose-700 border border-rose-200`).
  - **Neutral / Draft / Inactive:** Soft slate background (`bg-slate-100 text-slate-700 border border-slate-200`).
  - **Info / Processing:** Soft blue background (`bg-blue-50 text-blue-700 border border-blue-200`).
- **Density Limit:** At most **two** badges per table row.

---

## 5. Data Tables

- **Column Budget:** At most **6 visible columns**. Secondary specifications, raw JSON, or metadata are housed in a slide-over detail drawer or modal.
- **Row Height:** Minimum `56px` (`min-h-[56px]`) with vertical centering.
- **Information Wrapping:** Order IDs, SKU names, and titles wrap up to 2 lines; long text includes full string in a tooltip. No aggressive truncation with hidden overflow.
- **Header & Pinning:** Sticky table header (`sticky top-0 bg-surface-container-lowest z-10 shadow-[0_1px_0_0_#e5e2e1]`). Sticky first column for key identifiers on wider tables.
- **Scroll Isolation:** Horizontal scrolling container with visible scroll indicator, never allowing the outer browser page to scroll horizontally.
- **Row Actions:** Exactly one primary quick action (e.g. "Edit") accompanied by a "More actions" dropdown for secondary options (Duplicate, Delete, View audit).
- **Pagination & Filters:**
  - 10 rows per page by default with intuitive "Showing X to Y of Z" indicator and Previous/Next buttons.
  - Search bar plus at most **2 visible quick filters**; all additional filters live in a "More filters" popover or drawer.
- **States:** Dedicated, human-friendly Empty State, Loading Skeleton, and Network Error retry state.

---

## 6. Stat Cards (Metrics)

- **Layout:** At most 4 stat cards per row (`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6`).
- **Content:** Exactly one prominent metric number (`text-[28px] font-bold`), one descriptive title, and one short plain-language trend/note (e.g., "Compared to yesterday").
- **Honest Data Policy:** If data fails to load or API is disconnected, show a dash (`-`) and an error alert with a "Retry" button. **Never render hardcoded fake numbers.**

---

## 7. Forms & Inputs

- **Single Column Layout:** Clean single-column layout grouped into intuitive sections with clear headings and helper descriptions.
- **Labels:** Explicit labels positioned **above** inputs (`text-[14px] font-medium text-on-surface`).
- **Required Indicators:** Red asterisk (`*`) on required fields with aria-required.
- **Help Text:** Helpful plain-language explanation directly beneath the input in `13px` text.
- **Validation Errors:** Immediate inline red message beneath invalid inputs.
- **Sticky Save Bar:** For lengthy forms, a sticky bottom action bar provides continuous access to "Save changes" and "Cancel", with dirty-state tracking to warn on unsaved navigation.

---

## 8. Plain Language & Jargon Glossary

Technical terms and merchant acronyms are translated to plain, conversational English:

| Jargon / Acronym | Plain English Replacement | Description / Tooltip Hint |
| :--- | :--- | :--- |
| **RTO** | **Returned to us** | Order could not be delivered and was returned to the store. |
| **TDR / MDR** | **Payment gateway fee** | Transaction processing fee charged by the payment provider. |
| **HSN** | **Tax product code (HSN)** | Statutory Indian GST goods classification code. |
| **GMV** | **Total sales** | Total value of merchandise ordered before deductions. |
| **AOV** | **Average order value** | Average amount spent by customers per order. |
| **LTV** | **Total spent** | Lifetime revenue generated by this customer. |
| **SLA** | **Delivery promise** | Committed delivery timeframe provided to the customer. |
| **AWB** | **Tracking number** | Air Waybill / carrier tracking number for this parcel. |
| **Escrow** | **Held payment** | Funds held securely until customer delivery is verified. |
| **Cohort** | **Customer group** | Segment of customers grouped by purchase behavior. |
| **Omnichannel** | *(Removed)* | Replace with specific channels: "Store + App". |
| **Heuristics / Telemetry** | *(Removed)* | Replace with "System status" or "Activity logs". |

- **Page Subtitles:** Every administrative page features a simple one-line subtitle explaining its primary business purpose.
- **Inline Tooltips:** Unavoidable regulatory terms (like GST slabs or HSN) display a subtle info icon with a helpful tooltip.

---

## 9. Image Handling & Fallbacks

- **Component:** `ImageWithFallback` handles broken URLs, 404s, and slow networks gracefully.
- **Fallback Display:** Renders a clean neutral square with a muted Lucide icon (`ImageOff` or `Package`), maintaining aspect ratio.
- **No Broken Alt Text:** Broken image red cross or browser raw alt-text strings are never displayed to the user.

---

## 10. Accessibility (a11y) & Responsiveness

- **Contrast:** Strict minimum 4.5:1 text-to-background contrast ratio across all text and buttons.
- **Focus Indicators:** High-visibility keyboard focus rings (`focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none`).
- **Keyboard Navigation:** All dropdown menus, modal dialogs, and drawer overlays are navigable via Tab, Enter, and Escape keys.
- **Target Sizes:** Interactive click targets are at least `40px` (or `32px` for table row actions with padding).
- **Responsive Breakpoints:**
  - `1920px` & `1440px`: Full layout with 256px sidebar, max-width 1280px content area.
  - `1280px`: Full layout with adjusted card grids.
  - `1024px` to `1100px`: Sidebar collapses to icon rail or drawer to prevent table pinching.
  - No horizontal page overflow at any resolution.
