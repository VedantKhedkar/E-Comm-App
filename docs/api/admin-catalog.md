# Admin Catalogue and Homepage CMS API Specification

All endpoints in this specification are mounted under `/api/v1/admin`. They require authentication (`Bearer <accessToken>`) and check staff role permissions (`requirePermission('<module>:<action>')`). Requests from customers, delivery partners, or staff without permission are strictly rejected with HTTP `403 Forbidden`.

## Table of Contents
1. [Authentication & Permissions](#authentication--permissions)
2. [Audit Logging Policy](#audit-logging-policy)
3. [Image Uploads](#image-uploads)
4. [Category Management](#category-management)
5. [Product Management](#product-management)
6. [Banner Management](#banner-management)
7. [Homepage Sections Management](#homepage-sections-management)
8. [Campaign Management](#campaign-management)
9. [Product CSV Export](#product-csv-export)

---

## Authentication & Permissions

Every request must include the header:
```http
Authorization: Bearer <accessToken>
```

Permissions are strictly enforced on each endpoint:
| Endpoint | Method | Required Permission | Description |
|---|---|---|---|
| `/api/v1/admin/categories` | GET | `catalog:read` | List categories |
| `/api/v1/admin/categories` | POST | `catalog:create` | Create category |
| `/api/v1/admin/categories/:id` | PUT | `catalog:update` | Update category |
| `/api/v1/admin/categories/reorder` | POST | `catalog:update` | Reorder categories |
| `/api/v1/admin/categories/:id` | DELETE | `catalog:delete` | Soft delete category |
| `/api/v1/admin/products` | GET | `catalog:read` | List products |
| `/api/v1/admin/products/:id` | GET | `catalog:read` | Get product details |
| `/api/v1/admin/products` | POST | `catalog:create` | Create product with variants |
| `/api/v1/admin/products/:id` | PUT | `catalog:update` | Update product |
| `/api/v1/admin/products/:id/duplicate` | POST | `catalog:create` | Duplicate product |
| `/api/v1/admin/products/bulk-status` | POST | `catalog:update` | Bulk status update |
| `/api/v1/admin/products/bulk-delete` | POST | `catalog:delete` | Bulk soft delete |
| `/api/v1/admin/products/:id` | DELETE | `catalog:delete` | Soft delete product |
| `/api/v1/admin/products/export` | GET | `catalog:export` | Export CSV |
| `/api/v1/admin/uploads/image` | POST | `catalog:create` or `cms:create` | Upload image |
| `/api/v1/admin/banners` | GET | `cms:read` | List banners |
| `/api/v1/admin/banners` | POST | `cms:create` | Create banner |
| `/api/v1/admin/banners/:id` | PUT | `cms:update` | Update banner |
| `/api/v1/admin/banners/:id/status` | PATCH | `cms:update` | Toggle banner status |
| `/api/v1/admin/banners/reorder` | POST | `cms:update` | Reorder banners |
| `/api/v1/admin/banners/:id` | DELETE | `cms:delete` | Delete banner |
| `/api/v1/admin/homepage-sections` | GET | `cms:read` | List sections |
| `/api/v1/admin/homepage-sections` | POST | `cms:create` | Create section |
| `/api/v1/admin/homepage-sections/:id` | PUT | `cms:update` | Update section |
| `/api/v1/admin/homepage-sections/:id/visibility` | PATCH | `cms:update` | Toggle visibility |
| `/api/v1/admin/homepage-sections/reorder` | POST | `cms:update` | Reorder sections |
| `/api/v1/admin/homepage-sections/:id` | DELETE | `cms:delete` | Delete section |
| `/api/v1/admin/campaigns` | GET | `promotions:read` | List campaigns |
| `/api/v1/admin/campaigns` | POST | `promotions:create` | Create campaign |
| `/api/v1/admin/campaigns/:id` | PUT | `promotions:update` | Update campaign |
| `/api/v1/admin/campaigns/:id/status` | PATCH | `promotions:update` | Toggle campaign active status |
| `/api/v1/admin/campaigns/:id` | DELETE | `promotions:delete` | Delete campaign |

---

## Audit Logging Policy

Every mutation (create, update, delete, reorder, duplicate, bulk action) writes an `AuditLog` entry in PostgreSQL containing:
- `staffId`: ID of the acting staff user
- `module`: e.g., `CATALOG`, `CMS`, `PROMOTIONS`
- `action`: e.g., `PRODUCT_CREATE`, `CATEGORY_DELETE`, `BANNER_STATUS_UPDATE`
- `entity`: e.g., `Product`, `Category`, `Banner`
- `entityId`: Target resource UUID
- `before`: Snapshot of previous values (or null for creates)
- `after`: Snapshot of updated values (or null for deletes)
- `ip`, `userAgent`: Origin metadata

Secrets, tokens, or hashed credentials are never recorded in `AuditLog`.

---

## Image Uploads

### POST /api/v1/admin/uploads/image
Accepts multipart form-data (`field: "file"`).
- **Validation:**
  - Allowed types: JPEG, PNG, WebP
  - Magic byte inspection verifies true image content; fake file extensions or renamed SVGs are rejected with HTTP 400.
  - Maximum size: 5 MB
- **Storage:**
  - Saved to `apps/api/uploads/` with random UUID filenames.
  - Generates thumbnail (`-thumb.webp` 150x150) and medium (`-medium.webp` 600x600) variants via `sharp`.
- **Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "url": "/uploads/products/9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d.webp",
    "thumbnailUrl": "/uploads/products/9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d-thumb.webp",
    "mediumUrl": "/uploads/products/9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d-medium.webp",
    "mimeType": "image/webp",
    "sizeBytes": 142050
  }
}
```

---

## Product Management Rules & Validation

1. **MRP & Selling Price:** `mrpPaise >= pricePaise`. Setting a selling price higher than MRP is rejected with HTTP 400.
2. **Non-negative Integers:** All money and stock fields must be integers $\ge 0$.
3. **SKU Uniqueness:** SKU must be unique across all products case-insensitively. Duplicate SKU attempts return HTTP 409 Conflict.
4. **Variants:** Every product must have at least one variant. Creating a variant with initial stock automatically records an initial `StockMovement` entry (`type: "INITIAL"`).
5. **Soft Delete:** Products are soft-deleted by setting `deletedAt = NOW()`. Soft-deleted products are immediately excluded from public discovery, but historical orders referencing them retain integrity.
6. **Duplication:** `POST /products/:id/duplicate` creates a cloned product in `DRAFT` status with a newly appended `-COPY-<timestamp>` SKU and a `-copy-<timestamp>` slug, allowing safe editing before publishing.

---

## Product CSV Export

### GET /api/v1/admin/products/export
Streams filtered product data as a standard CSV download:
- `Content-Type: text/csv; charset=utf-8`
- `Content-Disposition: attachment; filename="products-export-<date>.csv"`
- Columns include: `SKU`, `Name`, `Category`, `Brand`, `MRP (₹)`, `Price (₹)`, `Stock`, `Status`, `GST Rate (%)`, `HSN Code`, `Created At`.
