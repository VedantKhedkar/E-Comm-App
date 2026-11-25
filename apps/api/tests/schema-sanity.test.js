import { describe, it, after } from 'node:test';
import assert from 'node:assert/strict';
import { prisma } from '../src/db/prisma.js';

describe('Database Schema & Seed Sanity Checks', () => {
  after(async () => {
    await prisma.$disconnect();
  });

  it('contains statutory GST tax slabs post-Sept 2025 reform', async () => {
    const slabs = await prisma.taxSlab.findMany();
    assert.ok(slabs.length >= 6, `Expected at least 6 tax slabs, found ${slabs.length}`);

    const rates = slabs.map((s) => Number(s.slabRate));
    assert.ok(rates.includes(0), 'Missing 0% slab');
    assert.ok(rates.includes(0.25), 'Missing 0.25% slab');
    assert.ok(rates.includes(3), 'Missing 3% slab');
    assert.ok(rates.includes(5), 'Missing 5% slab');
    assert.ok(rates.includes(18), 'Missing 18% slab');
    assert.ok(rates.includes(40), 'Missing 40% slab');
  });

  it('contains pan-India delivery zones with accurate fees in paise', async () => {
    const zones = await prisma.deliveryZone.findMany();
    assert.ok(zones.length >= 4, `Expected at least 4 delivery zones, found ${zones.length}`);

    const metro = zones.find((z) => z.code === 'METRO');
    assert.ok(metro, 'Missing METRO zone');
    assert.strictEqual(metro.standardFeePaise, 4000);
    assert.strictEqual(metro.freeDeliveryThresholdPaise, 49900);
  });

  it('contains RBAC permissions matrix and system roles', async () => {
    const rolesCount = await prisma.role.count();
    const permissionsCount = await prisma.permission.count();

    assert.ok(rolesCount >= 7, `Expected at least 7 roles, found ${rolesCount}`);
    assert.ok(permissionsCount >= 75, `Expected 75 permissions (15 modules x 5 actions), found ${permissionsCount}`);
  });

  it('contains all 42 catalog products with images and integer prices', async () => {
    const productsCount = await prisma.product.count();
    assert.ok(productsCount >= 42, `Expected at least 42 products, found ${productsCount}`);

    const sample = await prisma.product.findFirst({
      where: { sku: 'BHR-SKU-992-BLU' },
      include: { images: true, variants: true },
    });

    assert.ok(sample, 'Missing sample Banarasi saree product');
    assert.strictEqual(Number.isInteger(sample.pricePaise), true);
    assert.strictEqual(Number.isInteger(sample.mrpPaise), true);
    assert.ok(sample.pricePaise > 0);
    assert.ok(sample.images.length >= 1, 'Product must have at least one image');
  });

  it('contains promotional banners and valid coupons', async () => {
    const bannersCount = await prisma.banner.count();
    const couponsCount = await prisma.coupon.count();

    assert.ok(bannersCount >= 6, `Expected at least 6 banners, found ${bannersCount}`);
    assert.ok(couponsCount >= 8, `Expected at least 8 coupons, found ${couponsCount}`);

    const bharat10 = await prisma.coupon.findUnique({ where: { code: 'BHARAT10' } });
    assert.ok(bharat10, 'Missing BHARAT10 coupon');
    assert.strictEqual(bharat10.discountType, 'PERCENTAGE');
    assert.strictEqual(bharat10.discountValue, 10);
  });

  it('contains staff directory and delivery fleet partners', async () => {
    const staffCount = await prisma.staffProfile.count();
    const partnerCount = await prisma.deliveryPartner.count();

    assert.ok(staffCount >= 6, `Expected at least 6 staff profiles, found ${staffCount}`);
    assert.ok(partnerCount >= 6, `Expected at least 6 delivery partners, found ${partnerCount}`);
  });

  it('enforces unique constraints on duplicate SKU insert', async () => {
    const sample = await prisma.product.findFirst();
    assert.ok(sample);

    await assert.rejects(
      async () => {
        await prisma.product.create({
          data: {
            sku: sample.sku, // duplicate SKU
            name: 'Duplicate Test Product',
            slug: 'duplicate-test-slug-' + Date.now(),
            categoryId: sample.categoryId,
            brand: 'Test Brand',
            description: 'Testing duplicate constraint',
            mrpPaise: 10000,
            pricePaise: 8000,
            gstRate: 5,
            hsnCode: '6109',
          },
        });
      },
      (err) => {
        // Prisma P2002 is Unique constraint failed
        return err.code === 'P2002';
      }
    );
  });

  it('verifies mathematical invariant across all orders (totalPaise = subtotalPaise - discountPaise + shippingFeePaise)', async () => {
    const orders = await prisma.order.findMany({
      include: { items: true },
    });

    assert.ok(orders.length >= 30, `Expected at least 30 orders, found ${orders.length}`);

    for (const ord of orders) {
      assert.strictEqual(Number.isInteger(ord.totalPaise), true, `Order ${ord.orderNumber} totalPaise must be integer`);
      assert.strictEqual(Number.isInteger(ord.subtotalPaise), true, `Order ${ord.orderNumber} subtotalPaise must be integer`);
      assert.strictEqual(Number.isInteger(ord.shippingFeePaise), true, `Order ${ord.orderNumber} shippingFeePaise must be integer`);

      const expectedTotal = ord.subtotalPaise - ord.discountPaise + ord.shippingFeePaise;
      assert.strictEqual(
        ord.totalPaise,
        expectedTotal,
        `Order ${ord.orderNumber} totalPaise (${ord.totalPaise}) does not match formula (${expectedTotal})`
      );

      // Verify item sum
      const itemsSum = ord.items.reduce((acc, it) => acc + it.totalPaise, 0);
      assert.strictEqual(
        itemsSum,
        ord.subtotalPaise,
        `Order ${ord.orderNumber} item totals (${itemsSum}) do not match subtotalPaise (${ord.subtotalPaise})`
      );
    }
  });
});
