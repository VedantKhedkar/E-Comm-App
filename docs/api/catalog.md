# Public Catalogue and Homepage CMS API Specification

All endpoints in this specification are mounted under `/api/v1` and are publicly accessible without authentication.

## Table of Contents
1. [General Principles](#general-principles)
2. [Caching & Performance](#caching--performance)
3. [Money & Inventory Rules](#money--inventory-rules)
4. [Public Endpoints](#public-endpoints)
   - [GET /api/v1/home](#1-get-apiv1home)
   - [GET /api/v1/categories](#2-get-apiv1categories)
   - [GET /api/v1/categories/:slug](#3-get-apiv1categoriesslug)
   - [GET /api/v1/products](#4-get-apiv1products)
   - [GET /api/v1/products/:idOrSlug](#5-get-apiv1productsidorslug)
   - [GET /api/v1/products/:id/similar](#6-get-apiv1productsidsimilar)
   - [GET /api/v1/search/suggestions](#7-get-apiv1searchsuggestions)
   - [GET /api/v1/brands](#8-get-apiv1brands)
5. [Standard Error Responses](#standard-error-responses)

---

## General Principles

- **Base URL:** `/api/v1`
- **Authentication:** None required. Public read-only endpoints.
- **Data Safety:** Draft (`DRAFT`), archived (`ARCHIVED`), inactive (`isActive: false`), and soft-deleted (`deletedAt != null`) products and categories are strictly excluded from all public discovery feeds.
- **Zero Secrets:** Responses never expose internal inventory movement IDs, supplier margins, cost prices, or system tokens.

---

## Caching & Performance

Public responses include standard HTTP caching headers:
- `Cache-Control: public, max-age=60, stale-while-revalidate=120`
- `ETag: W/"<md5-hash>"`

When the client passes `If-None-Match: "<etag>"`, the server returns `304 Not Modified` with zero response body when content has not changed.

---

## Money & Inventory Rules

1. **Integer Paise:** All monetary amounts (`mrpPaise`, `pricePaise`, `minPrice`, `maxPrice`) are stored and returned in integer paise (e.g., ₹1,499.00 = `149900`). The client formats paise to rupees for display using `Intl.NumberFormat('en-IN')`.
2. **Server-Computed Discounts:** The server calculates discount percentages:
   $$\text{discountPercent} = \text{round}\left(\frac{\text{mrpPaise} - \text{pricePaise}}{\text{mrpPaise}} \times 100\right)$$
   Clients must never send discounts to the server.
3. **Stock Privacy:** Exact stock numbers are shielded to prevent competitor scraping:
   - `stock > 5`: `stockStatus: "IN_STOCK"`, `stockCount: null`
   - `1 <= stock <= 5`: `stockStatus: "LOW_STOCK"`, `stockCount: <count>` (e.g., "Only 3 left in stock!")
   - `stock == 0`: `stockStatus: "OUT_OF_STOCK"`, `stockCount: 0`

---

## Public Endpoints

### 1. GET /api/v1/home
Returns visible, currently active homepage sections in monotonic ascending `position` order (1..N). Section items (banners, categories, campaigns, curated products) are resolved by the server.

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "sections": [
      {
        "id": "sec-01",
        "type": "BANNER_CAROUSEL",
        "title": null,
        "position": 1,
        "data": {
          "banners": [
            {
              "id": "ban-01",
              "title": "Diwali Grand Sale",
              "subtitle": "Flat 40% Off Handloom Sarees",
              "desktopImage": "/uploads/banners/diwali-desk.webp",
              "mobileImage": "/uploads/banners/diwali-mob.webp",
              "targetType": "CAMPAIGN",
              "targetValue": "diwali-flash-sale-2026"
            }
          ]
        }
      },
      {
        "id": "sec-02",
        "type": "CATEGORY_ROW",
        "title": "Shop by Category",
        "position": 2,
        "data": {
          "categories": [
            {
              "id": "cat-01",
              "name": "Ethnic Wear",
              "slug": "ethnic-wear",
              "icon": "sparkles"
            }
          ]
        }
      },
      {
        "id": "sec-03",
        "type": "FLASH_SALE",
        "title": "Diwali Mahotsav Flash Sale",
        "position": 3,
        "data": {
          "campaign": {
            "id": "camp-01",
            "name": "Diwali Mahotsav",
            "endsAt": "2026-11-20T18:29:59.000Z"
          },
          "products": [
            {
              "id": "prod-01",
              "name": "Kanjeevaram Temple Border Pure Silk Saree",
              "slug": "kanjeevaram-temple-border-pure-silk-saree",
              "brand": "Bharat Heritage",
              "mrpPaise": 1899900,
              "pricePaise": 1399900,
              "discountPercent": 26,
              "stockStatus": "IN_STOCK"
            }
          ]
        }
      }
    ]
  }
}
```

---

### 2. GET /api/v1/categories
Returns the full active categories tree with root categories and nested direct subcategories.

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "cat-root-01",
      "name": "Ethnic Wear",
      "slug": "ethnic-wear",
      "description": "Authentic regional Indian clothing",
      "icon": "sparkles",
      "sortOrder": 1,
      "subcategories": [
        {
          "id": "cat-sub-01",
          "name": "Sarees",
          "slug": "sarees",
          "parentId": "cat-root-01",
          "sortOrder": 1
        }
      ]
    }
  ]
}
```

---

### 3. GET /api/v1/categories/:slug
Returns a single category by slug or UUID, including direct subcategories and active product counts.

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "cat-root-01",
    "name": "Ethnic Wear",
    "slug": "ethnic-wear",
    "description": "Authentic regional Indian clothing",
    "productCount": 18,
    "subcategories": [ ... ]
  }
}
```

---

### 4. GET /api/v1/products
Multi-criteria product search and discovery with filtering, sorting, pagination, and facets.

**Query Parameters:**
| Parameter | Type | Default | Description |
|---|---|---|---|
| `page` | integer | 1 | Page number (1-based) |
| `limit` | integer | 20 | Items per page (max 50) |
| `q` | string | - | Search keyword (matches name, brand, SKU, description) |
| `category` | string | - | Root category slug or ID |
| `subcategory` | string | - | Subcategory slug or ID |
| `brand` | string | - | Brand name (case-insensitive) |
| `minPrice` | integer | - | Minimum price in paise |
| `maxPrice` | integer | - | Maximum price in paise |
| `inStock` | boolean | - | `true` to filter only in-stock items |
| `minRating` | number | - | Minimum average rating (1.0 to 5.0) |
| `sortBy` | string | `relevance` | `relevance`, `price_asc`, `price_desc`, `rating_desc`, `newest` |

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "prod-01",
        "name": "Banarasi Katan Silk Saree",
        "slug": "banarasi-katan-silk-saree",
        "sku": "BHR-SKU-001",
        "brand": "Varanasi Weaves",
        "mrpPaise": 1599900,
        "pricePaise": 1199900,
        "discountPercent": 25,
        "stockStatus": "IN_STOCK",
        "stockCount": null,
        "rating": 4.8,
        "reviewCount": 124,
        "primaryImage": "/uploads/products/banarasi-primary.webp"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "totalItems": 42,
      "totalPages": 3,
      "hasNextPage": true,
      "hasPrevPage": false
    },
    "facets": {
      "brands": [
        { "brand": "Bharat Heritage", "count": 12 },
        { "brand": "Varanasi Weaves", "count": 8 }
      ],
      "priceRange": {
        "minPaise": 49900,
        "maxPaise": 2499900
      }
    }
  }
}
```

---

### 5. GET /api/v1/products/:idOrSlug
Detailed product view with variants, image gallery, structured specifications, and tax information.

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "prod-01",
    "name": "Kanjeevaram Temple Border Pure Silk Saree",
    "slug": "kanjeevaram-temple-border-pure-silk-saree",
    "sku": "BHR-SKU-810",
    "brand": "Bharat Heritage",
    "description": "Authentic handwoven Kanchipuram mulberry silk saree...",
    "mrpPaise": 1899900,
    "pricePaise": 1399900,
    "discountPercent": 26,
    "stockStatus": "IN_STOCK",
    "rating": 4.9,
    "reviewCount": 86,
    "hsnCode": "5007",
    "gstRate": 5,
    "variants": [
      {
        "id": "var-01",
        "name": "Crimson Red / Pure Zari",
        "sku": "BHR-SKU-810-RED",
        "mrpPaise": 1899900,
        "pricePaise": 1399900,
        "stockStatus": "IN_STOCK",
        "options": { "color": "Crimson Red" }
      }
    ],
    "images": [
      {
        "id": "img-01",
        "url": "/uploads/products/kanjeevaram-1.webp",
        "isPrimary": true,
        "sortOrder": 0
      }
    ],
    "specifications": [
      { "key": "Fabric", "value": "Pure Mulberry Silk" },
      { "key": "Zari", "value": "Pure Silver Thread Dipped in Gold" },
      { "key": "Origin", "value": "Kanchipuram, Tamil Nadu" }
    ]
  }
}
```

---

### 6. GET /api/v1/products/:id/similar
Returns up to 8 similar active products from the same category.

---

### 7. GET /api/v1/search/suggestions?q=
Returns autocomplete search suggestions for queries with $\ge 2$ characters.

---

### 8. GET /api/v1/brands
Returns the roster of all active brands with public product counts.
