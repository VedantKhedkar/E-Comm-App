import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app } from '../../api/src/app.js';
import {
  mapApiHomeToMobile,
  mapApiCategoryToMobile,
  mapApiProductToMobile,
} from '../src/lib/api/mappers.js';

describe('Mobile Contract Tests: Live API to Mobile UI Mappers', () => {
  it('GET /api/v1/home maps cleanly to mobile sections with serverTime countdown skew correction', async () => {
    const res = await request(app).get('/api/v1/home');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);

    const mapped = mapApiHomeToMobile(res.body.data);
    assert.ok(mapped.serverTime, 'serverTime must be present');
    assert.ok(Array.isArray(mapped.sections), 'sections must be an array');
    assert.ok(mapped.sections.length > 0, 'must have at least one visible section');

    // Verify each section conforms to mobile expectations
    mapped.sections.forEach((sec) => {
      assert.ok(typeof sec.id === 'string', 'section id must be a string');
      assert.ok(typeof sec.type === 'string', 'section type must be a string');
      assert.ok(typeof sec.title === 'string', 'section title must be a string');
      assert.ok(Array.isArray(sec.products), 'section products must be an array');

      if (sec.type === 'FLASH_SALE') {
        assert.ok(typeof sec.remainingSeconds === 'number', 'remainingSeconds must be a number');
        assert.ok(sec.remainingSeconds >= 0, 'remainingSeconds must be non-negative');
      }

      sec.products.forEach((prod) => {
        assert.ok(typeof prod.price === 'number', 'product price must be a number');
        assert.ok(!isNaN(prod.price), 'product price must not be NaN');
        assert.ok(prod.price >= 0, 'product price must be positive');
        assert.ok(typeof prod.mrp === 'number', 'product mrp must be a number');
        assert.ok(!isNaN(prod.mrp), 'product mrp must not be NaN');
        assert.ok(prod.mrp >= 0, 'product mrp must be positive');
        assert.ok(typeof prod.discountPercent === 'number', 'discountPercent must be a number');
      });
    });
  });

  it('GET /api/v1/categories maps cleanly to mobile department hierarchy', async () => {
    const res = await request(app).get('/api/v1/categories');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);

    const categories = res.body.data.categories || res.body.data.items || res.body.data;
    assert.ok(Array.isArray(categories));
    assert.ok(categories.length > 0);

    categories.forEach((cat) => {
      const mapped = mapApiCategoryToMobile(cat);
      assert.ok(typeof mapped.id === 'string', 'category id must be string');
      assert.ok(typeof mapped.name === 'string', 'category name must be string');
      assert.ok(typeof mapped.slug === 'string', 'category slug must be string');
      assert.ok(typeof mapped.imageUrl === 'string', 'category imageUrl must be string');
      assert.ok(Array.isArray(mapped.subcategories), 'subcategories must be array');
    });
  });

  it('GET /api/v1/products maps properly with all filter and sort variants', async () => {
    const sortOptions = ['price_asc', 'price_desc', 'rating', 'newest', 'popularity'];

    for (const sort of sortOptions) {
      const res = await request(app).get(`/api/v1/products?limit=5&sort=${sort}`);
      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);

      const items = res.body.data.items || res.body.data.products || [];
      assert.ok(Array.isArray(items));

      items.forEach((item) => {
        const mapped = mapApiProductToMobile(item);
        assert.ok(typeof mapped.id === 'string', 'id must be string');
        assert.ok(typeof mapped.title === 'string', 'title must be string');
        assert.ok(typeof mapped.brand === 'string', 'brand must be string');
        assert.ok(typeof mapped.price === 'number', 'price must be number');
        assert.ok(!isNaN(mapped.price), 'price must not be NaN');
        assert.ok(mapped.price > 0, 'price must be greater than 0');
        assert.ok(typeof mapped.mrp === 'number', 'mrp must be number');
        assert.ok(!isNaN(mapped.mrp), 'mrp must not be NaN');
        assert.ok(mapped.mrp >= mapped.price, 'mrp must be >= price');
        assert.ok(['IN_STOCK', 'LOW_STOCK', 'OUT_OF_STOCK'].includes(mapped.stockStatus));
        assert.ok(typeof mapped.discountPercent === 'number');
        assert.ok(mapped.discountPercent >= 0 && mapped.discountPercent <= 100);

        // Verify discount percentage matches paise calculation
        if (item.mrpPaise && item.pricePaise && item.mrpPaise > item.pricePaise) {
          const expectedDiscount = Math.round(((item.mrpPaise - item.pricePaise) / item.mrpPaise) * 100);
          assert.equal(mapped.discountPercent, expectedDiscount);
        }
      });
    }
  });

  it('GET /api/v1/products/:id maps single product with variant matrix and specifications', async () => {
    // Fetch first product to get a valid ID
    const listRes = await request(app).get('/api/v1/products?limit=1');
    const firstProduct = (listRes.body.data.items || listRes.body.data.products)[0];
    assert.ok(firstProduct, 'Product list must contain at least one item');

    const res = await request(app).get(`/api/v1/products/${firstProduct.id}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);

    const mapped = mapApiProductToMobile(res.body.data.product || res.body.data);
    assert.equal(mapped.id, firstProduct.id);
    assert.ok(typeof mapped.description === 'string');
    assert.ok(Array.isArray(mapped.images));
    assert.ok(Array.isArray(mapped.variants));
    assert.ok(Array.isArray(mapped.specifications));

    // Assert specifications structure
    mapped.specifications.forEach((spec) => {
      assert.ok(typeof spec.key === 'string', 'specification key must be string');
      assert.ok(typeof spec.value === 'string' || typeof spec.value === 'number', 'specification value must be string/number');
    });

    // Assert variants structure if variants exist
    mapped.variants.forEach((v) => {
      assert.ok(typeof v.id === 'string', 'variant id must be string');
      assert.ok(typeof v.price === 'number', 'variant price must be number');
      assert.ok(!isNaN(v.price), 'variant price must not be NaN');
      assert.ok(typeof v.mrp === 'number', 'variant mrp must be number');
      assert.ok(!isNaN(v.mrp), 'variant mrp must not be NaN');
      assert.ok(['IN_STOCK', 'LOW_STOCK', 'OUT_OF_STOCK'].includes(v.stockStatus));
    });
  });

  it('GET /api/v1/search/suggestions returns autocomplete suggestions array', async () => {
    const res = await request(app).get('/api/v1/search/suggestions?q=pro');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(Array.isArray(res.body.data.suggestions));
  });
});
