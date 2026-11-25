import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  paiseToRupees,
  rupeesToPaise,
  calculateDiscountPercent,
  getStockStatus,
  mapApiVariantToMobile,
  mapApiProductToMobile,
  mapApiCategoryToMobile,
  mapApiHomeToMobile,
} from '../src/lib/api/mappers.js';

describe('Mobile API Mappers Unit Tests', () => {
  describe('paiseToRupees()', () => {
    it('converts exact integer paise to rupees correctly', () => {
      assert.equal(paiseToRupees(100000), 1000);
      assert.equal(paiseToRupees(1999900), 19999);
      assert.equal(paiseToRupees(49900), 499);
    });

    it('converts partial paise to decimal rupees without rounding errors', () => {
      assert.equal(paiseToRupees(1999950), 19999.5);
      assert.equal(paiseToRupees(25), 0.25);
    });

    it('safely handles zero, null, undefined, NaN, and negative inputs', () => {
      assert.equal(paiseToRupees(0), 0);
      assert.equal(paiseToRupees(null), 0);
      assert.equal(paiseToRupees(undefined), 0);
      assert.equal(paiseToRupees(NaN), 0);
      assert.equal(paiseToRupees(-500), 0);
      assert.equal(isNaN(paiseToRupees('invalid')), false);
    });
  });

  describe('rupeesToPaise()', () => {
    it('converts rupees to integer paise', () => {
      assert.equal(rupeesToPaise(1000), 100000);
      assert.equal(rupeesToPaise(19999), 1999900);
      assert.equal(rupeesToPaise(199.99), 19999);
    });

    it('safely handles invalid rupee values', () => {
      assert.equal(rupeesToPaise(null), 0);
      assert.equal(rupeesToPaise(-10), 0);
    });
  });

  describe('calculateDiscountPercent()', () => {
    it('accurately calculates discount percentage based on paise', () => {
      // MRP = 200000 (₹2,000), Price = 150000 (₹1,500) -> 25% discount
      assert.equal(calculateDiscountPercent(200000, 150000), 25);
      // MRP = 100000, Price = 66000 -> 34% discount
      assert.equal(calculateDiscountPercent(100000, 66000), 34);
    });

    it('returns 0 when price >= mrp or invalid input', () => {
      assert.equal(calculateDiscountPercent(100000, 100000), 0);
      assert.equal(calculateDiscountPercent(100000, 120000), 0);
      assert.equal(calculateDiscountPercent(0, 1000), 0);
      assert.equal(calculateDiscountPercent(null, null), 0);
    });
  });

  describe('getStockStatus()', () => {
    it('categorizes inventory numbers into correct status enums', () => {
      assert.equal(getStockStatus(0), 'OUT_OF_STOCK');
      assert.equal(getStockStatus(-2), 'OUT_OF_STOCK');
      assert.equal(getStockStatus(3), 'LOW_STOCK');
      assert.equal(getStockStatus(10), 'LOW_STOCK');
      assert.equal(getStockStatus(11), 'IN_STOCK');
      assert.equal(getStockStatus(150), 'IN_STOCK');
    });
  });

  describe('mapApiProductToMobile()', () => {
    it('maps backend product schema with variants and specifications', () => {
      const apiProduct = {
        id: 'prod_test_01',
        title: 'Realme 12 Pro 5G',
        brand: 'Realme',
        description: 'Submarine blue telephoto smartphone',
        pricePaise: 2599900,
        mrpPaise: 2999900,
        stock: 18,
        ratingAvg: 4.6,
        reviewCount: 312,
        imageUrl: 'http://localhost:4000/uploads/products/realme-main.jpg',
        thumbnailUrl: 'http://localhost:4000/uploads/products/realme-thumb.jpg',
        mediumUrl: 'http://localhost:4000/uploads/products/realme-med.jpg',
        images: [
          'http://localhost:4000/uploads/products/realme-main.jpg',
          'http://localhost:4000/uploads/products/realme-side.jpg',
        ],
        category: { id: 'cat_mobile', name: 'Mobiles' },
        subcategory: 'Smartphones',
        specifications: [
          { key: 'Processor', value: 'Snapdragon 7s Gen 2' },
          { key: 'RAM', value: '12GB' },
        ],
        variants: [
          {
            id: 'var_01',
            sku: 'RME-12P-128',
            title: '8GB / 128GB',
            pricePaise: 2599900,
            mrpPaise: 2999900,
            stock: 10,
          },
          {
            id: 'var_02',
            sku: 'RME-12P-256',
            title: '12GB / 256GB',
            pricePaise: 2899900,
            mrpPaise: 3399900,
            stock: 8,
          },
        ],
        isBestSeller: true,
      };

      const mapped = mapApiProductToMobile(apiProduct);
      assert.equal(mapped.id, 'prod_test_01');
      assert.equal(mapped.title, 'Realme 12 Pro 5G');
      assert.equal(mapped.price, 25999);
      assert.equal(mapped.mrp, 29999);
      assert.equal(mapped.discountPercent, 13);
      assert.equal(mapped.inStock, true);
      assert.equal(mapped.stockStatus, 'IN_STOCK');
      assert.equal(mapped.category, 'Mobiles');
      assert.equal(mapped.variants.length, 2);
      assert.equal(mapped.variants[0].price, 25999);
      assert.equal(mapped.variants[1].price, 28999);
      assert.equal(mapped.specifications.length, 2);
      assert.equal(mapped.isBestSeller, true);
    });

    it('never produces NaN or negative prices', () => {
      const edgeCases = [
        {},
        { pricePaise: -100, mrpPaise: -200 },
        { pricePaise: 'invalid', mrpPaise: null },
      ];

      edgeCases.forEach((item) => {
        const mapped = mapApiProductToMobile(item);
        assert.ok(!isNaN(mapped.price), 'price must not be NaN');
        assert.ok(mapped.price >= 0, 'price must be non-negative');
        assert.ok(!isNaN(mapped.mrp), 'mrp must not be NaN');
        assert.ok(mapped.mrp >= 0, 'mrp must be non-negative');
      });
    });
  });

  describe('mapApiHomeToMobile()', () => {
    it('maps sections and computes flash sale clock skew using serverTime', () => {
      const serverTime = '2026-11-18T10:00:00.000Z';
      const endsAt = '2026-11-18T12:30:00.000Z'; // 2.5 hours later = 9000 seconds

      const homeData = {
        serverTime,
        sections: [
          {
            id: 'sec_hero',
            type: 'BANNER_CAROUSEL',
            title: 'Hero Banners',
            position: 1,
            isVisible: true,
            banners: [{ id: 'b1', title: 'Festive Offers' }],
          },
          {
            id: 'sec_flash',
            type: 'FLASH_SALE',
            title: 'Flash Deals',
            position: 2,
            isVisible: true,
            endsAt,
            products: [{ id: 'p1', title: 'Deal Item', pricePaise: 49900, mrpPaise: 99900 }],
          },
        ],
      };

      const mapped = mapApiHomeToMobile(homeData);
      assert.equal(mapped.sections.length, 2);
      assert.equal(mapped.sections[0].type, 'BANNER_CAROUSEL');
      assert.equal(mapped.sections[1].type, 'FLASH_SALE');
      assert.equal(mapped.sections[1].remainingSeconds, 9000);
      assert.equal(mapped.sections[1].products[0].price, 499);
    });
  });
});
