# BharatEcommerce Mobile App Integration Status (Phase 11)

This document tracks the integration status of all mobile application screens and service modules with the BharatEcommerce REST API.

| Module | Status | Endpoints Used | Notes |
| :--- | :--- | :--- | :--- |
| **Customer Auth (Phone OTP)** | `CONNECTED` | `POST /auth/phone-otp/request`<br>`POST /auth/phone-otp/verify` | Real 6-digit OTP delivery, 30s resend cooldown, login session creation for mobile (`clientType: "mobile"`). |
| **Customer Registration** | `CONNECTED` | `POST /auth/register` | Issues JWT access token in memory + refresh token in `expo-secure-store`. |
| **Email Verification** | `CONNECTED` | `POST /auth/email-verification/request`<br>`POST /auth/email-verification/confirm` | Console dev verification link token processing. |
| **Password Management** | `CONNECTED` | `POST /auth/forgot-password`<br>`POST /auth/reset-password` | Password reset tokens and session invalidation. |
| **Session Restore & Me** | `CONNECTED` | `POST /auth/refresh`<br>`GET /auth/me` | Auto-restored during splash from SecureStore without re-login. |
| **Customer Logout** | `CONNECTED` | `POST /auth/logout` | Revokes refresh token in database and purges SecureStore. |
| **Partner Login (Fleet)** | `CONNECTED` | `POST /auth/partner/login` | 4-digit PIN (`7294`) or OTP verification with `DELIVERY_PARTNER` role gating. |
| **Homepage CMS & Banners** | `CONNECTED` | `GET /home` | Dynamic sections (`BANNER_CAROUSEL`, `CATEGORY_ROW`, `FLASH_SALE`, `PRODUCT_GRID`, `AD_STRIP`, `FEATURED_COLLECTION`), admin-sequenced, with `serverTime` countdown clock skew correction. |
| **Categories & Taxonomies** | `CONNECTED` | `GET /categories`<br>`GET /categories/:slug` | Curated department hierarchy, category images, and subcategories. |
| **Product Listing (PLP)** | `CONNECTED` | `GET /products` | Server-side filters (category, subcategory, brand, price in paise, rating, inStock), sorting (`relevance`, `price_asc`, `price_desc`, `newest`, `rating`), and pagination. |
| **Product Details (PDP)** | `CONNECTED` | `GET /products/:id`<br>`GET /products/:id/similar` | Real variant matrix, per-variant integer paise pricing converted to rupees, stock status (`IN_STOCK`, `LOW_STOCK`, `OUT_OF_STOCK`), specifications, and thumbnail/medium images. |
| **Search & Autocomplete** | `CONNECTED` | `GET /search/suggestions`<br>`GET /products?search=...` | Live typeahead suggestions with local recent searches caching. |
| **Cart & Bag** | `CONNECTED` | `GET /cart`<br>`POST /cart/items`<br>`PATCH /cart/items/:id`<br>`DELETE /cart/items/:id`<br>`DELETE /cart`<br>`POST /cart/items/:id/save-for-later`<br>`POST /cart/items/:id/move-to-cart`<br>`POST /cart/merge`<br>`POST /cart/coupon`<br>`DELETE /cart/coupon`<br>`GET /coupons/available` | Server-driven pricing breakdown in integer paise, live inventory checks, stock/price warnings, anti-brute-force rate limited coupon evaluation, guest cart merge on login, optimistic updates with rollback. |
| **Wishlist** | `CONNECTED` | `GET /wishlist`<br>`POST /wishlist`<br>`DELETE /wishlist/:id`<br>`POST /wishlist/:id/move-to-cart`<br>`POST /wishlist/merge` | Server-backed wishlist sync for authenticated customers with optimistic toggle and guest item merge on login. |
| **Checkout & Address** | `MOCK` | *Uses server cart totals; order placement mock* | Real server cart totals and pricing breakdown fed into checkout flow. Order placement and payment gateway integration scheduled for Phase 12. |
| **Orders & Tracking** | `MOCK` | *Client-side mock state* | Order fulfillment and real-time tracking scheduled for Phase 13. |
| **Delivery Partner Manifest** | `MOCK` | *Client-side mock state* | Driver dispatches and route manifests scheduled for Phase 14. |
| **Reviews & Ratings List** | `MOCK` | *Client-side mock state* | Customer review submissions scheduled for Phase 15. |
| **Support & Tickets** | `MOCK` | *Client-side mock state* | Customer ticketing and live chat scheduled for Phase 15. |
| **Pincode Delivery SLA** | `MOCK` | *Local heuristic table* | Real postal logistics provider lookup scheduled for Phase 13. |
