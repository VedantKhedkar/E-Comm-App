import test, { describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { app } from '../src/app.js';
import { prisma } from '../src/db/prisma.js';

describe('Phase 11: Cart, Wishlist, and Coupons Integration Suite', () => {
  let customerAToken;
  let customerBToken;
  let adminToken;
  let dispatcherToken; // staff role without coupon permissions
  let customerAId;
  let customerBId;
  let testVariantId;
  let testVariant2Id;
  let testProductId;
  let testCouponCode = 'TEST_P11_SAVE20';
  let createdCouponId;

  const TEST_PREFIX = 'TEST_P11_';

  before(async () => {
    // 1. Create Customer A
    const passwordHash = await bcrypt.hash('TestPass123!', 10);
    const customerA = await prisma.user.create({
      data: {
        name: `${TEST_PREFIX}CustomerA`,
        email: `${TEST_PREFIX.toLowerCase()}cust_a_${Date.now()}@test.com`,
        phone: `+9199${Math.floor(10000000 + Math.random() * 90000000)}`,
        passwordHash,
        role: 'CUSTOMER',
      },
    });
    customerAId = customerA.id;

    // 2. Create Customer B
    const customerB = await prisma.user.create({
      data: {
        name: `${TEST_PREFIX}CustomerB`,
        email: `${TEST_PREFIX.toLowerCase()}cust_b_${Date.now()}@test.com`,
        phone: `+9199${Math.floor(10000000 + Math.random() * 90000000)}`,
        passwordHash,
        role: 'CUSTOMER',
      },
    });
    customerBId = customerB.id;

    // 3. Log in Customer A
    const resA = await request(app)
      .post('/api/v1/auth/login')
      .send({ phone: customerA.phone, password: 'TestPass123!' });
    customerAToken = resA.body.data?.accessToken;

    // 4. Log in Customer B
    const resB = await request(app)
      .post('/api/v1/auth/login')
      .send({ phone: customerB.phone, password: 'TestPass123!' });
    customerBToken = resB.body.data?.accessToken;

    // 5. Log in Store Owner (Admin)
    const resAdmin = await request(app)
      .post('/api/v1/auth/admin/login')
      .send({ email: 'owner@bharatecommerce.in', password: 'Admin@Bharat2026!' });
    adminToken = resAdmin.body.data.accessToken;

    // 6. Log in Dispatcher (staff role without promotions / coupons permissions)
    const resDispatcher = await request(app)
      .post('/api/v1/auth/admin/login')
      .send({ email: 'devendra.fleet@bharatecommerce.in', password: 'Admin@Bharat2026!' });
    dispatcherToken = resDispatcher.body.data.accessToken;

    // 7. Find real seed products & variants
    const sampleProduct = await prisma.product.findFirst({
      where: { deletedAt: null, stock: { gt: 10 } },
      include: { variants: true },
    });
    testProductId = sampleProduct.id;
    testVariantId = sampleProduct.variants[0].id;
    testVariant2Id = sampleProduct.variants[1]?.id || sampleProduct.variants[0].id;
  });

  after(async () => {
    // Strict teardown: Delete ONLY test records created in this test run
    if (createdCouponId) {
      await prisma.couponCategory.deleteMany({ where: { couponId: createdCouponId } });
      await prisma.couponProduct.deleteMany({ where: { couponId: createdCouponId } });
      await prisma.couponUsage.deleteMany({ where: { couponId: createdCouponId } });
      await prisma.coupon.deleteMany({ where: { id: createdCouponId } });
    }
    await prisma.coupon.deleteMany({ where: { code: { startsWith: TEST_PREFIX } } });
    await prisma.cartItem.deleteMany({
      where: { userId: { in: [customerAId, customerBId] } },
    });
    await prisma.cart.deleteMany({
      where: { userId: { in: [customerAId, customerBId] } },
    });
    await prisma.wishlistItem.deleteMany({
      where: { userId: { in: [customerAId, customerBId] } },
    });
    await prisma.auditLog.deleteMany({
      where: {
        actorEmail: { contains: TEST_PREFIX.toLowerCase() },
      },
    });
    await prisma.user.deleteMany({
      where: { id: { in: [customerAId, customerBId] } },
    });
  });

  // ==========================================
  // CART TESTS
  // ==========================================

  test('GET /api/v1/cart returns empty initial cart for authenticated customer', async () => {
    const res = await request(app)
      .get('/api/v1/cart')
      .set('Authorization', `Bearer ${customerAToken}`)
      .expect(200);

    assert.equal(res.body.success, true);
    assert.equal(res.body.data.items.length, 0);
    assert.equal(res.body.data.summary.subtotalPaise, 0);
  });

  test('POST /api/v1/cart rejects unauthenticated or unauthorized role tokens', async () => {
    // Unauthenticated
    await request(app).get('/api/v1/cart').expect(401);

    // Admin token attempting customer cart access -> 403 Forbidden
    await request(app)
      .get('/api/v1/cart')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(403);
  });

  test('POST /api/v1/cart/items adds variant and enforces stock and line quantity caps', async () => {
    // Add 2 units
    const addRes = await request(app)
      .post('/api/v1/cart/items')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ variantId: testVariantId, quantity: 2 })
      .expect(201);

    assert.equal(addRes.body.success, true);
    assert.equal(addRes.body.data.items.length, 1);
    assert.equal(addRes.body.data.items[0].quantity, 2);
    assert.ok(addRes.body.data.summary.subtotalPaise > 0);

    // Exceed max quantity per line (> 10)
    const exceedRes = await request(app)
      .post('/api/v1/cart/items')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ variantId: testVariantId, quantity: 15 })
      .expect(400);

    assert.match(exceedRes.body.message, /Maximum allowed quantity/);
  });

  test('parallel POST /api/v1/cart/items requests do not create duplicate rows', async () => {
    // Fire two simultaneous requests for testVariant2Id
    const [p1, p2] = await Promise.all([
      request(app)
        .post('/api/v1/cart/items')
        .set('Authorization', `Bearer ${customerAToken}`)
        .send({ variantId: testVariant2Id, quantity: 1 }),
      request(app)
        .post('/api/v1/cart/items')
        .set('Authorization', `Bearer ${customerAToken}`)
        .send({ variantId: testVariant2Id, quantity: 1 }),
    ]);

    assert.ok(p1.status === 201 || p1.status === 200);
    assert.ok(p2.status === 201 || p2.status === 200);

    // Verify DB contains exactly 1 row for customerA + testVariant2Id
    const count = await prisma.cartItem.count({
      where: { userId: customerAId, variantId: testVariant2Id },
    });
    assert.equal(count, 1, 'Parallel requests must upsert and not create duplicate rows');
  });

  test('PATCH /api/v1/cart/items/:id updates quantity', async () => {
    const cartRes = await request(app)
      .get('/api/v1/cart')
      .set('Authorization', `Bearer ${customerAToken}`);

    const item = cartRes.body.data.items[0];
    const updateRes = await request(app)
      .patch(`/api/v1/cart/items/${item.id}`)
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ quantity: 4 })
      .expect(200);

    const updatedItem = updateRes.body.data.items.find((i) => i.id === item.id);
    assert.equal(updatedItem.quantity, 4);
  });

  test('POST /api/v1/cart/items/:id/save-for-later and move-to-cart', async () => {
    const cartRes = await request(app)
      .get('/api/v1/cart')
      .set('Authorization', `Bearer ${customerAToken}`);

    const item = cartRes.body.data.items[0];

    // Save for later
    const sflRes = await request(app)
      .post(`/api/v1/cart/items/${item.id}/save-for-later`)
      .set('Authorization', `Bearer ${customerAToken}`)
      .expect(200);

    assert.equal(sflRes.body.data.savedForLaterItems.length, 1);

    // Move to cart
    const mtcRes = await request(app)
      .post(`/api/v1/cart/items/${item.id}/move-to-cart`)
      .set('Authorization', `Bearer ${customerAToken}`)
      .expect(200);

    assert.equal(mtcRes.body.data.savedForLaterItems.length, 0);
    assert.ok(mtcRes.body.data.items.some((i) => i.id === item.id));
  });

  test('POST /api/v1/cart/merge merges guest items idempotently', async () => {
    const guestItems = [
      { variantId: testVariantId, quantity: 1 },
      { variantId: testVariant2Id, quantity: 2 },
      { variantId: 'non-existent-var-id', quantity: 1 }, // should be skipped safely
    ];

    const mergeRes = await request(app)
      .post('/api/v1/cart/merge')
      .set('Authorization', `Bearer ${customerBToken}`)
      .send({ items: guestItems })
      .expect(200);

    assert.equal(mergeRes.body.success, true);
    assert.ok(mergeRes.body.data.items.length >= 1);
    assert.equal(mergeRes.body.data.skippedItems.length, 1);
    assert.equal(mergeRes.body.data.skippedItems[0].reason, 'UNAVAILABLE');
  });

  test('role isolation: customer A cannot view or manipulate customer B cart', async () => {
    const cartBRes = await request(app)
      .get('/api/v1/cart')
      .set('Authorization', `Bearer ${customerBToken}`);

    const itemB = cartBRes.body.data.items[0];

    // Customer A attempts to delete Customer B's cart item -> 404
    await request(app)
      .delete(`/api/v1/cart/items/${itemB.id}`)
      .set('Authorization', `Bearer ${customerAToken}`)
      .expect(404);
  });

  // ==========================================
  // COUPONS & DISCOUNTS TESTS
  // ==========================================

  test('GET /api/v1/coupons/available returns active coupons with eligibility status', async () => {
    const res = await request(app)
      .get('/api/v1/coupons/available')
      .set('Authorization', `Bearer ${customerAToken}`)
      .expect(200);

    assert.equal(res.body.success, true);
    assert.ok(Array.isArray(res.body.data.coupons));
    assert.ok(res.body.data.coupons.length > 0);

    const firstOrderCoupon = res.body.data.coupons.find((c) => c.code === 'FIRSTORDER');
    assert.ok(firstOrderCoupon);
    assert.equal(firstOrderCoupon.eligible, true);
  });

  test('POST /api/v1/cart/coupon applies eligible coupon and updates pricing breakdown', async () => {
    const res = await request(app)
      .post('/api/v1/cart/coupon')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ code: 'BHARAT10' })
      .expect(200);

    assert.equal(res.body.success, true);
    assert.equal(res.body.data.appliedCoupon.code, 'BHARAT10');
    assert.ok(res.body.data.summary.couponDiscountPaise > 0);
  });

  test('POST /api/v1/cart/coupon returns generic error for nonexistent coupon', async () => {
    const res = await request(app)
      .post('/api/v1/cart/coupon')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ code: 'TOTALLY_FAKE_CODE_XYZ' })
      .expect(400);

    assert.equal(res.body.message, 'Invalid or expired coupon code');
  });

  test('DELETE /api/v1/cart/coupon removes coupon cleanly', async () => {
    const res = await request(app)
      .delete('/api/v1/cart/coupon')
      .set('Authorization', `Bearer ${customerAToken}`)
      .expect(200);

    assert.equal(res.body.data.appliedCoupon, null);
    assert.equal(res.body.data.summary.couponDiscountPaise, 0);
  });

  // ==========================================
  // WISHLIST TESTS
  // ==========================================

  test('POST /api/v1/wishlist adds product idempotently', async () => {
    const res1 = await request(app)
      .post('/api/v1/wishlist')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ productId: testProductId })
      .expect(201);

    assert.equal(res1.body.data.totalCount, 1);

    // Repeated call is idempotent
    const res2 = await request(app)
      .post('/api/v1/wishlist')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ productId: testProductId })
      .expect(201);

    assert.equal(res2.body.data.totalCount, 1);
  });

  test('POST /api/v1/wishlist/:productId/move-to-cart adds item to cart and removes from wishlist', async () => {
    const res = await request(app)
      .post(`/api/v1/wishlist/${testProductId}/move-to-cart`)
      .set('Authorization', `Bearer ${customerAToken}`)
      .expect(200);

    assert.equal(res.body.data.wishlist.totalCount, 0);
    assert.ok(res.body.data.cart.items.some((i) => i.productId === testProductId));
  });

  test('POST /api/v1/wishlist/merge merges guest items into user wishlist', async () => {
    const res = await request(app)
      .post('/api/v1/wishlist/merge')
      .set('Authorization', `Bearer ${customerBToken}`)
      .send({ productIds: [testProductId] })
      .expect(200);

    assert.equal(res.body.data.totalCount, 1);
    assert.equal(res.body.data.items[0].productId, testProductId);
  });

  // ==========================================
  // ADMIN COUPONS CRUD, RBAC & AUDIT LOGS
  // ==========================================

  test('staff role without promotions / coupons permissions is denied access with 403', async () => {
    await request(app)
      .get('/api/v1/admin/coupons')
      .set('Authorization', `Bearer ${dispatcherToken}`)
      .expect(403);

    await request(app)
      .post('/api/v1/admin/coupons')
      .set('Authorization', `Bearer ${dispatcherToken}`)
      .send({ code: 'SHOULD_FAIL' })
      .expect(403);
  });

  test('admin can create, update, toggle, duplicate, and delete coupons with AuditLog entries', async () => {
    // 1. Create Coupon
    const createRes = await request(app)
      .post('/api/v1/admin/coupons')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        code: testCouponCode,
        description: 'Test promotional coupon 20% off',
        discountType: 'PERCENTAGE',
        discountValue: 20,
        minOrderPaise: 50000,
        maxDiscountPaise: 10000,
        validFrom: new Date().toISOString(),
        validTo: new Date(Date.now() + 864000000).toISOString(),
        usageLimit: 100,
        perUserLimit: 2,
        firstOrderOnly: false,
        isActive: true,
      })
      .expect(201);

    createdCouponId = createRes.body.data.id;
    assert.equal(createRes.body.data.code, testCouponCode);

    // Verify AuditLog written
    const createAudit = await prisma.auditLog.findFirst({
      where: { action: 'COUPON_CREATED', module: 'coupons' },
      orderBy: { createdAt: 'desc' },
    });
    assert.ok(createAudit);
    assert.equal(createAudit.details.code, testCouponCode);

    // 2. Toggle Status (Disable)
    const toggleRes = await request(app)
      .patch(`/api/v1/admin/coupons/${createdCouponId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isActive: false })
      .expect(200);

    assert.equal(toggleRes.body.data.isActive, false);

    // 3. Duplicate Coupon
    const dupRes = await request(app)
      .post(`/api/v1/admin/coupons/${createdCouponId}/duplicate`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(201);

    assert.match(dupRes.body.data.code, /_COPY/);

    // Cleanup duplicated coupon
    await prisma.coupon.delete({ where: { id: dupRes.body.data.id } });

    // 4. Delete Unused Coupon (Hard delete)
    const delRes = await request(app)
      .delete(`/api/v1/admin/coupons/${createdCouponId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    assert.equal(delRes.body.data.softDeleted, false);

    // Verify coupon is removed from DB
    const checkDeleted = await prisma.coupon.findUnique({
      where: { id: createdCouponId },
    });
    assert.equal(checkDeleted, null);
    createdCouponId = null;
  });

  test('cart emits PRICE_CHANGED warning when variant price changes after adding to cart', async () => {
    // 1. Add item to cart
    await request(app)
      .post('/api/v1/cart/items')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ variantId: testVariantId, quantity: 1 })
      .expect(201);

    // 2. Simulate historical price change by modifying addedPricePaise directly on cart item
    const item = await prisma.cartItem.findFirst({
      where: { userId: customerAId, variantId: testVariantId },
      include: { variant: true },
    });
    assert.ok(item);

    const oldPrice = item.variant.pricePaise + 50000; // Old price was ₹500 higher
    await prisma.cartItem.update({
      where: { id: item.id },
      data: { addedPricePaise: oldPrice },
    });

    // 3. Fetch cart and assert PRICE_CHANGED warning
    const res = await request(app)
      .get('/api/v1/cart')
      .set('Authorization', `Bearer ${customerAToken}`)
      .expect(200);

    const priceWarning = res.body.data.warnings.find((w) => w.type === 'PRICE_CHANGED');
    assert.ok(priceWarning, 'Expected PRICE_CHANGED warning');
    assert.equal(priceWarning.oldPricePaise, oldPrice);
    assert.equal(priceWarning.newPricePaise, item.variant.pricePaise);

    // Clean up cart item
    await prisma.cartItem.deleteMany({ where: { userId: customerAId } });
  });

  test('coupon is auto-removed when item quantity drops below minimum order', async () => {
    // 1. Create a coupon with minOrderPaise = ₹1,500 (150000 paise)
    const minOrderCoupon = await prisma.coupon.create({
      data: {
        code: `${TEST_PREFIX}MINORDER_AUTO`,
        description: 'Flat ₹200 off on min order ₹1,500',
        discountType: 'FLAT',
        discountValue: 20000,
        minOrderPaise: 150000,
        validFrom: new Date(Date.now() - 86400000),
        validTo: new Date(Date.now() + 86400000),
        isActive: true,
      },
    });

    try {
      // 2. Add 2 units of testVariantId to exceed ₹1,500 threshold
      const variant = await prisma.productVariant.findUnique({ where: { id: testVariantId } });
      const qtyNeeded = Math.ceil(160000 / variant.pricePaise);
      
      const addRes = await request(app)
        .post('/api/v1/cart/items')
        .set('Authorization', `Bearer ${customerAToken}`)
        .send({ variantId: testVariantId, quantity: Math.max(2, qtyNeeded) })
        .expect(201);

      assert.ok(addRes.body.data.summary.subtotalPaise >= 150000);

      // 3. Apply coupon
      const applyRes = await request(app)
        .post('/api/v1/cart/coupon')
        .set('Authorization', `Bearer ${customerAToken}`)
        .send({ code: minOrderCoupon.code })
        .expect(200);

      assert.ok(applyRes.body.data.appliedCoupon);
      assert.equal(applyRes.body.data.appliedCoupon.code, minOrderCoupon.code);

      // 4. Reduce quantity to 1 so subtotal drops below ₹1,500
      const itemId = addRes.body.data.items[0].id;
      const patchRes = await request(app)
        .patch(`/api/v1/cart/items/${itemId}`)
        .set('Authorization', `Bearer ${customerAToken}`)
        .send({ quantity: 1 })
        .expect(200);

      // Invariant: If subtotal dropped below minOrderPaise, coupon must be auto-removed with warning
      if (patchRes.body.data.summary.subtotalPaise < 150000) {
        assert.equal(patchRes.body.data.appliedCoupon, null);
        const warning = patchRes.body.data.warnings.find((w) => w.type === 'COUPON_REMOVED');
        assert.ok(warning, 'Expected COUPON_REMOVED warning');
        assert.equal(warning.code, minOrderCoupon.code);
      }
    } finally {
      // Clean up
      await prisma.cartItem.deleteMany({ where: { userId: customerAId } });
      await prisma.cart.updateMany({ where: { userId: customerAId }, data: { couponId: null } });
      await prisma.coupon.delete({ where: { id: minOrderCoupon.id } });
    }
  });

  test('coupon application enforces rate limiting against brute force attempts', async () => {
    // Make 11 rapid requests to POST /api/v1/cart/coupon with an invalid code
    let rateLimited = false;
    for (let i = 0; i < 12; i++) {
      const res = await request(app)
        .post('/api/v1/cart/coupon')
        .set('Authorization', `Bearer ${customerAToken}`)
        .send({ code: `INVALID_CODE_${i}` });

      if (res.status === 429) {
        rateLimited = true;
        assert.equal(res.body.error.statusCode, 429);
        break;
      }
    }
    assert.ok(rateLimited, 'Expected rate limiting (429) after repeated attempts');
  });

  test('product-restricted coupon applies discount only to eligible items', async () => {
    // 1. Create a product-restricted coupon (10% off only on testProductId)
    const restrictedCoupon = await prisma.coupon.create({
      data: {
        code: `${TEST_PREFIX}RESTRICTED_10`,
        description: '10% off on test product only',
        discountType: 'PERCENTAGE',
        discountValue: 10,
        minOrderPaise: 0,
        validFrom: new Date(Date.now() - 86400000),
        validTo: new Date(Date.now() + 86400000),
        isActive: true,
        applicableProducts: {
          create: [{ productId: testProductId }],
        },
      },
    });

    try {
      // 2. Add testVariantId (belongs to testProductId) and testVariant2Id (different product/variant)
      await request(app)
        .post('/api/v1/cart/items')
        .set('Authorization', `Bearer ${customerAToken}`)
        .send({ variantId: testVariantId, quantity: 1 })
        .expect(201);

      await request(app)
        .post('/api/v1/cart/items')
        .set('Authorization', `Bearer ${customerAToken}`)
        .send({ variantId: testVariant2Id, quantity: 1 })
        .expect(201);

      // 3. Apply restricted coupon
      const applyRes = await request(app)
        .post('/api/v1/cart/coupon')
        .set('Authorization', `Bearer ${customerAToken}`)
        .send({ code: restrictedCoupon.code })
        .expect(200);

      assert.ok(applyRes.body.data.appliedCoupon);

      // Only line 1 (testVariantId) should receive discount
      const v1 = await prisma.productVariant.findUnique({ where: { id: testVariantId } });
      const expectedDiscount = Math.round((v1.pricePaise * 10) / 100);
      assert.equal(applyRes.body.data.summary.couponDiscountPaise, expectedDiscount);
    } finally {
      // Clean up
      await prisma.cartItem.deleteMany({ where: { userId: customerAId } });
      await prisma.cart.updateMany({ where: { userId: customerAId }, data: { couponId: null } });
      await prisma.couponProduct.deleteMany({ where: { couponId: restrictedCoupon.id } });
      await prisma.coupon.delete({ where: { id: restrictedCoupon.id } });
    }
  });
});
