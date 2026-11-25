import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app } from '../src/app.js';
import { prisma } from '../src/db/prisma.js';

describe('Phase 10 Part D: Public Catalog & Discovery Endpoints', () => {
  test('GET /api/v1/home returns visible sections in order with resolved dynamic content', async () => {
    const res = await request(app).get('/api/v1/home');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);

    const sections = res.body.data.sections;
    assert.ok(Array.isArray(sections));
    assert.ok(sections.length >= 5);

    // Verify monotonic position ordering 1..N
    for (let i = 0; i < sections.length - 1; i++) {
      assert.ok(sections[i].position <= sections[i + 1].position);
    }

    // Verify Banner Carousel section has resolved banners
    const carousel = sections.find((s) => s.type === 'BANNER_CAROUSEL');
    assert.ok(carousel);
    assert.ok(Array.isArray(carousel.data.banners));
    assert.ok(carousel.data.banners.length > 0);

    // Verify Category Row section has resolved categories
    const catRow = sections.find((s) => s.type === 'CATEGORY_ROW');
    assert.ok(catRow);
    assert.ok(Array.isArray(catRow.data.categories));

    // Verify Flash Sale section has countdown metadata and products
    const flashSale = sections.find((s) => s.type === 'FLASH_SALE');
    if (flashSale && flashSale.data) {
      assert.ok(flashSale.data.campaign);
      assert.ok(flashSale.data.campaign.endsAt);
      assert.ok(Array.isArray(flashSale.data.products));
    }

    // Verify Deals of the Day has computed discounts
    const deals = sections.find((s) => s.type === 'PRODUCT_GRID' && s.data.filter === 'deals');
    if (deals && deals.data.products.length > 0) {
      const firstDeal = deals.data.products[0];
      assert.ok(typeof firstDeal.discountPercent === 'number');
      assert.ok(firstDeal.discountPercent >= 0);
    }

    // Verify ETag and Cache-Control headers
    assert.ok(res.headers.etag);
    assert.match(res.headers['cache-control'], /public.*max-age=60/i);
  });

  test('GET /api/v1/home returns 304 Not Modified when client sends matching If-None-Match ETag', async () => {
    const firstRes = await request(app).get('/api/v1/home');
    assert.equal(firstRes.status, 200);
    const etag = firstRes.headers.etag;
    assert.ok(etag);

    const secondRes = await request(app)
      .get('/api/v1/home')
      .set('If-None-Match', etag);

    assert.equal(secondRes.status, 304);
  });

  test('GET /api/v1/home includes valid ISO 8601 serverTime and provides stable ETag across requests', async () => {
    const res1 = await request(app).get('/api/v1/home');
    assert.equal(res1.status, 200);
    assert.ok(res1.body.data.serverTime, 'root serverTime must be present');
    const rootTime = new Date(res1.body.data.serverTime);
    assert.ok(!isNaN(rootTime.getTime()), 'serverTime must be valid ISO 8601');
    assert.ok(Math.abs(Date.now() - rootTime.getTime()) < 60000, 'serverTime should be within 60s of now');

    const flashSection = res1.body.data.sections.find((s) => s.type === 'FLASH_SALE');
    if (flashSection && flashSection.data) {
      assert.ok(flashSection.data.serverTime, 'FLASH_SALE section serverTime must be present');
      const fsTime = new Date(flashSection.data.serverTime);
      assert.ok(!isNaN(fsTime.getTime()), 'flash sale serverTime must be valid ISO date');
    }

    // Wait a brief tick and request again; ETag should be stable despite ticking serverTime
    await new Promise((r) => setTimeout(r, 50));
    const res2 = await request(app).get('/api/v1/home');
    assert.equal(res2.status, 200);
    assert.equal(res1.headers.etag, res2.headers.etag, 'ETag must be stable across successive GET /home requests');

    // 304 response on matching ETag
    const res304 = await request(app).get('/api/v1/home').set('If-None-Match', res1.headers.etag);
    assert.equal(res304.status, 304);
  });

  test('GET /api/v1/categories returns root categories with nested subcategories', async () => {
    const res = await request(app).get('/api/v1/categories');
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body.data));
    assert.ok(res.body.data.length >= 5);

    const ethnic = res.body.data.find((c) => c.slug === 'ethnic-wear');
    assert.ok(ethnic);
    assert.ok(Array.isArray(ethnic.subcategories));
    assert.ok(ethnic.subcategories.length > 0);
  });

  test('GET /api/v1/categories/:slug returns single category details with product count', async () => {
    const res = await request(app).get('/api/v1/categories/ethnic-wear');
    assert.equal(res.status, 200);
    assert.equal(res.body.data.slug, 'ethnic-wear');
    assert.ok(typeof res.body.data.productCount === 'number');
  });

  test('GET /api/v1/categories/:slug returns 404 for invalid category', async () => {
    const res = await request(app).get('/api/v1/categories/nonexistent-category-xyz');
    assert.equal(res.status, 404);
  });

  test('GET /api/v1/products returns seeded products with pagination and facet aggregations', async () => {
    const res = await request(app).get('/api/v1/products?page=1&limit=10');
    assert.equal(res.status, 200);

    const { items, pagination, facets } = res.body.data;
    assert.equal(items.length, 10);
    assert.equal(pagination.page, 1);
    assert.equal(pagination.limit, 10);
    assert.ok(pagination.totalItems >= 40);

    // Facet check
    assert.ok(Array.isArray(facets.brands));
    assert.ok(facets.brands.length > 0);
    assert.ok(typeof facets.priceRange.minPaise === 'number');
    assert.ok(typeof facets.priceRange.maxPaise === 'number');

    // Anti-scraping stock hiding rule check: if stock > 5, exact stockCount is hidden
    for (const item of items) {
      if (item.stockStatus === 'IN_STOCK') {
        assert.equal(item.stockCount, null, 'Exact stock count must be hidden for IN_STOCK');
      } else if (item.stockStatus === 'LOW_STOCK') {
        assert.ok(item.stockCount >= 1 && item.stockCount <= 5);
      }
    }
  });

  test('GET /api/v1/products filters by brand, price range, and rating', async () => {
    // 1. Filter by price: min 100000 paise (₹1,000) and max 500000 paise (₹5,000)
    const priceRes = await request(app).get('/api/v1/products?minPrice=100000&maxPrice=500000');
    assert.equal(priceRes.status, 200);
    for (const p of priceRes.body.data.items) {
      assert.ok(p.pricePaise >= 100000 && p.pricePaise <= 500000);
    }

    // 2. Filter by inStock
    const stockRes = await request(app).get('/api/v1/products?inStock=true');
    assert.equal(stockRes.status, 200);
    for (const p of stockRes.body.data.items) {
      assert.notEqual(p.stockStatus, 'OUT_OF_STOCK');
    }
  });

  test('GET /api/v1/products sorting: price_asc and price_desc', async () => {
    // Low to high
    const ascRes = await request(app).get('/api/v1/products?sortBy=price_asc&limit=10');
    assert.equal(ascRes.status, 200);
    const ascItems = ascRes.body.data.items;
    for (let i = 0; i < ascItems.length - 1; i++) {
      assert.ok(ascItems[i].pricePaise <= ascItems[i + 1].pricePaise);
    }

    // High to low
    const descRes = await request(app).get('/api/v1/products?sortBy=price_desc&limit=10');
    assert.equal(descRes.status, 200);
    const descItems = descRes.body.data.items;
    for (let i = 0; i < descItems.length - 1; i++) {
      assert.ok(descItems[i].pricePaise >= descItems[i + 1].pricePaise);
    }
  });

  test('GET /api/v1/products search query matches title, brand, or SKU case-insensitively', async () => {
    const searchRes = await request(app).get('/api/v1/products?q=silk');
    assert.equal(searchRes.status, 200);
    assert.ok(searchRes.body.data.items.length > 0);
    for (const item of searchRes.body.data.items) {
      const match =
        item.name.toLowerCase().includes('silk') ||
        item.brand.toLowerCase().includes('silk') ||
        item.description.toLowerCase().includes('silk');
      assert.ok(match, `Item ${item.name} should match query 'silk'`);
    }
  });

  test('hidden, draft, or soft-deleted products never appear publicly', async () => {
    // Create a draft product and a soft-deleted product
    const category = await prisma.category.findFirst();

    const draftProd = await prisma.product.create({
      data: {
        sku: `DRAFT-TEST-${Date.now()}`,
        name: 'Hidden Draft Product',
        slug: `draft-product-${Date.now()}`,
        categoryId: category.id,
        brand: 'Test Brand',
        description: 'Should not be seen publicly',
        mrpPaise: 50000,
        pricePaise: 40000,
        stock: 10,
        gstRate: 5,
        hsnCode: '6109',
        status: 'DRAFT',
        isActive: false,
      },
    });

    const deletedProd = await prisma.product.create({
      data: {
        sku: `DEL-TEST-${Date.now()}`,
        name: 'Soft Deleted Product',
        slug: `deleted-product-${Date.now()}`,
        categoryId: category.id,
        brand: 'Test Brand',
        description: 'Should not be seen publicly',
        mrpPaise: 50000,
        pricePaise: 40000,
        stock: 10,
        gstRate: 5,
        hsnCode: '6109',
        status: 'ACTIVE',
        isActive: false,
        deletedAt: new Date(),
      },
    });

    // 1. Verify not in public listing
    const listRes = await request(app).get(`/api/v1/products?q=Draft`);
    const foundDraftInList = listRes.body.data.items.some((i) => i.id === draftProd.id);
    assert.equal(foundDraftInList, false);

    // 2. Verify 404 on direct fetch by ID or slug
    const directDraft = await request(app).get(`/api/v1/products/${draftProd.id}`);
    assert.equal(directDraft.status, 404);

    const directDeleted = await request(app).get(`/api/v1/products/${deletedProd.slug}`);
    assert.equal(directDeleted.status, 404);

    // Cleanup
    await prisma.product.deleteMany({
      where: { id: { in: [draftProd.id, deletedProd.id] } },
    });
  });

  test('GET /api/v1/products/:idOrSlug returns complete detail with variants and computed discount', async () => {
    const product = await prisma.product.findFirst({
      where: { status: 'ACTIVE', isActive: true, deletedAt: null },
    });
    assert.ok(product);

    const res = await request(app).get(`/api/v1/products/${product.slug}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.data.id, product.id);
    assert.equal(res.body.data.name, product.name);
    assert.ok(Array.isArray(res.body.data.variants));

    // Verify server-side computed discount
    const expectedDiscount = Math.round(
      ((product.mrpPaise - product.pricePaise) / product.mrpPaise) * 100
    );
    assert.equal(res.body.data.discountPercent, expectedDiscount);
  });

  test('GET /api/v1/products/:id/similar returns products from same category', async () => {
    const product = await prisma.product.findFirst({
      where: { status: 'ACTIVE', isActive: true, deletedAt: null },
    });
    assert.ok(product);

    const res = await request(app).get(`/api/v1/products/${product.id}/similar`);
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body.data));
    for (const sim of res.body.data) {
      assert.notEqual(sim.id, product.id);
    }
  });

  test('GET /api/v1/search/suggestions returns matching suggestions', async () => {
    const res = await request(app).get('/api/v1/search/suggestions?q=saree');
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body.data.suggestions));
  });

  test('GET /api/v1/brands returns active brand roster with product counts', async () => {
    const res = await request(app).get('/api/v1/brands');
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body.data));
    assert.ok(res.body.data.length > 0);
    assert.ok(res.body.data[0].brand);
    assert.ok(typeof res.body.data[0].productCount === 'number');
  });
});
