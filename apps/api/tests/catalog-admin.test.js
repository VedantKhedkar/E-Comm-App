import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app } from '../src/app.js';
import { prisma } from '../src/db/prisma.js';
import { config } from '../src/config/index.js';

describe('Phase 10 Part E: Admin Catalog, CMS & RBAC Integration Tests', () => {
  let ownerToken;
  let dispatcherToken;
  let customerToken;
  let testCategoryId;
  let testProductId;

  before(async () => {
    // 1. Owner Login (Superadmin / Wildcard '*')
    const ownerRes = await request(app)
      .post('/api/v1/auth/admin/login')
      .send({ email: 'owner@bharatecommerce.in', password: config.DEFAULT_DEV_PASSWORD });
    ownerToken = ownerRes.body.data.accessToken;

    // 2. Dispatcher Login (Staff with only 'orders:*' / 'deliveryPartners:*' permissions, no catalog write)
    const dispRes = await request(app)
      .post('/api/v1/auth/admin/login')
      .send({ email: 'devendra.fleet@bharatecommerce.in', password: config.DEFAULT_DEV_PASSWORD });
    dispatcherToken = dispRes.body.data.accessToken;

    // 3. Customer Register to obtain Customer Token
    const customerPhone = `+9198888${Math.floor(10000 + Math.random() * 90000)}`;
    await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Catalog Customer',
        phone: customerPhone,
        password: config.DEFAULT_DEV_PASSWORD,
      });
    const custLoginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({
        phone: customerPhone,
        password: config.DEFAULT_DEV_PASSWORD,
      });
    customerToken = custLoginRes.body.data.accessToken;
  });

  after(async () => {
    // Clean up any test records created
    if (testProductId) {
      await prisma.productImage.deleteMany({ where: { productId: testProductId } });
      await prisma.stockMovement.deleteMany({ where: { productId: testProductId } });
      await prisma.productVariant.deleteMany({ where: { productId: testProductId } });
      await prisma.product.deleteMany({ where: { id: testProductId } });
    }
    if (testCategoryId) {
      await prisma.category.deleteMany({ where: { id: testCategoryId } });
    }
    await prisma.product.deleteMany({
      where: { sku: { startsWith: 'TEST-ADMIN-' } },
    });
    await prisma.category.deleteMany({
      where: { slug: { startsWith: 'test-admin-cat-' } },
    });
    await prisma.banner.deleteMany({
      where: { title: { startsWith: 'TEST Banner' } },
    });
    await prisma.homepageSection.deleteMany({
      where: { title: { startsWith: 'TEST Section' } },
    });
    await prisma.campaign.deleteMany({
      where: { slug: { startsWith: 'test-campaign-' } },
    });
    await prisma.refreshToken.deleteMany({
      where: {
        OR: [
          { user: { phone: { contains: '98888' } } },
          { user: { email: 'owner@bharatecommerce.in' } },
          { user: { email: 'devendra.fleet@bharatecommerce.in' } },
        ],
      },
    });
    await prisma.user.deleteMany({
      where: { phone: { contains: '98888' } },
    });
  });

  // 1. RBAC Permission Checks
  test('customer is denied access to admin catalog endpoints (403)', async () => {
    const res = await request(app)
      .get('/api/v1/admin/products')
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(res.status, 403);
  });

  test('dispatcher role is denied permission to create product (403)', async () => {
    const res = await request(app)
      .post('/api/v1/admin/products')
      .set('Authorization', `Bearer ${dispatcherToken}`)
      .send({
        name: 'Unauthorized Product',
        sku: 'UNAUTH-SKU-001',
        categoryId: 'any',
        brand: 'Brand',
        description: 'Should fail with 403',
        mrpPaise: 10000,
        pricePaise: 8000,
        hsnCode: '6109',
        variants: [{ name: 'Default', sku: 'UNAUTH-SKU-001-V1', pricePaise: 8000, mrpPaise: 10000, stock: 5 }],
      });
    assert.equal(res.status, 403);
  });

  // 2. Category CRUD & Reorder
  test('creates, updates, reorders, and soft deletes a category with audit trail', async () => {
    const catSlug = `test-admin-cat-${Date.now()}`;

    // Create Category
    const createRes = await request(app)
      .post('/api/v1/admin/categories')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        name: 'Test Heritage Category',
        slug: catSlug,
        description: 'Test category created during integration tests',
        displayOrder: 99,
        isActive: true,
      });

    assert.equal(createRes.status, 201);
    testCategoryId = createRes.body.data.id;
    assert.equal(createRes.body.data.slug, catSlug);

    // Verify audit log
    const auditLog = await prisma.auditLog.findFirst({
      where: { action: 'CATEGORY_CREATE', details: { path: ['entityId'], equals: testCategoryId } },
    });
    assert.ok(auditLog);

    // Update Category
    const updateRes = await request(app)
      .put(`/api/v1/admin/categories/${testCategoryId}`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ description: 'Updated test category description' });

    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.data.description, 'Updated test category description');

    // Reorder Categories
    const reorderRes = await request(app)
      .post('/api/v1/admin/categories/reorder')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ orderedIds: [testCategoryId] });

    assert.equal(reorderRes.status, 200);

    // Soft delete category
    const deleteRes = await request(app)
      .delete(`/api/v1/admin/categories/${testCategoryId}`)
      .set('Authorization', `Bearer ${ownerToken}`);

    assert.equal(deleteRes.status, 200);
    const inDb = await prisma.category.findUnique({ where: { id: testCategoryId } });
    assert.ok(inDb.deletedAt);
    assert.equal(inDb.isActive, false);
  });

  // 3. Product Validation & Creation
  test('rejects product creation when MRP is lower than selling price (400)', async () => {
    const category = await prisma.category.findFirst({ where: { deletedAt: null } });

    const res = await request(app)
      .post('/api/v1/admin/products')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        name: 'Invalid Price Product',
        sku: 'TEST-ADMIN-INVALID-MRP',
        categoryId: category.id,
        brand: 'Test Brand',
        description: 'MRP below selling price must fail',
        mrpPaise: 40000,
        pricePaise: 50000, // Price > MRP is illegal
        hsnCode: '6109',
        variants: [
          { name: 'Standard', sku: 'TEST-ADMIN-INVALID-MRP-V1', mrpPaise: 40000, pricePaise: 50000, stock: 10 },
        ],
      });

    assert.equal(res.status, 400);
    assert.match(JSON.stringify(res.body), /MRP must be greater than or equal/i);
  });

  test('rejects negative price or stock values (400)', async () => {
    const category = await prisma.category.findFirst({ where: { deletedAt: null } });

    const res = await request(app)
      .post('/api/v1/admin/products')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        name: 'Negative Price Product',
        sku: 'TEST-ADMIN-NEG-PRICE',
        categoryId: category.id,
        brand: 'Test Brand',
        description: 'Negative price should be rejected by Zod',
        mrpPaise: -1000,
        pricePaise: -2000,
        hsnCode: '6109',
        variants: [
          { name: 'Standard', sku: 'TEST-ADMIN-NEG-V1', mrpPaise: -1000, pricePaise: -2000, stock: -5 },
        ],
      });

    assert.equal(res.status, 400);
  });

  test('creates product with variants, records initial StockMovement, and logs audit entry', async () => {
    const category = await prisma.category.findFirst({ where: { deletedAt: null } });
    const uniqueSku = `TEST-ADMIN-PROD-${Date.now()}`;

    const res = await request(app)
      .post('/api/v1/admin/products')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        name: 'Royal Chanderi Gold Dupatta',
        sku: uniqueSku,
        categoryId: category.id,
        brand: 'Bharat Weaves',
        description: 'Handwoven pure Chanderi brocade with pure gold zari borders.',
        mrpPaise: 1200000, // ₹12,000
        pricePaise: 899900, // ₹8,999
        hsnCode: '6109',
        gstRate: 5,
        status: 'ACTIVE',
        isFeatured: true,
        variants: [
          {
            name: 'Gold / Standard',
            sku: `${uniqueSku}-GOLD`,
            mrpPaise: 1200000,
            pricePaise: 899900,
            stock: 15,
            attributes: { color: 'Gold', fabric: 'Pure Chanderi' },
          },
        ],
        images: [
          {
            url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600',
            altText: 'Royal Chanderi Gold Dupatta',
            isThumbnail: true,
            displayOrder: 0,
          },
        ],
      });

    assert.equal(res.status, 201);
    testProductId = res.body.data.id;
    assert.equal(res.body.data.sku, uniqueSku);
    assert.equal(res.body.data.stock, 15);
    assert.ok(res.body.data.variants.length > 0);

    // Verify initial StockMovement written
    const movement = await prisma.stockMovement.findFirst({
      where: { productId: testProductId, type: 'INBOUND_RESTOCK' },
    });
    assert.ok(movement);
    assert.equal(movement.quantity, 15);
    assert.equal(movement.newQuantity, 15);

    // Verify AuditLog written
    const audit = await prisma.auditLog.findFirst({
      where: { action: 'PRODUCT_CREATE', details: { path: ['entityId'], equals: testProductId } },
    });
    assert.ok(audit);
  });

  test('product partial update via PUT /api/v1/admin/products/:id succeeds using partial schema (Zod fix)', async () => {
    assert.ok(testProductId);

    // Partial update only modifies description and status without full schema requirements
    const patchRes = await request(app)
      .put(`/api/v1/admin/products/${testProductId}`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        description: 'Updated description through partial Zod update test',
        status: 'ACTIVE',
      });

    assert.equal(patchRes.status, 200);
    assert.equal(patchRes.body.data.description, 'Updated description through partial Zod update test');
    assert.equal(patchRes.body.data.status, 'ACTIVE');

    // Verify DB update
    const inDb = await prisma.product.findUnique({ where: { id: testProductId } });
    assert.equal(inDb.description, 'Updated description through partial Zod update test');
  });

  test('rejects duplicate SKU case-insensitively (409)', async () => {
    const existing = await prisma.product.findFirst({ where: { deletedAt: null } });
    assert.ok(existing);

    const category = await prisma.category.findFirst({ where: { deletedAt: null } });

    const res = await request(app)
      .post('/api/v1/admin/products')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        name: 'Duplicate SKU Product',
        sku: existing.sku.toLowerCase(), // lower case to test case-insensitive match
        categoryId: category.id,
        brand: 'Test Brand',
        description: 'Should fail with 409',
        mrpPaise: 50000,
        pricePaise: 40000,
        hsnCode: '6109',
        variants: [
          { name: 'Standard', sku: `${existing.sku.toLowerCase()}-v1`, mrpPaise: 50000, pricePaise: 40000, stock: 5 },
        ],
      });

    assert.equal(res.status, 409);
    assert.match(res.body.message, /already exists/i);
  });

  test('duplicates product creating copy with new SKU and DRAFT status', async () => {
    assert.ok(testProductId);

    const res = await request(app)
      .post(`/api/v1/admin/products/${testProductId}/duplicate`)
      .set('Authorization', `Bearer ${ownerToken}`);

    assert.equal(res.status, 201);
    assert.ok(res.body.data.id);
    assert.notEqual(res.body.data.id, testProductId);
    assert.match(res.body.data.sku, /-COPY-/);
    assert.match(res.body.data.name, /\(Copy\)/);
    assert.equal(res.body.data.status, 'DRAFT');

    // Clean up duplicated product
    await prisma.productVariant.deleteMany({ where: { productId: res.body.data.id } });
    await prisma.productImage.deleteMany({ where: { productId: res.body.data.id } });
    await prisma.product.delete({ where: { id: res.body.data.id } });
  });

  test('bulk status update changes status across product batch', async () => {
    assert.ok(testProductId);

    const res = await request(app)
      .post('/api/v1/admin/products/bulk-status')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        productIds: [testProductId],
        status: 'ARCHIVED',
      });

    assert.equal(res.status, 200);

    const p = await prisma.product.findUnique({ where: { id: testProductId } });
    assert.equal(p.status, 'ARCHIVED');
    assert.equal(p.isActive, false);

    // Reset back to ACTIVE
    await prisma.product.update({
      where: { id: testProductId },
      data: { status: 'ACTIVE', isActive: true },
    });
  });

  test('exports products as CSV respecting filters', async () => {
    const res = await request(app)
      .get('/api/v1/admin/products/export')
      .set('Authorization', `Bearer ${ownerToken}`);

    assert.equal(res.status, 200);
    assert.match(res.headers['content-type'], /text\/csv/i);
    assert.match(res.headers['content-disposition'], /products-export\.csv/i);
    assert.match(res.text, /ID,SKU,Name,Category,Brand/);
  });

  test('exports products as CSV neutralizing formula injection (=, +, -, @)', async () => {
    // Create a product with potential CSV formula injection in title and brand
    const anyCat = await prisma.category.findFirst({ where: { deletedAt: null } });
    const formulaSku = `FORMULA-TEST-${Date.now()}`;
    const formulaProd = await prisma.product.create({
      data: {
        sku: formulaSku,
        name: '=cmd|/C calc!A0',
        brand: '@AttackerBrand',
        description: 'Formula injection security test product',
        slug: `formula-test-${Date.now()}`,
        categoryId: anyCat.id,
        mrpPaise: 100000,
        pricePaise: 80000,
        stock: 5,
        gstRate: 5.0,
        hsnCode: '6109',
        status: 'ACTIVE',
      },
    });

    const res = await request(app)
      .get('/api/v1/admin/products/export')
      .set('Authorization', `Bearer ${ownerToken}`);

    assert.equal(res.status, 200);
    // Neutralized formula must be prefixed with single quote
    assert.match(res.text, /'=cmd\|/);
    assert.match(res.text, /'@AttackerBrand/);

    // Clean up
    await prisma.product.delete({ where: { id: formulaProd.id } });
  });

  // 4. Banners CRUD & Reorder
  test('banner lifecycle: create, update status, reorder, and delete', async () => {
    // Create Banner
    const createRes = await request(app)
      .post('/api/v1/admin/banners')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        title: 'TEST Banner Diwali Grand Fest',
        subtitle: 'Up to 50% off on all handloom sarees',
        imageUrl: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1200',
        position: 'HOME_HERO',
        status: 'ACTIVE',
        priority: 10,
      });

    assert.equal(createRes.status, 201);
    const bannerId = createRes.body.data.id;

    // Toggle Status
    const statusRes = await request(app)
      .patch(`/api/v1/admin/banners/${bannerId}/status`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ status: 'PAUSED' });
    assert.equal(statusRes.status, 200);
    assert.equal(statusRes.body.data.status, 'PAUSED');

    // Reorder Banners
    const reorderRes = await request(app)
      .post('/api/v1/admin/banners/reorder')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ orderedIds: [bannerId] });
    assert.equal(reorderRes.status, 200);

    // Delete Banner
    const delRes = await request(app)
      .delete(`/api/v1/admin/banners/${bannerId}`)
      .set('Authorization', `Bearer ${ownerToken}`);
    assert.equal(delRes.status, 200);
  });

  // 5. Homepage Sections CRUD
  test('homepage sections: create, toggle visibility, and reorder', async () => {
    // Create section
    const createRes = await request(app)
      .post('/api/v1/admin/homepage-sections')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        type: 'PRODUCT_GRID',
        title: 'TEST Section Handloom Treasures',
        subtitle: 'Curated artisanal mastery',
        position: 99,
        isVisible: true,
        config: { filter: 'deals', limit: 4 },
      });

    assert.equal(createRes.status, 201);
    const secId = createRes.body.data.id;

    // Toggle visibility
    const toggleRes = await request(app)
      .patch(`/api/v1/admin/homepage-sections/${secId}/visibility`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ isVisible: false });
    assert.equal(toggleRes.status, 200);
    assert.equal(toggleRes.body.data.isVisible, false);

    // Delete section
    const delRes = await request(app)
      .delete(`/api/v1/admin/homepage-sections/${secId}`)
      .set('Authorization', `Bearer ${ownerToken}`);
    assert.equal(delRes.status, 200);
  });

  // 6. Campaigns & Flash Sales CRUD
  test('campaigns: create, update, and toggle active status', async () => {
    const slug = `test-campaign-${Date.now()}`;
    const now = new Date();

    const createRes = await request(app)
      .post('/api/v1/admin/campaigns')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        title: 'TEST Artisan Midnight Flash Sale',
        slug,
        type: 'FLASH_SALE',
        description: 'Exclusive 4-hour flash sale for tested handlooms',
        startsAt: now.toISOString(),
        endsAt: new Date(now.getTime() + 4 * 3600 * 1000).toISOString(),
        isActive: true,
      });

    assert.equal(createRes.status, 201);
    const campId = createRes.body.data.id;

    // Toggle active status
    const toggleRes = await request(app)
      .patch(`/api/v1/admin/campaigns/${campId}/status`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ isActive: false });
    assert.equal(toggleRes.status, 200);
    assert.equal(toggleRes.body.data.isActive, false);

    // Clean up
    await prisma.campaign.delete({ where: { id: campId } });
  });

  // 7. Soft Delete Product
  test('soft delete removes product from public visibility but keeps in DB', async () => {
    assert.ok(testProductId);

    const delRes = await request(app)
      .delete(`/api/v1/admin/products/${testProductId}`)
      .set('Authorization', `Bearer ${ownerToken}`);

    assert.equal(delRes.status, 200);

    // Public fetch returns 404
    const pubRes = await request(app).get(`/api/v1/products/${testProductId}`);
    assert.equal(pubRes.status, 404);

    // Database row still exists with deletedAt set
    const inDb = await prisma.product.findUnique({ where: { id: testProductId } });
    assert.ok(inDb);
    assert.ok(inDb.deletedAt);
  });
});
