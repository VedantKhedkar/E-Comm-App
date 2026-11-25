import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  paiseToRupees,
  rupeesToPaise,
  apiStatusToUi,
  uiStatusToApi,
  mapProductFromApi,
  mapProductToApi,
  mapCategoryFromApi,
  mapCategoryToApi,
  mapBannerFromApi,
  mapBannerToApi,
  mapHomepageSectionFromApi,
  mapHomepageSectionToApi,
} from '../src/lib/api/mappers.js';

describe('Admin Data Mappers Unit Tests', () => {
  describe('Currency Conversion (Paise <-> Rupees)', () => {
    it('converts integer paise to decimal rupees correctly', () => {
      assert.equal(paiseToRupees(10000), 100);
      assert.equal(paiseToRupees(1999900), 19999);
      assert.equal(paiseToRupees(0), 0);
      assert.equal(paiseToRupees(null), 0);
      assert.equal(paiseToRupees(undefined), 0);
      assert.equal(paiseToRupees('invalid'), 0);
    });

    it('converts decimal rupees to integer paise correctly', () => {
      assert.equal(rupeesToPaise(100), 10000);
      assert.equal(rupeesToPaise(199.99), 19999);
      assert.equal(rupeesToPaise(0), 0);
      assert.equal(rupeesToPaise(null), 0);
      assert.equal(rupeesToPaise(undefined), 0);
      assert.equal(rupeesToPaise('invalid'), 0);
    });

    it('handles rounding safely without floating point inaccuracies', () => {
      assert.equal(rupeesToPaise(599.99), 59999);
      assert.equal(paiseToRupees(59999), 600);
    });
  });

  describe('Status String Mapping', () => {
    it('maps API status enum to UI status strings based on stock', () => {
      assert.equal(apiStatusToUi('ACTIVE', 20), 'Active');
      assert.equal(apiStatusToUi('ACTIVE', 4), 'Low Stock');
      assert.equal(apiStatusToUi('ACTIVE', 0), 'Out of Stock');
      assert.equal(apiStatusToUi('DRAFT', 20), 'Draft');
      assert.equal(apiStatusToUi('ARCHIVED', 20), 'Archived');
    });

    it('maps UI status strings to API status enum', () => {
      assert.equal(uiStatusToApi('Active'), 'ACTIVE');
      assert.equal(uiStatusToApi('Draft'), 'DRAFT');
      assert.equal(uiStatusToApi('Archived'), 'ARCHIVED');
      assert.equal(uiStatusToApi('Low Stock'), 'ACTIVE');
      assert.equal(uiStatusToApi('Out of Stock'), 'ACTIVE');
    });
  });

  describe('Product Mappers', () => {
    const mockApiProduct = {
      id: 'prod-uuid-1',
      sku: 'SKU-TEST-01',
      name: 'Wireless Bluetooth Earbuds',
      slug: 'wireless-bluetooth-earbuds',
      brand: 'BharatMart',
      description: 'High fidelity audio earbuds with active noise cancellation.',
      categoryId: 'cat-uuid-1',
      category: { id: 'cat-uuid-1', name: 'Electronics', slug: 'electronics' },
      mrpPaise: 299900,
      pricePaise: 149900,
      stock: 50,
      gstRate: 18,
      hsnCode: '851830',
      status: 'ACTIVE',
      isActive: true,
      rating: 4.8,
      reviewCount: 156,
      images: [
        { id: 'img-1', url: 'https://cdn.example.com/earbuds-main.jpg', isPrimary: true, displayOrder: 0 },
        { id: 'img-2', url: 'https://cdn.example.com/earbuds-case.jpg', isPrimary: false, displayOrder: 1 },
      ],
      variants: [
        {
          id: 'var-1',
          sku: 'SKU-TEST-01-BLK',
          name: 'Midnight Black',
          mrpPaise: 299900,
          pricePaise: 149900,
          stock: 30,
          options: { color: 'Black' },
        },
      ],
      specifications: [{ key: 'Battery', value: '30h' }],
      metaTitle: 'Buy Wireless Bluetooth Earbuds',
      metaDescription: 'Best prices in India',
      isFeatured: true,
      isBestSeller: true,
    };

    it('maps product from API to UI representation correctly', () => {
      const uiProduct = mapProductFromApi(mockApiProduct);
      assert.equal(uiProduct.id, 'prod-uuid-1');
      assert.equal(uiProduct.sku, 'SKU-TEST-01');
      assert.equal(uiProduct.title, 'Wireless Bluetooth Earbuds');
      assert.equal(uiProduct.mrp, 2999);
      assert.equal(uiProduct.price, 1499);
      assert.equal(uiProduct.stock, 50);
      assert.equal(uiProduct.status, 'Active');
      assert.equal(uiProduct.imageUrl, 'https://cdn.example.com/earbuds-main.jpg');
      assert.equal(uiProduct.variants.length, 1);
      assert.equal(uiProduct.variants[0].price, 1499);
      assert.equal(uiProduct.variants[0].mrp, 2999);
      assert.equal(uiProduct.gstRate, 18);
    });

    it('maps product from UI back to API representation with integer paise', () => {
      const uiInput = {
        title: 'New Silk Saree',
        sku: 'SAREE-SILK-01',
        brand: 'Kanchipuram Heritage',
        description: 'Authentic pure silk saree.',
        categoryId: 'cat-uuid-ethnic',
        mrp: 9999,
        price: 7499,
        stock: 12,
        taxRate: 5,
        hsnCode: '5007',
        status: 'Active',
        images: ['https://cdn.example.com/saree.jpg'],
        variants: [
          { name: 'Red', sku: 'SAREE-SILK-01-RED', mrp: 9999, price: 7499, stock: 12 },
        ],
      };

      const apiPayload = mapProductToApi(uiInput);
      assert.equal(apiPayload.name, 'New Silk Saree');
      assert.equal(apiPayload.sku, 'SAREE-SILK-01');
      assert.equal(apiPayload.mrpPaise, 999900);
      assert.equal(apiPayload.pricePaise, 749900);
      assert.equal(apiPayload.gstRate, 5);
      assert.equal(apiPayload.hsnCode, '5007');
      assert.equal(apiPayload.status, 'ACTIVE');
      assert.equal(apiPayload.variants[0].mrpPaise, 999900);
      assert.equal(apiPayload.variants[0].pricePaise, 749900);
    });
  });

  describe('Category Mappers', () => {
    it('maps category from API and to API preserving hierarchy attributes', () => {
      const apiCat = {
        id: 'cat-uuid-mobile',
        name: 'Mobiles & Tablets',
        slug: 'mobiles-tablets',
        description: 'Latest 5G smartphones and accessories',
        displayOrder: 2,
        isActive: true,
        imageUrl: 'https://cdn.example.com/cat-mobiles.jpg',
      };

      const uiCat = mapCategoryFromApi(apiCat);
      assert.equal(uiCat.id, 'cat-uuid-mobile');
      assert.equal(uiCat.name, 'Mobiles & Tablets');
      assert.equal(uiCat.status, 'Active');

      const payload = mapCategoryToApi(uiCat);
      assert.equal(payload.name, 'Mobiles & Tablets');
      assert.equal(payload.slug, 'mobiles-tablets');
      assert.equal(payload.isActive, true);
    });
  });

  describe('Banner & Section Mappers', () => {
    it('maps banner from API to UI and back', () => {
      const apiBanner = {
        id: 'bnr-1',
        title: 'Diwali Dhamaka',
        subtitle: 'Mega Electronics Sale',
        imageUrl: 'https://cdn.example.com/banner-desktop.jpg',
        mobileImageUrl: 'https://cdn.example.com/banner-mobile.jpg',
        position: 'HOME_HERO',
        status: 'ACTIVE',
        targetType: 'URL',
        targetUrl: '/products',
        priority: 1,
      };

      const uiBanner = mapBannerFromApi(apiBanner);
      assert.equal(uiBanner.id, 'bnr-1');
      assert.equal(uiBanner.status, 'Active');
      assert.equal(uiBanner.type, 'Hero Carousel');

      const payload = mapBannerToApi(uiBanner);
      assert.equal(payload.title, 'Diwali Dhamaka');
      assert.equal(payload.position, 'HOME_HERO');
      assert.equal(payload.status, 'ACTIVE');
    });

    it('maps homepage section from API to UI and back', () => {
      const apiSection = {
        id: 'sec-1',
        title: 'Trending Electronics',
        sectionType: 'PRODUCT_CAROUSEL',
        displayOrder: 3,
        isVisible: true,
        metadata: { description: 'Top verified TWS earbuds' },
      };

      const uiSection = mapHomepageSectionFromApi(apiSection);
      assert.equal(uiSection.id, 'sec-1');
      assert.equal(uiSection.name, 'Trending Electronics');
      assert.equal(uiSection.active, true);

      const payload = mapHomepageSectionToApi(uiSection);
      assert.equal(payload.title, 'Trending Electronics');
      assert.equal(payload.sectionType, 'PRODUCT_CAROUSEL');
      assert.equal(payload.isVisible, true);
    });
  });
});
