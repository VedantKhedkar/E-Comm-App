# BharatEcommerce Admin Design Tokens (Stitch Source of Truth)

Extracted directly from `./StichUiAll/Admin dashboard (web)/admin_dashboard_bharatmart/code.html` and verified across all admin screens.

## 1. Color Palette (MD3-Inspired Stitch Commercial Theme)

| Token Name | Hex Value | Role & Usage |
|---|---|---|
| `primary` | `#0056c3` | Primary brand blue, buttons, active highlights, key metrics |
| `primary-container` | `#1f6feb` | Active navigation background, accent button hover state |
| `on-primary` | `#ffffff` | Foreground text/icons on `primary` or `primary-container` |
| `on-primary-container` | `#fefcff` | Foreground on light primary containers |
| `primary-fixed` | `#d9e2ff` | Light blue badge container background |
| `primary-fixed-dim` | `#afc6ff` | Muted primary fixed chip |
| `on-primary-fixed` | `#001944` | Dark navy text for primary badges |
| `on-primary-fixed-variant` | `#004299` | Medium blue text for primary badges |
| `secondary` | `#875200` | Warm amber/gold secondary tone (COD, festive accents) |
| `secondary-container` | `#fd9e00` | Bright festive badge background |
| `on-secondary` | `#ffffff` | Text on secondary |
| `on-secondary-container` | `#653c00` | Dark amber text on secondary container |
| `secondary-fixed` | `#ffddba` | Light peach/amber badge container background |
| `secondary-fixed-dim` | `#ffb866` | Muted secondary container |
| `on-secondary-fixed` | `#2b1700` | Deep brown text for secondary badges |
| `on-secondary-fixed-variant` | `#673d00` | Medium brown text on secondary fixed badges |
| `tertiary` | `#0b6b1d` | Forest green success, delivered status, revenue surge |
| `tertiary-container` | `#2e8534` | Medium green badge container |
| `on-tertiary` | `#ffffff` | Text on tertiary |
| `on-tertiary-container` | `#f7fff1` | Very light text on tertiary container |
| `tertiary-fixed` | `#9df898` | Light mint green status chip background |
| `tertiary-fixed-dim` | `#82db7e` | Muted mint green |
| `on-tertiary-fixed` | `#002204` | Dark green text for tertiary chips |
| `on-tertiary-fixed-variant` | `#005312` | Medium dark green text for tertiary chips |
| `surface` | `#fcf9f8` | Main dashboard content background (warm off-white) |
| `surface-container-lowest` | `#ffffff` | Pure white cards, sidebar, table containers |
| `surface-container-low` | `#f6f3f2` | Subtle panel backgrounds, table header background |
| `surface-container` | `#f0eded` | Intermediate container surface |
| `surface-container-high` | `#eae7e7` | Input background, hover states, border dividers |
| `surface-container-highest` | `#e5e2e1` | Deep borders and disabled states |
| `on-surface` | `#1b1c1c` | High-contrast body text and headers |
| `on-surface-variant` | `#424754` | Secondary text, captions, inactive navigation |
| `outline` | `#727786` | Muted icons, table column headers, borders |
| `outline-variant` | `#c2c6d6` | Grid lines, secondary borders, dividers |
| `error` | `#ba1a1a` | Critical red alerts, cancelled orders, low stock |
| `error-container` | `#ffdad6` | Light red alert container background |
| `on-error` | `#ffffff` | Text on error |
| `on-error-container` | `#93000a` | Dark red text on error container |
| `inverse-surface` | `#303030` | Tooltip and dark badge background |
| `inverse-on-surface` | `#f3f0ef` | Tooltip white text |

## 2. Spacing Scale

- `space-xs`: `0.25rem` (4px)
- `space-sm`: `0.5rem` (8px)
- `space-md`: `0.75rem` (12px)
- `space-lg`: `1rem` (16px)
- `space-xl`: `1.5rem` (24px)
- `space-2xl`: `2rem` (32px)
- `gutter`: `1rem` (16px)
- `gutter-desktop`: `1.5rem` (24px)
- `margin`: `1rem` (16px)
- `margin-desktop`: `2rem` (32px)

## 3. Border Radii

- `DEFAULT`: `0.25rem` (4px)
- `lg`: `0.5rem` (8px)
- `xl`: `0.75rem` (12px)
- `full`: `9999px`

## 4. Typography (`Inter` Google Font)

- `display`: 40px / 48px, font-weight 800, tracking -0.02em
- `headline-lg`: 32px / 40px, font-weight 700, tracking -0.015em
- `headline-md`: 24px / 32px, font-weight 700, tracking -0.01em
- `headline-sm`: 18px / 24px, font-weight 600
- `title-md`: 16px / 22px, font-weight 600
- `body-lg`: 16px / 24px, font-weight 400
- `body-lg-bold`: 16px / 24px, font-weight 700
- `body-md`: 14px / 20px, font-weight 400
- `body-md-bold`: 14px / 20px, font-weight 700
- `label-md`: 12px / 16px, font-weight 500
- `label-sm`: 11px / 14px, font-weight 600, tracking 0.02em
- `price-lg`: 28px / 34px, font-weight 800, tracking -0.02em
- `price-md`: 20px / 26px, font-weight 800, tracking -0.01em
- `price-sm`: 16px / 20px, font-weight 700
