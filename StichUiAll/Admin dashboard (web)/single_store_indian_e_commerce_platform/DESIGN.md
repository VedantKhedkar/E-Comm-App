---
name: Single-Store Indian E-Commerce Platform
colors:
  surface: '#fcf9f8'
  surface-dim: '#dcd9d9'
  surface-bright: '#fcf9f8'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f6f3f2'
  surface-container: '#f0eded'
  surface-container-high: '#eae7e7'
  surface-container-highest: '#e5e2e1'
  on-surface: '#1b1c1c'
  on-surface-variant: '#424754'
  inverse-surface: '#303030'
  inverse-on-surface: '#f3f0ef'
  outline: '#727786'
  outline-variant: '#c2c6d6'
  surface-tint: '#0059c8'
  primary: '#0056c3'
  on-primary: '#ffffff'
  primary-container: '#1f6feb'
  on-primary-container: '#fefcff'
  inverse-primary: '#afc6ff'
  secondary: '#875200'
  on-secondary: '#ffffff'
  secondary-container: '#fd9e00'
  on-secondary-container: '#653c00'
  tertiary: '#0b6b1d'
  on-tertiary: '#ffffff'
  tertiary-container: '#2e8534'
  on-tertiary-container: '#f7fff1'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d9e2ff'
  primary-fixed-dim: '#afc6ff'
  on-primary-fixed: '#001944'
  on-primary-fixed-variant: '#004299'
  secondary-fixed: '#ffddba'
  secondary-fixed-dim: '#ffb866'
  on-secondary-fixed: '#2b1700'
  on-secondary-fixed-variant: '#673d00'
  tertiary-fixed: '#9df898'
  tertiary-fixed-dim: '#82db7e'
  on-tertiary-fixed: '#002204'
  on-tertiary-fixed-variant: '#005312'
  background: '#fcf9f8'
  on-background: '#1b1c1c'
  surface-variant: '#e5e2e1'
typography:
  display:
    fontFamily: Inter
    fontSize: 40px
    fontWeight: '800'
    lineHeight: 48px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.015em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-md-mobile:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '700'
    lineHeight: 28px
    letterSpacing: -0.005em
  headline-sm:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
  title-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 22px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-lg-bold:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '700'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-md-bold:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '700'
    lineHeight: 20px
  price-lg:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '800'
    lineHeight: 34px
    letterSpacing: -0.02em
  price-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '800'
    lineHeight: 26px
    letterSpacing: -0.01em
  price-sm:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '700'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.02em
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
  margin-desktop: 2rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 0.75rem
  space-lg: 1rem
  space-xl: 1.5rem
  space-2xl: 2rem
---

## Brand & Style

The design system establishes a high-trust, utilitarian, and conversion-optimized retail experience tailored for the pan-Indian digital commerce ecosystem. Balancing accessibility across tier-1 through tier-3 regions, the visual language balances utilitarian clarity with commercial momentum.

### Core Tenets
- **Commercial Trust:** Immediate visual affirmation of transaction safety, explicit pricing, authentic product reviews, and transparent fulfillment guarantees.
- **Cognitive Clarity:** High visual contrast and dense, scannable hierarchies that prioritize fast decision-making over ornamental decoration.
- **Regional Authenticity:** Native adoption of Indian monetary standards (Lakhs and Crores numbering conventions, mandatory `₹` glyphs), Indian communication formats (+91 telecom defaults, 6-digit postal PIN codes), and instant domestic payment rails (UPI, RuPay, Cash on Delivery).

### Visual Direction
- **Style:** Clean, high-contrast, modern commerce with functional tactile affordances.
- **Tone:** Direct, dependable, fast, and structured. 
- **Iconography:** Strictly 1.5px to 2px stroke weight line icons (Lucide or Feather paradigm). Avoid illustrative emoji in structural UI elements, status notifications, or operational workflows.

## Colors

The palette leverages Indian e-commerce visual associations: foundational cobalt blue for navigation and brand loyalty, paired with rich saffron-amber for transactional triggers and offer banners.

### Color Distribution Rules
- **Primary Brand (`#2874F0`):** Top navigation headers, links, verified account indicators, interactive primary actions (desktop admin), active navigation states, and primary tab indicators.
- **Secondary Accent (`#FF9F00`):** High-urgency transactional actions strictly reserved for `Buy Now`, lightning deal timers, promotional badges, and flash-sale callouts. Secondary variant `#FFB800` is used for rating star fills and coin badges.
- **Canvas & Backgrounds:** Base viewport uses Canvas Gray (`#F1F3F6`) to maintain distinct separation from pure white surface cards (`#FFFFFF`). Administrative desktop canvases employ `#F8F9FA` to soften high-density data viewing.
- **Text & Contrast:** 
  - Primary text: Slate Black (`#212121`) achieves WCAG AAA compliance on white.
  - Secondary metadata & subtitles: Medium Gray (`#878787`).
  - Dividers & Outlines: Subtle Gray (`#E0E0E0`).
- **Semantic Suite:**
  - Positive / Discount / In Stock: Green (`#388E3C`)
  - Warning / Stock Scarcity: Amber (`#F57C00`)
  - Critical / Failed Payment / Out of Stock: Red (`#D32F2F`)

## Typography

The typography relies on Inter for neutral legibility and tall x-height across numeric configurations and dense multilingual UI surfaces.

### Formatting Rules & Edge Cases
- **Mobile Body Floor:** General body copy on mobile devices must never drop below 16px (`body-lg`) to prevent iOS zoom anomalies and ensure readability under varied ambient conditions. Secondary data strings and sub-labels may scale down to 12px or 14px.
- **Price Stacking Rules:** 
  - Selling price must always utilize `price-lg` or `price-md` in bold slate (`#212121`).
  - Original MRP (Maximum Retail Price) appears directly adjacent in `body-md` strikethrough gray (`#878787`).
  - Discount percentage (e.g., `54% off`) follows in `body-md-bold` green (`#388E3C`).
- **Indian Numeric Formatting:** All price structures must render through an `en-IN` locale pipeline (e.g., `₹12,499` and `₹1,89,990`, never Western `₹189,990`).

## Layout & Spacing

The system enforces a dual-viewport framework: mobile-first customer storefronts and desktop administrative control panels.

### Grid & Viewport Rules
- **Mobile Storefront (`390px` to `767px`):** 
  - Standard fluid 4-column layout with 16px margins (`1rem`) and 12px gutters.
  - Safe-area bottom inset padding is strictly reserved for the 56px sticky action bar and persistent bottom navigation.
  - Interactive tap targets (buttons, list selections, chips) maintain a strict minimum bounding box of 44x44px.
- **Tablet (`768px` to `1023px`):** 
  - 8-column layout with 24px margins. Content cards adopt a 2-column or 3-column product matrix.
- **Desktop Admin (`1024px` to `1440px+`):** 
  - 12-column layout with 240px fixed or 72px collapsed sidebar.
  - Data canvas uses fluid column assignment with 24px gutters (`1.5rem`) and 32px margins (`2rem`).
  - Maximum content bounds on customer desktop viewports: `1240px` centered.

## Elevation & Depth

Visual separation relies on clean surface layering paired with precise ambient diffusion. Outlines and drop shadows remain minimal to maintain high visual contrast.

### Depth Hierarchy
- **Level 0 (Flat Canvas):** `#F1F3F6` foundation canvas. Flat, unshadowed.
- **Level 1 (Card & Content Blocks):** `#FFFFFF` surfaces with subtle border `1px solid #E0E0E0` and minimal resting drop shadow: `0 2px 8px rgba(0, 0, 0, 0.06)`. Used for product tiles, order items, and admin metric widgets.
- **Level 2 (Hover & Active States):** `0 4px 12px rgba(0, 0, 0, 0.10)`. Lift on interactive desktop product cards and dropdown menus.
- **Level 3 (Sticky & Floating Chrome):** `0 -2px 10px rgba(0, 0, 0, 0.08)` on mobile bottom checkout bars; `0 2px 10px rgba(0, 0, 0, 0.08)` on persistent desktop search headers.
- **Level 4 (Modals & Bottom Drawers):** `0 8px 30px rgba(0, 0, 0, 0.20)` alongside an un-blurred backdrop overlay of `rgba(0, 0, 0, 0.6)`.

## Shapes

The geometric framework balances friendly accessibility with efficient pixel density via 12px radii on primary UI boundaries.

### Corner Radius System
- **Base Components (Radius 2):** Inputs, standard buttons, search bars, and inner container elements use `8px` (`rounded-md`) to `12px` (`rounded-lg`).
- **Surface Cards:** Product summary tiles, order summary panels, and administrative metric containers adopt `12px` (`rounded-lg`).
- **Interactive Badges & Tags:** Discount chips, star rating chips, and status pills adopt fully circular or 4px subtle rounded tags (`rounded-sm` / `rounded-full`).
- **Bottom Drawers:** Top-left and top-right radii set to `16px` on mobile modals; bottom corners remain square.

## Components

### Buttons & Transactional Triggers
- **Primary Cart Action (`Add to Cart`):** Solid `#2874F0` background, pure white bold text, 12px radius, 48px height on mobile.
- **High-Urgency Checkout Action (`Buy Now`):** Solid `#FF9F00` background with pure white `#FFFFFF` text. In bottom sticky action sheets, `Add to Cart` and `Buy Now` split the screen 50/50 with 0px margin between or equal spacing with 12px radii.
- **Secondary / Administrative:** Ghost button with `1px solid #E0E0E0`, `#212121` label, `#F1F3F6` hover fill.

### Input Fields & Address Forms
- **Resting State:** White surface, `1px solid #E0E0E0`, 12px radius, 16px horizontal padding, 48px height. Floating or stacked label in `#878787`.
- **Active / Focus:** `2px solid #2874F0`, zero ambient glow, high-contrast dark text `#212121`.
- **Specialized Inputs:** Integrated `+91` non-editable prefix on mobile number entry; auto-lookup PIN Code field triggering city/state auto-population (e.g., typing `560001` fills `Bengaluru, Karnataka`).

### Product Cards
- **Structure:** Vertical orientation. 1:1 aspect ratio image container with faint `1px solid #F1F3F6` border.
- **Rating Chip:** Inline capsule with `#388E3C` background, white bold 12px text, accompanied by a 10px white filled Lucide star icon (e.g., `4.3 ★`).
- **Badging:** Top-left overlay badge for assured platform fulfillment; top-right floating heart icon for wishlist toggle.

### Data Tables & Admin Displays
- **Header:** Sticky `#F8F9FA` background with 12px uppercase medium-weight gray headers (`#878787`), separated by `1px solid #E0E0E0`.
- **Row Styling:** `48px` minimum row height, alternating or clean white rows, `#212121` body text, subtle bottom border.
- **Status Chips:**
  - Paid / Delivered: Light green tint `#E8F5E9` with `#2E7D32` text.
  - Processing / In Transit: Light blue tint `#E3F2FD` with `#1976D2` text.
  - Payment Pending / COD: Light amber tint `#FFF3E0` with `#E65100` text.
  - Cancelled / Refunded: Light red tint `#FFEBEE` with `#C62828` text.

### Feedback, Skeletons & Empty States
- **Loading Skeleton:** Flat `#E0E0E0` shimmering gradient to `#F5F5F5` matching target component bounds (card, image box, text line).
- **Empty State:** Centered monochromatic line-art illustration, 18px bold title, 14px muted description, followed by a primary blue CTA.