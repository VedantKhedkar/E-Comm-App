# UI-to-API Mapping Specification (Preparation for Phases 10B & 10C)

This document establishes the bidirectional mapping between the existing frontend mock implementations (`apps/mobile` services and `apps/admin` context store) and the backend REST endpoints developed in Phase 10.

---

## 1. Architectural & Schema Differences Summary

| Concern | Frontend Mock (Phases 01-07) | Backend API (Phase 10) | Transformation Rule |
|---|---|---|---|
| **Currency** | Decimal Rupees (e.g., `1499`, `1899.50`) | Integer Paise (e.g., `149900`, `189950`) | Inbound: `rupees * 100`<br>Outbound: `Math.round(paise / 100)` or format using `Intl.NumberFormat('en-IN')` |
| **Product Title** | `p.title` | `product.name` | Map `title <-> name` |
| **Product Image** | Single `p.imageUrl` string | Array of `product.images` with `isPrimary`, `url`, `thumbnailUrl` | Outbound primary: `images.find(i => i.isPrimary)?.url \|\| images[0]?.url` |
| **Variants** | Loose options array in some items | Explicit `product.variants` array with `id`, `sku`, `pricePaise`, `stock` | Each product has $\ge 1$ variant |
| **Stock Exposure** | Exact integer `p.stock` (e.g. `24`) | Obfuscated status: `IN_STOCK`, `LOW_STOCK` (with `stockCount` $\le 5$), `OUT_OF_STOCK` | Protects inventory levels from competitor scraping |
| **Discounts** | Manually set `p.discountPercentage` | Server-computed `discountPercent` | Server computes discount: $\text{round}\left(\frac{\text{MRP} - \text{Price}}{\text{MRP}} \times 100\right)$ |
| **Product Status** | Strings like `'In Stock'`, `'Draft'` | Enum: `'DRAFT'`, `'ACTIVE'`, `'ARCHIVED'` | Standardized uppercase Prisma enum |
| **Categories** | Static array with `subCategories` array of strings | Recursive tree: `subcategories` array of Category objects with `id`, `slug`, `name` | Nested relational objects |
| **Audit Logs** | Client-side array `auditLogs` in localStorage | PostgreSQL table `audit_logs` created server-side on mutation | Transparently managed by backend service; UI reads via `/api/v1/admin/audit-logs` |

---

## 2. Mobile App Services to Backend API Mapping

### `productService.js` (apps/mobile/src/services/productService.js)

| Mock Function | Backend Endpoint | Query Params / Body Mapping | Response Adaptation |
|---|---|---|---|
| `getProducts(filters)` | `GET /api/v1/products` | `categorySlug` -> `category`<br>`subCategorySlug` -> `subcategory`<br>`search` -> `q`<br>`minPrice` -> `minPrice * 100`<br>`maxPrice` -> `maxPrice * 100`<br>`inStockOnly` -> `inStock=true`<br>`brands` -> `brand`<br>`sortBy` -> `sortBy` | Response `data.items` mapped: `item.name` -> `item.title`, `item.pricePaise / 100` -> `item.price`, `item.mrpPaise / 100` -> `item.originalPrice` |
| `getProductById(id)` | `GET /api/v1/products/:idOrSlug` | `id` in URL path | Maps variants, specifications, images, and tax slab |
| `getFlashDeals()` | `GET /api/v1/home` (Section: `FLASH_SALE`) or `GET /api/v1/products?isFlashSale=true` | In `GET /home`, section data contains `campaign` and `products` | Resolves flash campaign deadline + discounted prices |
| `getDealsOfTheDay()` | `GET /api/v1/home` (Section: `PRODUCT_GRID` with filter `deals`) | Embedded in home feed | Filters products with high discounts |
| `getNewArrivals()` | `GET /api/v1/products?sortBy=newest&limit=6` | `sortBy=newest&limit=6` | Returns latest added active products |
| `getBestSellers()` | `GET /api/v1/products?sortBy=rating_desc&limit=6` | `sortBy=rating_desc&limit=6` | Products with highest ratings & sales |
| `getAvailableBrands(cat)` | `GET /api/v1/brands?category=:cat` | `category` query param | Returns brand list with item counts |
| `getSearchSuggestions(q)` | `GET /api/v1/search/suggestions?q=:q` | `q` query param | Direct string array suggestions |

### `categoryService.js` (apps/mobile/src/services/categoryService.js)

| Mock Function | Backend Endpoint | Query Params / Body Mapping | Response Adaptation |
|---|---|---|---|
| `getCategories()` | `GET /api/v1/categories` | None | Returns active categories tree with nested `subcategories` |
| `getCategoryBySlug(slug)` | `GET /api/v1/categories/:slug` | Slug in URL path | Returns category object with product count |

### `bannerService.js` (apps/mobile/src/services/bannerService.js)

| Mock Function | Backend Endpoint | Query Params / Body Mapping | Response Adaptation |
|---|---|---|---|
| `getBanners()` | `GET /api/v1/home` | Resolved inside `BANNER_CAROUSEL` section | Returns scheduled, active banners with mobile & desktop images |

---

## 3. Admin App Store Actions to Backend API Mapping

### `adminContext.jsx` (apps/admin/src/store/adminContext.jsx)

| Store Action | Backend Endpoint | HTTP Method | Required Payload / Params |
|---|---|---|---|
| `addProduct(productData)` | `/api/v1/admin/products` | `POST` | Converts prices to paise (`price * 100`, `mrp * 100`), validates $\ge 1$ variant, writes initial `StockMovement` |
| `updateProduct(id, updates)` | `/api/v1/admin/products/:id` | `PUT` | Sends updated fields with prices converted to paise |
| `deleteProduct(id)` | `/api/v1/admin/products/:id` | `DELETE` | Executes soft delete (`deletedAt = NOW()`), records audit log |
| `updateStock(id, newStock)` | `/api/v1/admin/products/:id/stock` | `PATCH` | Updates variant stock, records inventory `StockMovement` |
| `duplicateProduct(id)` | `/api/v1/admin/products/:id/duplicate` | `POST` | Clones product into `DRAFT` status with appended `-COPY` SKU |
| `bulkUpdateStatus(ids, status)` | `/api/v1/admin/products/bulk-status` | `POST` | `{ productIds: ids, status: 'ACTIVE' \| 'ARCHIVED' \| 'DRAFT' }` |
| `bulkDelete(ids)` | `/api/v1/admin/products/bulk-delete` | `POST` | `{ productIds: ids }` (soft delete) |
| `exportProductsCSV(filters)` | `/api/v1/admin/products/export` | `GET` | Downloads dynamic `.csv` file respecting filters |
| `addCategory(categoryData)` | `/api/v1/admin/categories` | `POST` | Creates category with slug, icon, sortOrder |
| `updateCategory(id, updates)` | `/api/v1/admin/categories/:id` | `PUT` | Updates category metadata |
| `deleteCategory(id)` | `/api/v1/admin/categories/:id` | `DELETE` | Soft deletes category |
| `reorderCategories(orders)` | `/api/v1/admin/categories/reorder` | `POST` | `{ orders: [{ id, sortOrder }] }` |
| `addBanner(bannerData)` | `/api/v1/admin/banners` | `POST` | Creates promotional banner with placement & schedule |
| `updateBanner(id, updates)` | `/api/v1/admin/banners/:id` | `PUT` | Updates banner details |
| `toggleBannerStatus(id, isActive)` | `/api/v1/admin/banners/:id/status` | `PATCH` | `{ isActive }` |
| `reorderBanners(orders)` | `/api/v1/admin/banners/reorder` | `POST` | `{ orders: [{ id, sortOrder }] }` |
| `deleteBanner(id)` | `/api/v1/admin/banners/:id` | `DELETE` | Deletes banner from database |
| `updateSectionVisibility(id, v)` | `/api/v1/admin/homepage-sections/:id/visibility` | `PATCH` | `{ isVisible: v }` |
| `reorderSections(orders)` | `/api/v1/admin/homepage-sections/reorder` | `POST` | `{ orders: [{ id, position }] }` |
