# BharatEcommerce Unified Design Tokens

**Single Source of Truth:** Extracted directly from `./StichUiAll/Customer mobile app/bharat_luxe_commerce/DESIGN.md` and `./StichUiAll/Admin dashboard (web)`.  
**Target Platform:** Mobile App (`apps/mobile`) and Web Admin (`apps/admin`).

---

## 1. Color Palette Resolution & Conflict Analysis

### Conflict Resolution:
- **Customer Mobile App vs Admin Web:**
  - In Customer Mobile App Stitch tokens, `primary` is defined as `#00288E` (Deep Navy) and `primary-container` as `#1E40AF` (Trust Indigo). In the prose, `#1E40AF` is highlighted for primary interactive CTAs, active checkout states, and active tabs.
  - In Admin Web, `#2874F0` / `#0056C3` is used for high-density desktop dashboards.
- **Decision & Standardization:**
  - **Mobile Brand Deep Navy (`primary`):** `#00288E` — Used for splash backgrounds, dark hero promo blocks, and primary brand emblems.
  - **Mobile Primary Interactive CTA (`primaryContainer` / `primaryCta`):** `#1E40AF` — Standardized for "Add to Cart", form focus borders, active tab icon/label, and primary navigation links.
  - **Secondary Urgency Accent (`secondaryContainer` / `secondary`):** `#FD761A` / `#F97316` — Standardized for "Buy Now", urgent checkout ribbons, flash sale timers, and star rating fills.
  - **Tertiary Success (`tertiary` / `tertiaryAccent`):** `#00563A` / `#10B981` / `#047857` — Standardized for "In Stock", discount percentage badges (`54% OFF` on `#ECFDF5`), and order confirmed states.

### Complete Mobile Color Tokens:

```javascript
export const COLORS = {
  // Brand Primaries
  primary: '#00288E',                 // Deep Brand Navy (Splash, Hero Cards)
  primaryContainer: '#1E40AF',        // Interactive Trust Indigo (Buttons, Focus, Tabs)
  onPrimary: '#FFFFFF',
  onPrimaryContainer: '#A8B8FF',
  primaryFixed: '#DDE1FF',
  primaryFixedDim: '#B8C4FF',
  onPrimaryFixed: '#001453',
  onPrimaryFixedVariant: '#173BAB',

  // Secondary Accents (Urgency, "Buy Now", Flash Deals)
  secondary: '#9D4300',
  secondaryContainer: '#FD761A',      // Vibrant Saffron Amber (Buy Now CTA)
  secondaryAccent: '#F97316',
  onSecondary: '#FFFFFF',
  onSecondaryContainer: '#5C2400',
  secondaryFixed: '#FFDBCA',
  secondaryFixedDim: '#FFB690',
  onSecondaryFixed: '#341100',
  onSecondaryFixedVariant: '#783200',

  // Tertiary / Success (Savings, Stock, Confirmed)
  tertiary: '#003D27',
  tertiaryContainer: '#00563A',       // Rating badge background, deep green
  tertiaryAccent: '#10B981',          // Emerald positive checks & delivery truck
  onTertiary: '#FFFFFF',
  onTertiaryContainer: '#3FD298',
  tertiaryFixed: '#6FFBBE',
  tertiaryFixedDim: '#4EDEA3',
  onTertiaryFixed: '#002113',
  savingsBg: '#ECFDF5',               // Emerald tint for discount pill background
  savingsText: '#047857',             // Deep emerald text for "54% OFF"

  // Semantics & Status
  error: '#BA1A1A',
  errorContainer: '#FFDAD6',
  errorAccent: '#EF4444',             // Input errors, out-of-stock red
  onError: '#FFFFFF',
  onErrorContainer: '#93000A',

  warning: '#F59E0B',
  warningContainer: '#FFF3E0',
  onWarning: '#FFFFFF',
  onWarningContainer: '#E65100',      // "Only 2 left" stock scarcity

  info: '#1E40AF',
  infoContainer: '#E3F2FD',
  onInfo: '#1976D2',

  // Neutrals, Surfaces & Backgrounds
  background: '#F8F9FF',              // Cool ice slate page canvas
  surface: '#F8F9FF',
  surfaceCard: '#FFFFFF',             // Pure crisp white for cards, bottom sheets
  surfaceContainerLowest: '#FFFFFF',
  surfaceContainerLow: '#EFF4FF',     // Muted input backgrounds, contrast trays
  surfaceContainer: '#E5EEFF',
  surfaceContainerHigh: '#DCE9FF',
  surfaceContainerHighest: '#D3E4FE',
  surfaceDim: '#CBDBF5',
  surfaceBright: '#F8F9FF',

  // Typography Text
  textPrimary: '#0B1C30',             // Deep slate black (WCAG AAA on white)
  textSecondary: '#444653',           // Medium slate
  textMuted: '#757684',               // Slate 500 for secondary metadata & MRP strike
  textInverse: '#FFFFFF',
  onSurface: '#0B1C30',
  onSurfaceVariant: '#444653',
  inverseSurface: '#213145',
  inverseOnSurface: '#EAF1FF',

  // Borders & Dividers
  border: '#E2E8F0',                  // Slate 200 standard card and divider line
  borderMedium: '#CBD5E1',            // Slate 300 for active input outlines
  borderDark: '#757684',
  outline: '#757684',
  outlineVariant: '#C4C5D5',
};
```

---

## 2. Typography & Type Scale (Inter)

- **Mobile Readability Rule:** Body copy never dips below 16px (`body-md`) for primary text or forms.

| Scale Token | Size (px) | Line Height (px) | Weight | Letter Spacing | Purpose |
|---|---|---|---|---|---|
| `displayLg` | 40 | 48 | 700 (Bold) | -0.02em | Hero splash branding |
| `headlineLg` | 32 | 40 | 700 (Bold) | -0.02em | Desktop / Major header |
| `headlineLgMobile` | 26 | 34 | 700 (Bold) | -0.01em | Mobile page headers |
| `headlineMd` | 24 | 32 | 600 (Semibold) | -0.01em | Onboarding slide titles |
| `headlineSm` | 20 | 28 | 600 (Semibold) | 0.0em | Section & modal headings |
| `priceHero` | 28 | 36 | 700 (Bold) | -0.02em | PDP selling price |
| `priceCard` | 18 | 24 | 700 (Bold) | -0.01em | Product tile selling price |
| `priceStrike` | 13 | 18 | 500 (Medium) | 0.0em | Strikethrough MRP |
| `bodyLg` | 18 | 28 | 400 (Regular) | 0.0em | Prominent paragraphs |
| `bodyMd` | 16 | 24 | 400 (Regular) | 0.0em | Mobile body copy floor |
| `bodySm` | 14 | 20 | 400 (Regular) | 0.0em | Secondary descriptions |
| `labelLg` | 14 | 20 | 600 (Semibold) | +0.01em | Form labels, button text |
| `labelMd` | 12 | 16 | 600 (Semibold) | +0.02em | Subcategory chips, tags |
| `labelXs` | 11 | 14 | 700 (Bold) | +0.03em | Badges, bottom tab labels |

---

## 3. Spacing, Radius & Elevation System

### Spacing:
- `xs`: 4px, `sm`: 8px, `md`: 16px (1rem), `lg`: 24px (1.5rem), `xl`: 40px (2.5rem).
- Screen horizontal gutter: 16px (`1rem`).
- Bottom tab bar height: 56px (+ safe-area bottom inset).
- Sticky bottom checkout bar height: 64px (+ safe-area bottom inset).
- Minimum touch target: 44px x 44px.

### Corner Radius:
- `sm`: 4px (0.25rem) — Micro pills, tags.
- `md`: 8px (0.5rem) — Buttons, form inputs.
- `lg`: 12px (0.75rem) — Standard product cards, category tiles, modals.
- `xl`: 16px (1.0rem) — Bottom sheets, dialog drawers.
- `full`: 9999px — Pill badges (`54% OFF`), circular avatars, search bars.

### Elevation Hierarchy:
- **Level 0 (Flat):** 1px border `#E2E8F0` without drop shadow.
- **Level 1 (Ambient Product Elevation):** `box-shadow: 0 1px 3px rgba(15,23,42,0.05), 0 1px 2px rgba(15,23,42,0.03)` (used for listing tiles, category scrollers).
- **Level 2 (Active Lift):** `box-shadow: 0 4px 6px -1px rgba(15,23,42,0.08)`.
- **Level 3 (Sticky Chrome & Modals):** `box-shadow: 0 10px 15px -3px rgba(15,23,42,0.1), 0 -2px 10px rgba(0,0,0,0.08)` (sticky bottom action sheets, filter drawers).

---

## 4. Component Style Rules

1. **Buttons:**
   - Primary: Solid `#1E40AF`, `#FFFFFF` label text, 48px height, 8px radius.
   - Secondary: Solid `#FD761A` (or `#F97316`), `#FFFFFF` label text, 48px height, 8px radius.
   - Outline: `#FFFFFF` fill, 1px border `#CBD5E1`, text `#0B1C30`.
   - Ghost/Text: Transparent fill, text `#1E40AF`.
2. **Inputs:**
   - 48px height, 8px-12px radius, white surface, 1px `#CBD5E1` border.
   - Active focus: 1.5px `#1E40AF`. Error state: 1.5px `#EF4444`.
   - Integrated `+91` non-editable prefix with separator line.
3. **Product Card:**
   - 1:1 image tray on `#F8FAFC`, top-left savings badge (`#ECFDF5` emerald), top-right wishlist heart.
   - 2-line title truncate, rating pill (`4.8 ★`), price block, delivery estimate chip ("FREE Delivery by Tomorrow").
4. **Bottom Tab Bar (5 Tabs):**
   - Height: 56px + safe-area. Tabs: Home, Categories, Wishlist, Cart, Account.
   - Active: `#1E40AF` with 600 weight. Inactive: `#757684`.
   - Dynamic Cart counter badge: Amber `#FD761A`.
