import test, { describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculatePricing,
  evaluateCouponEligibility,
  DEFAULT_FREE_DELIVERY_THRESHOLD_PAISE,
  DEFAULT_STANDARD_DELIVERY_FEE_PAISE,
} from '../src/modules/pricing/pricing.service.js';

describe('Pricing Engine & GST Unit Tests', () => {
  const sampleLines = [
    {
      variantId: 'v1',
      productId: 'p1',
      categoryId: 'cat-ethnic',
      quantity: 2,
      pricePaise: 120000, // ₹1,200
      mrpPaise: 150000,   // ₹1,500
      gstRate: 5.0,
    },
    {
      variantId: 'v2',
      productId: 'p2',
      categoryId: 'cat-elec',
      quantity: 1,
      pricePaise: 40000,  // ₹400
      mrpPaise: 50000,    // ₹500
      gstRate: 18.0,
    },
  ];

  test('calculates accurate line totals and GST without discount', () => {
    const result = calculatePricing({ lines: sampleLines });

    // Subtotal: 2 * 120000 + 40000 = 280000 paise (₹2,800)
    assert.equal(result.summary.subtotalPaise, 280000);
    assert.equal(result.summary.totalMrpPaise, 350000);
    assert.equal(result.summary.totalProductDiscountPaise, 70000);

    // Free delivery applied because subtotal 280000 >= 49900
    assert.equal(result.summary.deliveryFeePaise, 0);
    assert.equal(result.summary.grandTotalPaise, 280000);

    // Mathematical invariant check on GST
    assert.equal(
      result.summary.totalTaxablePaise + result.summary.totalGstPaise,
      result.summary.subtotalPaise
    );
  });

  test('applies standard delivery fee when subtotal is below threshold', () => {
    const smallCart = [
      {
        variantId: 'v3',
        productId: 'p3',
        categoryId: 'cat-small',
        quantity: 1,
        pricePaise: 29900, // ₹299 (below ₹499)
        mrpPaise: 39900,
        gstRate: 18.0,
      },
    ];

    const result = calculatePricing({ lines: smallCart });
    assert.equal(result.summary.subtotalPaise, 29900);
    assert.equal(result.summary.deliveryFeePaise, DEFAULT_STANDARD_DELIVERY_FEE_PAISE); // ₹49
    assert.equal(result.summary.amountNeededForFreeDeliveryPaise, 20000); // ₹200 more
    assert.equal(result.summary.grandTotalPaise, 29900 + 4900);
  });

  test('handles delivery zone specific fees and thresholds', () => {
    const smallCart = [
      {
        variantId: 'v3',
        productId: 'p3',
        quantity: 1,
        pricePaise: 50000,
        mrpPaise: 60000,
        gstRate: 5.0,
      },
    ];

    const remoteZone = {
      standardFeePaise: 8000, // ₹80
      freeDeliveryThresholdPaise: 79900, // ₹799
    };

    const result = calculatePricing({ lines: smallCart, deliveryZone: remoteZone });
    assert.equal(result.summary.deliveryFeePaise, 8000);
    assert.equal(result.summary.amountNeededForFreeDeliveryPaise, 29900);
    assert.equal(result.summary.grandTotalPaise, 50000 + 8000);
  });

  test('PERCENTAGE coupon with max discount cap', () => {
    const coupon = {
      code: 'BHARAT10',
      isActive: true,
      discountType: 'PERCENTAGE',
      discountValue: 10, // 10%
      minOrderPaise: 99900, // ₹999
      maxDiscountPaise: 20000, // max ₹200
      validFrom: new Date(Date.now() - 86400000),
      validTo: new Date(Date.now() + 86400000),
    };

    // Subtotal: ₹2,800 (280000 paise). 10% is 28000 paise. Capped at 20000 paise.
    const result = calculatePricing({ lines: sampleLines, coupon });
    assert.equal(result.summary.couponDiscountPaise, 20000);
    assert.equal(result.summary.grandTotalPaise, 280000 - 20000);
    assert.equal(result.coupon.applied, true);
  });

  test('FLAT coupon applied correctly', () => {
    const coupon = {
      code: 'FLAT500',
      isActive: true,
      discountType: 'FLAT',
      discountValue: 50000, // ₹500
      minOrderPaise: 100000,
      validFrom: new Date(Date.now() - 86400000),
      validTo: new Date(Date.now() + 86400000),
    };

    const result = calculatePricing({ lines: sampleLines, coupon });
    assert.equal(result.summary.couponDiscountPaise, 50000);
    assert.equal(result.summary.grandTotalPaise, 280000 - 50000);
  });

  test('FREE_DELIVERY coupon waives delivery fee', () => {
    const smallCart = [
      {
        variantId: 'v3',
        productId: 'p3',
        quantity: 1,
        pricePaise: 30000, // ₹300 (below threshold)
        mrpPaise: 40000,
        gstRate: 5.0,
      },
    ];

    const coupon = {
      code: 'FREEDEL',
      isActive: true,
      discountType: 'FREE_DELIVERY',
      discountValue: 0,
      minOrderPaise: 25000,
      validFrom: new Date(Date.now() - 86400000),
      validTo: new Date(Date.now() + 86400000),
    };

    const result = calculatePricing({ lines: smallCart, coupon });
    assert.equal(result.summary.deliveryFeePaise, 0); // waived
    assert.equal(result.summary.grandTotalPaise, 30000);
    assert.equal(result.coupon.applied, true);
  });

  test('rejects coupon when minimum order value is not met', () => {
    const smallCart = [
      {
        variantId: 'v1',
        productId: 'p1',
        quantity: 1,
        pricePaise: 50000, // ₹500
        mrpPaise: 50000,
        gstRate: 5.0,
      },
    ];

    const coupon = {
      code: 'MINORDER',
      isActive: true,
      discountType: 'FLAT',
      discountValue: 10000,
      minOrderPaise: 100000, // ₹1,000 required
      validFrom: new Date(Date.now() - 86400000),
      validTo: new Date(Date.now() + 86400000),
    };

    const result = calculatePricing({ lines: smallCart, coupon });
    assert.equal(result.summary.couponDiscountPaise, 0);
    assert.equal(result.coupon.applied, false);
    assert.equal(result.coupon.reason, 'MIN_ORDER_NOT_MET');
    assert.equal(result.coupon.amountNeededPaise, 50000); // Need ₹500 more
  });

  test('rejects first-order-only coupon for returning customer', () => {
    const coupon = {
      code: 'NEWBIE',
      isActive: true,
      firstOrderOnly: true,
      discountType: 'FLAT',
      discountValue: 15000,
      validFrom: new Date(Date.now() - 86400000),
      validTo: new Date(Date.now() + 86400000),
    };

    const returningUser = { id: 'u1', orderCount: 2 };
    const result = calculatePricing({ lines: sampleLines, coupon, user: returningUser });
    assert.equal(result.coupon.applied, false);
    assert.equal(result.coupon.reason, 'FIRST_ORDER_ONLY');
  });

  test('rejects coupon when per-user usage limit is reached', () => {
    const coupon = {
      code: 'ONCEONLY',
      isActive: true,
      perUserLimit: 1,
      discountType: 'FLAT',
      discountValue: 15000,
      validFrom: new Date(Date.now() - 86400000),
      validTo: new Date(Date.now() + 86400000),
    };

    const result = calculatePricing({
      lines: sampleLines,
      coupon,
      userCouponUsageCount: 1,
    });
    assert.equal(result.coupon.applied, false);
    assert.equal(result.coupon.reason, 'PER_USER_LIMIT_REACHED');
  });

  test('rejects expired coupon or coupon not yet valid', () => {
    const expiredCoupon = {
      code: 'OLD',
      isActive: true,
      discountType: 'FLAT',
      discountValue: 10000,
      validFrom: new Date('2024-01-01'),
      validTo: new Date('2024-02-01'),
    };

    const result = calculatePricing({ lines: sampleLines, coupon: expiredCoupon });
    assert.equal(result.coupon.applied, false);
    assert.equal(result.coupon.reason, 'EXPIRED');
  });

  test('applies category-restricted coupon only to eligible lines', () => {
    const coupon = {
      code: 'ETHNICONLY',
      isActive: true,
      discountType: 'PERCENTAGE',
      discountValue: 10, // 10%
      applicableCategories: [{ categoryId: 'cat-ethnic' }],
      validFrom: new Date(Date.now() - 86400000),
      validTo: new Date(Date.now() + 86400000),
    };

    // Lines has cat-ethnic (2 * 120000 = 240000) and cat-elec (40000). Total = 280000.
    // 10% should only apply to 240000 = 24000 discount (not 28000).
    const result = calculatePricing({ lines: sampleLines, coupon });
    assert.equal(result.summary.couponDiscountPaise, 24000);
  });

  test('clamps discount so it never exceeds subtotal and total never negative', () => {
    const coupon = {
      code: 'HUGE10000',
      isActive: true,
      discountType: 'FLAT',
      discountValue: 9999999, // ₹99,999 discount
      validFrom: new Date(Date.now() - 86400000),
      validTo: new Date(Date.now() + 86400000),
    };

    const result = calculatePricing({ lines: sampleLines, coupon });
    assert.equal(result.summary.couponDiscountPaise, result.summary.subtotalPaise);
    assert.equal(result.summary.grandTotalPaise, 0);
  });

  test('accurately calculates fractional GST rate 0.25% (diamonds and precious stones)', () => {
    const diamondLines = [
      {
        variantId: 'v-diamond-1',
        productId: 'p-diamond-1',
        quantity: 1,
        pricePaise: 5000000, // ₹50,000
        mrpPaise: 6000000,
        gstRate: 0.25,
      },
    ];

    const result = calculatePricing({ lines: diamondLines });
    // rateBasis = round(0.25 * 100) = 25
    // taxable = round(5000000 * 10000 / 10025) = 4987531 paise
    // gst = 5000000 - 4987531 = 12469 paise
    assert.equal(result.lines[0].taxablePaise, 4987531);
    assert.equal(result.lines[0].gstPaise, 12469);
    assert.equal(result.lines[0].taxablePaise + result.lines[0].gstPaise, 5000000);
    assert.equal(result.summary.totalTaxablePaise, 4987531);
    assert.equal(result.summary.totalGstPaise, 12469);
    assert.equal(result.summary.subtotalPaise, 5000000);
  });

  test('accurately calculates fractional GST rate 3.0% (gold and jewelry)', () => {
    const goldLines = [
      {
        variantId: 'v-gold-1',
        productId: 'p-gold-1',
        quantity: 1,
        pricePaise: 10300000, // ₹1,03,000
        mrpPaise: 12000000,
        gstRate: 3.0,
      },
    ];

    const result = calculatePricing({ lines: goldLines });
    // rateBasis = round(3.0 * 100) = 300
    // taxable = round(10300000 * 10000 / 10300) = 10000000 paise
    // gst = 10300000 - 10000000 = 300000 paise
    assert.equal(result.lines[0].taxablePaise, 10000000);
    assert.equal(result.lines[0].gstPaise, 300000);
    assert.equal(result.lines[0].taxablePaise + result.lines[0].gstPaise, 10300000);
    assert.equal(result.summary.totalTaxablePaise, 10000000);
    assert.equal(result.summary.totalGstPaise, 300000);
    assert.equal(result.summary.subtotalPaise, 10300000);
  });

  test('randomized stress test: line sums always equal total across 100 random carts', () => {
    // Current database GST slabs only: 0%, 0.25%, 3%, 5%, 18%, 40% (obsolete 12% and 28% removed)
    const gstSlabs = [0, 0.25, 3.0, 5.0, 18.0, 40.0];

    for (let i = 0; i < 100; i++) {
      const randomLineCount = Math.floor(Math.random() * 8) + 1;
      const testLines = [];

      for (let j = 0; j < randomLineCount; j++) {
        const qty = Math.floor(Math.random() * 10) + 1;
        const price = Math.floor(Math.random() * 500000) + 100;
        const mrp = price + Math.floor(Math.random() * 50000);
        const slab = gstSlabs[Math.floor(Math.random() * gstSlabs.length)];

        testLines.push({
          variantId: `var-${j}`,
          productId: `prod-${j}`,
          quantity: qty,
          pricePaise: price,
          mrpPaise: mrp,
          gstRate: slab,
        });
      }

      const res = calculatePricing({ lines: testLines });

      let calculatedTaxable = 0;
      let calculatedGst = 0;
      let calculatedSelling = 0;

      for (const line of res.lines) {
        // Individual line invariant: taxable + gst === selling
        assert.equal(
          line.taxablePaise + line.gstPaise,
          line.sellingTotalPaise,
          `Line ${line.variantId} taxable + gst != selling`
        );
        calculatedTaxable += line.taxablePaise;
        calculatedGst += line.gstPaise;
        calculatedSelling += line.sellingTotalPaise;
      }

      // Aggregate invariants
      assert.equal(calculatedSelling, res.summary.subtotalPaise);
      assert.equal(calculatedTaxable, res.summary.totalTaxablePaise);
      assert.equal(calculatedGst, res.summary.totalGstPaise);
      assert.equal(
        res.summary.totalTaxablePaise + res.summary.totalGstPaise,
        res.summary.subtotalPaise
      );
      assert.ok(res.summary.grandTotalPaise >= 0, 'Grand total cannot be negative');
    }
  });
});
