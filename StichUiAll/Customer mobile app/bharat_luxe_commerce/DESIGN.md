---
name: Bharat Luxe Commerce
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#444653'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#757684'
  outline-variant: '#c4c5d5'
  surface-tint: '#3755c3'
  primary: '#00288e'
  on-primary: '#ffffff'
  primary-container: '#1e40af'
  on-primary-container: '#a8b8ff'
  inverse-primary: '#b8c4ff'
  secondary: '#9d4300'
  on-secondary: '#ffffff'
  secondary-container: '#fd761a'
  on-secondary-container: '#5c2400'
  tertiary: '#003d27'
  on-tertiary: '#ffffff'
  tertiary-container: '#00563a'
  on-tertiary-container: '#3fd298'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dde1ff'
  primary-fixed-dim: '#b8c4ff'
  on-primary-fixed: '#001453'
  on-primary-fixed-variant: '#173bab'
  secondary-fixed: '#ffdbca'
  secondary-fixed-dim: '#ffb690'
  on-secondary-fixed: '#341100'
  on-secondary-fixed-variant: '#783200'
  tertiary-fixed: '#6ffbbe'
  tertiary-fixed-dim: '#4edea3'
  on-tertiary-fixed: '#002113'
  on-tertiary-fixed-variant: '#005236'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 48px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 26px
    fontWeight: '700'
    lineHeight: 34px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  price-hero:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: -0.02em
  price-card:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '700'
    lineHeight: 24px
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-xs:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '700'
    lineHeight: 14px
    letterSpacing: 0.03em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-desktop: 1.5rem
  margin: 1rem
  margin-desktop: 2.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

This design system defines a high-trust, polished single-store e-commerce experience tailored for modern Indian consumers. Blending the transactional clarity and velocity of India's premier marketplaces with the refined whitespace and quiet confidence of international luxury retail, the visual environment prioritizes legitimacy, performance, and immediate value perception.

The design movement is **Corporate Modern with Warm Retail Tactility**. It eschews hyper-trendy, illegible quirks in favor of high typographic rigor, hyper-organized data density, clean white canvases, and decisive functional color cues. The interface must communicate rock-solid reliability—crucial for high-ticket digital transactions and prepaid Indian payment gateways (UPI, Cards, EMI)—while maintaining an energetic, celebratory commercial rhythm through warm amber highlights and vibrant promotional tags.

## Colors

The palette balances transactional authority with energetic mercantile incentives:

- **Primary (`#1E40AF` - Trust Indigo):** Anchors core brand presence, primary checkout pathways, top app bars, active navigational states, and verified seller badges.
- **Secondary (`#F97316` - Energetic Saffron Amber):** Drives urgency, "Buy Now" triggers, flash-sale ribbons, ratings stars, and high-impact discount indicators.
- **Tertiary (`#10B981` - Emerald Success):** Reserved for financial affirmations, order confirmed screens, stock availability ("In Stock"), free delivery callouts, and coupon applied notices.
- **Functional Semantics:**
  - **Error (`#EF4444`):** Out-of-stock indicators, validation alerts, and price drops / cancellation notices.
  - **Warning (`#F59E0B`):** "Only 2 left", delivery delay warnings, and expiring offers.
- **Neutrals & Surfaces:**
  - Canvas base relies on crisp `#FFFFFF` for product card surfaces, backed by `#F8FAFC` for page canvases and contrast trays.
  - Text typography strictly leverages `#0F172A` (Slate 900) for uncompromised contrast against pure white, with `#64748B` (Slate 500) for secondary metadata, specs, and disclaimers.
  - Dividers and structural borders exclusively employ `#E2E8F0` (Slate 200).

## Typography

Typography prioritizes hyper-legibility across dense price tiers and technical specifications:

- **Typeface Selection:** Inter handles all display, body, and tabular numeral requirements. Its tall x-height and neutral geometric structure eliminate rendering artifacts on low-cost and high-density mobile screens alike.
- **Mobile Readability Rule:** Body copy never dips below 16px (`body-md`) for primary descriptions or form field entries on mobile screens to prevent auto-zooming and eye fatigue.
- **Indian Currency & Number Formatting:** Price tags require explicit visual weight and formatting standardizing the Indian numbering grouping system (`₹1,29,999` rather than `₹129,999`). 
  - The currency symbol (`₹`) is rendered in the same weight as the integer, baseline-aligned, with a hairline non-breaking space separating the glyph from digits.
  - Strikethrough Maximum Retail Price (MRP) text is always displayed in `label-md` Slate 500 (`#64748B`), directly juxtaposed with the percentage-off badge in bold emerald green or amber.

## Layout & Spacing

The layout model is a flexible fluid grid engineered for rapid horizontal scanning on mobile handheld devices and organized multi-column filtering on desktop:

- **Desktop (1024px+):** 12-column grid with `1.5rem` (24px) gutters and a max-width container capped at `1280px` centered with `margin-desktop` (40px). Product grids render 4 columns; listing screens pair a 3-column sticky filter sidebar with a 9-column dynamic product canvas.
- **Tablet (768px - 1023px):** 8-column layout with `1rem` (16px) gutters and `1.5rem` page margins. Grids reflow cleanly into 3 columns.
- **Mobile (< 768px):** 4-column layout with `1rem` margins and `0.75rem` gutters. Product catalog views switch to a balanced 2-column card arrangement or single-column rich feed.
- **Safe Area Insets:** All mobile containers factor in bottom-app-bar clearance (`56px` height + `env(safe-area-inset-bottom)`), ensuring sticky transactional bars never obscure standard catalog content.

## Elevation & Depth

This system avoids muddy multi-layered drop shadows, employing crisp low-contrast delineations paired with subtle, ambient daylight diffusions:

- **Level 0 (Flat Surface):** Default card and canvas state. Uses a 1px solid border (`#E2E8F0`) over `#FFFFFF` without shadow. Used for inline specifications, table cells, and secondary card containers.
- **Level 1 (Ambient Product Elevation):** `box-shadow: 0 1px 3px rgba(15, 23, 42, 0.05), 0 1px 2px rgba(15, 23, 42, 0.03)`. Applied to standard product listing cards, chips, and horizontal category scrollers.
- **Level 2 (Hover & Active Product):** `box-shadow: 0 4px 6px -1px rgba(15, 23, 42, 0.08), 0 2px 4px -2px rgba(15, 23, 42, 0.04)`. Applied to hovered desktop cards and active dropdowns.
- **Level 3 (Floating Bars & Modals):** `box-shadow: 0 10px 15px -3px rgba(15, 23, 42, 0.1), 0 4px 6px -4px rgba(15, 23, 42, 0.05)`. Applied to the sticky mobile CTA bar, bottom sheet drawers, address selectors, and pincode checkers.
- **Backdrop Blur:** Glass overlays for modals and sticky headers leverage `backdrop-filter: blur(8px)` with `background: rgba(255, 255, 255, 0.92)` to preserve contextual scroll position.

## Shapes

The design system maintains a modern, balanced shape geometry calibrated to `roundedness: 2`:

- **Standard Containers & Cards:** Set to `rounded-xl` (12px / `0.75rem`), creating a soft, approachable silhouette that feels contemporary yet compact enough to prevent dead corner space in tight multi-column grids.
- **Interactive Controls (Inputs, Buttons):** Standardized at `8px` (`rounded-md` / `0.5rem`) for high-precision tactile recognition.
- **Badges, Tags, & Status Pills:** Full-pill treatment (`9999px`) applied to discount badges, pincode indicators, and order tracking tags to contrast against structural card shapes.
- **Hero Image Viewports:** 12px corners on product cards; clipped neatly to prevent image bleed.

## Components

### Buttons & CTAs
- **Primary Action (Add to Cart / Confirm):** Solid `#1E40AF`, `#FFFFFF` label text, `48px` default height (minimum `44px` on mobile for tap target compliance), `rounded-md` (8px), font weight 600.
- **Secondary Action (Buy Now / Express Checkout):** Solid `#F97316`, white label text, `48px` height. Provides instant visual bifurcation between standard cart additions and urgent immediate purchases.
- **Outlined / Ghost:** `#FFFFFF` fill, 1px border `#E2E8F0`, text `#0F172A`. Active states transition to subtle `#F8FAFC`.

### Product Cards
- **Architecture:** Crisp `#FFFFFF` surface container with Level 1 ambient elevation and 1px border `#E2E8F0`. 
- **Image Tray:** Fixed 1:1 or 3:4 aspect ratio with neutral background fill (`#F8FAFC`), padded to ensure hero photography never touches edges. 
- **Discount & Offer Badges:** Positioned top-left of the image. Pill badge with `#ECFDF5` emerald background and `#047857` green text declaring the specific savings (e.g., `"42% OFF"`).
- **Price Block:** Visual hierarchy stack:
  1. Current selling price in `price-card` (`#0F172A`).
  2. Original MRP strikethrough in `label-md` (`#64748B`).
  3. Savings difference in bold green.
- **Delivery Estimate Chips:** Nested inline below pricing (e.g., `"FREE Delivery by Tomorrow, 2 PM"` with a Lucide `Truck` icon in `#10B981`).

### Form Inputs & Pincode Checker
- **Inputs:** `48px` height, 12px horizontal padding, `#FFFFFF` surface, 1px `#CBD5E1` border. Active focus shifts border to 1.5px `#1E40AF` with a subtle focus ring (`ring-2 ring-blue-100`).
- **Pincode Delivery Box:** Inline lockup with single-tap `"Check"` action text in primary blue, providing immediate regional SLA feedback (Cash on Delivery availability, estimated delivery date).

### Checkboxes & Radios
- Size: `20x20px` touch frame nested within a `44px` invisible target zone.
- Border: 1.5px `#94A3B8`. Selected state renders `#1E40AF` fill with sharp white Lucide checkmark/dot indicator.

### Sticky Bottom Mobile Action Bar
- Docked fixed to bottom (`bottom: 0`, left/right `0`).
- Dual button split: 50% width Outlined `"Add to Cart"` + 50% width Solid Amber `"Buy Now"`.
- Total height `64px` plus safe-area margin bottom. Pure white background with Level 3 ambient top shadow.

### Mobile Navigation (5-Tab Bottom Bar)
- Tabs: Home, Categories, Explore/Deals, Orders, Account.
- Height: `56px` + safe area. Lucide line iconography (`stroke-width: 1.75`), 24px icon box with `label-xs` (11px) text label beneath. Active tab shifts to `#1E40AF` fill/stroke; inactive defaults to `#64748B`.

### Admin & Inventory Patterns
- Data tables feature alternate row striping (`#FFFFFF` to `#F8FAFC`), compact 40px cell heights, sticky horizontal header bar with 1px bottom border, and micro status pills (`In Stock`, `Low Stock`, `Out of Stock`).