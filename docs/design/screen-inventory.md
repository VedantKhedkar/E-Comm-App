# Stitch UI Complete Screen Inventory

**Audit Date:** 2026-11-14  
**Source Directory:** `./StichUiAll`  
**Total Folders Analyzed:** 3 main sections (71 total screen templates + 3 design token definitions)  

---

## 1. Customer Mobile App (`./StichUiAll/Customer mobile app`) - 42 Screens

| # | Screen Name / Folder | Primary File Paths | What It Shows & Key UI Elements |
|---|---|---|---|
| 1 | `1._splash_screen` | `code.html`, `screen.png` | Animated app launch with emblem, brand name, store assurance badges ("100% Genuine", "19,000+ Pins", "5L+ Patrons"), national D2C tag, progress bar. |
| 2 | `2._onboarding_3_slides` | `code.html`, `screen.png` | 3 interactive carousel slides: 1. Discover Premium Catalog, 2. Exclusive Direct Deals, 3. Fast 2-Day Delivery. Skip button, dots pagination, Next / Start Shopping button. |
| 3 | `3._login_with_mobile` | `code.html`, `screen.png` | Mobile OTP authentication. Indian flag prefix (+91), phone input, WhatsApp code alternative promo, terms agreement checkbox, "Continue with OTP", Guest login link. |
| 4 | `4._otp_verification` | `code.html`, `screen.png` | 6-digit OTP code entry inputs, 42s countdown timer, "Resend SMS", "Resend via WhatsApp", security reassurance banner, "Verify & Proceed" CTA. |
| 5 | `5._register_new_account` | `code.html`, `screen.png` | New user onboarding: Full Name, Mobile (+91), Email, Password creation with strength meter, referral code input, WhatsApp updates consent, "Create Account & Continue". |
| 6 | `6._email_verification` | `code.html`, `screen.png` | Email activation: Displays registered email address, 6-digit security code boxes, "Open Email App" button, 45s resend timer. |
| 7 | `7._forgot_password` | `code.html`, `screen.png` | Password recovery with dual-tab switcher (Via Mobile +91 OTP vs. Via Registered Email), Send Reset Code CTA. |
| 8 | `8._homepage_deals` | `code.html`, `screen.png` | Main storefront: Deliver-to pincode strip, sticky search bar with mic & lens, promotional hero banner carousel, category circular scroller, flash deal timer, brand ad strip, product grid, 5-tab bottom navigation bar. |
| 9 | `9._categories_subcategories` | `code.html`, `screen.png` | Category taxonomy browser: Left sidebar department rail (icons/thumbs), right category canvas with subcategory tiles, hero banner with authentic item count. |
| 10 | `10._search_results` | `code.html`, `screen.png` | Active search input with clear/mic/lens, recent searches chip cloud with "Clear All", trending hashtags (#1, #2), auto-suggestions dropdown, search product grid. |
| 11 | `11._product_listing_plp` | `code.html`, `screen.png` | Product Listing Page: Header with item count, filter count badge, sort trigger, grid/list view switcher, active filter pills, 2-column product catalog tiles with wishlist toggle and discount badges. |
| 12 | `12._plp_with_filter_bottom_sheet` | `code.html`, `screen.png` | Filter Drawer: Two-column split layout (Categories on left: Price Range, Discount %, Ratings; Option controls on right with min/max price bracket and checkboxes), "Clear All", "Apply Filters". |
| 13 | `12._product_details_pdp` | `code.html`, `screen.png` | Product detail page: Image gallery carousel, discount badge, share/wishlist buttons, price stack with savings callout, color/size variant selector, pincode SLA delivery checker, bullet specifications, dual sticky bottom CTA bar ("Add to Cart" 50% + "Buy Now" 50%). |
| 14 | `13._plp_with_sort_bottom_sheet` | `code.html`, `screen.png` | Sort Modal: Radio selection options: 1. Popularity, 2. Price -- Low to High, 3. Price -- High to Low, 4. Customer Rating (Highest First), 5. Newest Arrivals & Fresh Drops. "Apply Sort" CTA. |
| 15 | `13._product_details_out_of_stock` | `code.html`, `screen.png` | Out of stock product state: "Currently Unavailable" alert pill, disabled CTAs, "Notify Me When Available" single-action button with email/SMS toggle. |
| 16 | `14._empty_search_results_state` | `code.html`, `screen.png` | Zero search results view: Search icon illustration, "No results found for...", suggestions to check spelling or clear filters, popular search pills, "Search Catalog Anew" CTA. |
| 17 | `14._write_review` | `code.html`, `screen.png` | Review submission: 5-star interactive rating, photo upload tray, review title input, text feedback area, verified buyer badge disclaimer. |
| 18 | `15._plp_loading_skeleton_state` | `code.html`, `screen.png` | Shimmer pulse placeholders: Category strip skeleton, filter pills skeleton, 2-column product card skeletons with image aspect ratio and text lines. |
| 19 | `16._my_wishlist` | `code.html`, `screen.png` | Saved items list: Product cards with "Move to Cart" button, stock availability pill, delete/remove icon, item counter. |
| 20 | `17._shopping_cart` | `code.html`, `screen.png` | Cart page: Free delivery progress meter, item cards with quantity stepper, coupon promo strip, price details breakdown (MRP, discount, delivery fee), sticky bottom bar with total and checkout CTA. |
| 21 | `18._apply_coupon` | `code.html`, `screen.png` | Coupon application modal: Coupon input with "Apply" button, list of available coupons (e.g. LUXE2025, FESTIVE500), savings amount, terms & conditions. |
| 22 | `19._empty_cart_state` | `code.html`, `screen.png` | Empty bag illustration, "Your shopping bag is empty", savings encouragement, "Explore Trending Products" button. |
| 23 | `20._checkout_select_address` | `code.html`, `screen.png` | Address selection for checkout: Radio list of saved addresses (Home, Work, Other) with default tags, "+ Add New Delivery Address" button, "Deliver Here" CTA. |
| 24 | `21._checkout_add_edit_address` | `code.html`, `screen.png` | Address form: Full name, 10-digit mobile, 6-digit PIN code (with auto city/state), flat/house no, street/area, landmark, address type chips (Home/Work), "Save & Deliver Here". |
| 25 | `22._checkout_order_summary` | `code.html`, `screen.png` | Review items before payment: Delivery address summary with change link, item thumbnails, estimated delivery date, detailed price bill, "Proceed to Payment". |
| 26 | `23._checkout_payment_method` | `code.html`, `screen.png` | Payment options: UPI (Google Pay, PhonePe, Paytm, Any UPI ID), RuPay/Visa/Mastercard Debit & Credit Cards, NetBanking, Cash on Delivery with verification. |
| 27 | `24._order_confirmation_success` | `code.html`, `screen.png` | Green check confirmation: "Order Confirmed!", Order ID, delivery timeline preview, item summary, "Track Order" and "Continue Shopping" buttons. |
| 28 | `25._order_history_filters` | `code.html`, `screen.png` | Past orders list with status filter chips (All, In Transit, Delivered, Cancelled), order search bar, item preview cards with "Track Order" / "Buy Again". |
| 29 | `26._order_details` | `code.html`, `screen.png` | Order deep dive: Order ID, placement date, tracking timeline status, shipping address, payment method summary, price breakdown, "Download Invoice" and "Cancel/Return" links. |
| 30 | `27._order_tracking_timeline` | `code.html`, `screen.png` | Visual vertical delivery tracker: 1. Order Placed, 2. Verified & Packed, 3. Shipped / Out for Delivery, 4. Delivered. Delivery partner name and contact button. |
| 31 | `28._cancel_order_flow` | `code.html`, `screen.png` | Order cancellation flow: Reason selection radio options, refund destination confirmation (Source Account vs Store Wallet), cancellation policy terms, "Confirm Cancellation". |
| 32 | `29._return_refund_request` | `code.html`, `screen.png` | Return/Exchange request: Item selection, reason for return, photo upload proof, pickup address verification, refund mode selector. |
| 33 | `30._refund_status` | `code.html`, `screen.png` | Live refund tracker: Refund initiated, bank processed, credited to account with bank reference (ARN/RRN) number. |
| 34 | `31._tax_invoice_view` | `code.html`, `screen.png` | GST tax invoice document: Seller details, buyer billing/shipping address, HSN/SAC codes, CGST/SGST/IGST breakdown, authorized signature stamp. |
| 35 | `32._account_home` | `code.html`, `screen.png` | Customer profile hub: User avatar, name, phone, email, membership club tier, Bharat Coins balance, quick links to Orders, Addresses, Wishlist, Payments, Support, Settings. |
| 36 | `33._edit_profile` | `code.html`, `screen.png` | Profile editing: Avatar photo upload, full name, email with verified badge, phone number, gender, date of birth, "Save Changes". |
| 37 | `34._saved_addresses_list` | `code.html`, `screen.png` | Management of all delivery locations: Address cards with Edit/Delete actions, Set as Default switch, "+ Add New Address". |
| 38 | `35._notifications_center` | `code.html`, `screen.png` | Notification inbox: Tabbed view (All, Orders, Offers), time-stamped alerts with icons and unread status indicators. |
| 39 | `36._customer_support_hub` | `code.html`, `screen.png` | 24x7 Support: Recent orders needing help, contact buttons (Call Support, WhatsApp Chat, Email), Help topics list. |
| 40 | `37._faq_help_center` | `code.html`, `screen.png` | Searchable FAQs: Accordion questions covering Orders, Delivery, Cancellations, Refunds, and Payments. |
| 41 | `38._policies_legal` | `code.html`, `screen.png` | Legal documentation: Privacy Policy, Terms of Service, Return & Refund Policy, Shipping Policy, Grievance Officer details. |
| 42 | `39._settings` | `code.html`, `screen.png` | App preferences: Push notifications toggle, SMS alerts, language selector, biometric authentication, app version, Logout button. |
| - | `bharat_luxe_commerce` | `DESIGN.md` | Customer app design token definitions and styling guidelines. |

---

## 2. Delivery Partner App (`./StichUiAll/Delivery partner`) - 11 Screens

| # | Screen Name / Folder | Primary File Paths | What It Shows & Key UI Elements |
|---|---|---|---|
| 1 | `1._partner_login` | `code.html`, `screen.png` | Partner login: Partner ID / mobile number, OTP authentication, fleet hub selector. |
| 2 | `2._partner_dashboard` | `code.html`, `screen.png` | Delivery partner dashboard: Shift toggle (Online/Offline), today's assigned deliveries count, cash collected, earnings summary, active task card. |
| 3 | `3._assigned_orders_list` | `code.html`, `screen.png` | Route manifests: Tabbed orders (Pending, In Transit, Delivered), customer address preview, distance, ETA, quick call icon. |
| 4 | `4._order_detail` | `code.html`, `screen.png` | Delivery dispatch detail: Customer name, phone, delivery address with landmark, package items count, COD collection amount, "Start Delivery" button. |
| 5 | `5._start_delivery_navigation` | `code.html`, `screen.png` | Turn-by-turn map view, customer address pin, route directions, call customer and call fleet manager actions. |
| 6 | `6._status_update_steps` | `code.html`, `screen.png` | Order milestones: Reached Location, Doorstep Verification, Package Handover, Payment Collection. |
| 7 | `7._otp_handover_confirmation` | `code.html`, `screen.png` | Doorstep OTP verification: 4-digit customer handover OTP input, COD cash collected confirmation, signature capture. |
| 8 | `8._failed_delivery_reason_flow` | `code.html`, `screen.png` | Undelivered workflow: Reason selection (Customer unavailable, Wrong address, Refused delivery, Door locked), reschedule date selector. |
| 9 | `9._deliveries_history` | `code.html`, `screen.png` | Past completed delivery shifts, total delivered packages, COD reconciliation status. |
| 10 | `10._partner_earnings` | `code.html`, `screen.png` | Payouts ledger: Daily payout, base pay, distance allowance, performance incentives, weekly bank settlement status. |
| 11 | `11._partner_profile` | `code.html`, `screen.png` | Fleet partner identity: Name, partner ID, hub location, vehicle details, driving license KYC, emergency contacts. |
| - | `bharat_luxe_commerce` | `DESIGN.md` | Delivery partner app design tokens and layout rules. |

---

## 3. Admin Dashboard (Web) (`./StichUiAll/Admin dashboard (web)`) - 18 Screens

| # | Screen Name / Folder | Primary File Paths | What It Shows & Key UI Elements |
|---|---|---|---|
| 1 | `admin_login_bharatmart` | `code.html`, `screen.png` | Store owner admin login: Email/Username, password, 2FA security code, remember session. |
| 2 | `admin_dashboard_bharatmart` | `code.html`, `screen.png` | Central overview: Total revenue (INR), orders count, active shipments, low stock alert counter, revenue chart, recent orders table. |
| 3 | `banner_management_bharatmart_admin` | `code.html`, `screen.png` | Storefront banner management: Active hero carousels, promotion strips, drag-and-drop ordering, schedule dates. |
| 4 | `category_hierarchy_taxonomy_bharatmart_admin` | `code.html`, `screen.png` | Catalog taxonomy editor: Tree view of categories, subcategories, active item counts, icon and image assignment. |
| 5 | `coupons_promotions_management_bharatmart_admin` | `code.html`, `screen.png` | Promotional campaigns: Coupon codes, discount types (Flat ₹ / % off), min order value, validity dates, usage limit tracking. |
| 6 | `create_edit_banner_bharatmart_admin` | `code.html`, `screen.png` | Banner editor: Banner title, subtitle, image uploader, target category/product link, background color picker, publish status. |
| 7 | `create_edit_product_bharatmart_admin` | `code.html`, `screen.png` | Product creation: Title, brand, SKU, category, MRP, selling price, stock, multi-variant manager (colors, sizes), highlights, photo uploader. |
| 8 | `customers_management_directory_bharatmart_admin` | `code.html`, `screen.png` | Customer directory: Name, phone, email, registered date, total orders, lifetime spend in INR, status (Active/Blocked). |
| 9 | `customer_reviews_moderation_bharatmart_admin` | `code.html`, `screen.png` | Review moderation queue: Star rating, review text, uploaded customer photos, approve/reject review buttons. |
| 10 | `delivery_partners_fleet_logistics_bharatmart_admin` | `code.html`, `screen.png` | Fleet management: Active delivery agents, online/offline status, assigned deliveries, daily performance metrics. |
| 11 | `homepage_section_manager_bharatmart_admin` | `code.html`, `screen.png` | Storefront layout manager: Reorder sections (Hero carousel, Flash deals, Trending categories, Best sellers, Banner strips). |
| 12 | `inventory_stock_management_bharatmart_admin` | `code.html`, `screen.png` | Real-time inventory table: Product title, SKU, current stock, threshold alert level, in-stock/low-stock/out-of-stock badges, quick restock. |
| 13 | `notification_alerts_composer_bharatmart_admin` | `code.html`, `screen.png` | Push notification broadcast: Title, message body, target audience (All users / Active shoppers), deep link, schedule time. |
| 14 | `orders_fulfillment_management_bharatmart_admin` | `code.html`, `screen.png` | Order fulfillment hub: Order ID, customer, order items, total amount, payment status (Paid/COD), fulfillment status, assign to delivery partner. |
| 15 | `payments_financial_settlements_bharatmart_admin` | `code.html`, `screen.png` | Financial settlements: Daily gross sales, gateway fees, net payouts, COD collections pending reconciliation. |
| 16 | `product_catalog_inventory_bharatmart_admin` | `code.html`, `screen.png` | Master product catalog: Filter by category, price, stock status; search by SKU; bulk edit prices and export CSV. |
| 17 | `reports_analytics_hub_bharatmart_admin` | `code.html`, `screen.png` | Business intelligence: Sales growth trends, top selling categories, customer acquisition metrics, average order value (AOV). |
| 18 | `support_tickets_inbox_bharatmart_admin` | `code.html`, `screen.png` | Customer support ticketing: Ticket ID, customer name, issue category (Cancellation, Delivery Delay, Refund), status, reply composer. |
| - | `single_store_indian_e_commerce_platform` | `DESIGN.md` | Admin web dashboard design tokens and desktop layout guidelines. |

---

## 4. Requirement Gap Analysis (Features with NO Screen in Stitch)

Audit check against complete requirements:
1. **Live GPS Map Tracking with real-time websocket pin movement on Customer App:** Customer app has static tracking milestones (`27._order_tracking_timeline`), but full live interactive turn-by-turn map tracking only exists in the Delivery Partner app (`5._start_delivery_navigation`).
2. **Bank NetBanking selector popup with all 54 Indian banks:** Customer app screen `23._checkout_payment_method` lists major banks (HDFC, ICICI, SBI, Axis) and "Other Banks" dropdown, but no individual screen for each minor bank portal.
3. **Delivery Partner live voice chat interface:** Voice communication is represented via direct dialer (`tel:+91...`), no custom VoIP screen exists.

All other requirements map directly to screens in the Stitch inventory.
