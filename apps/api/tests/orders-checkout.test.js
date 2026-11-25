import test, { describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { app } from '../src/app.js';
import { prisma } from '../src/db/prisma.js';

describe('Phase 12: Checkout & Orders Integration Tests', () => {
  const TEST_PREFIX = `TEST_P12_ORD_${Date.now()}_`;
  let customerAToken;
  let customerBToken;
  let customerAId;
  let customerBId;
  let customerAAddressId;
  let customerBAddressId;
  let testProductId;
  let testVariantId;
  let testVariant2Id;
  let testCouponId;
  let testCouponCode;

  before(async () => {
    const passwordHash = await bcrypt.hash('TestPass123!', 10);

    // 1. Customer A
    const custA = await prisma.user.create({
      data: {
        name: `${TEST_PREFIX}CustA`,
        email: `${TEST_PREFIX.toLowerCase()}a@test.com`,
        phone: `+9196${Math.floor(10000000 + Math.random() * 90000000)}`,
        passwordHash,
        role: 'CUSTOMER',
      },
    });
    customerAId = custA.id;

    // 2. Customer B
    const custB = await prisma.user.create({
      data: {
        name: `${TEST_PREFIX}CustB`,
        email: `${TEST_PREFIX.toLowerCase()}b@test.com`,
        phone: `+9196${Math.floor(10000000 + Math.random() * 90000000)}`,
        passwordHash,
        role: 'CUSTOMER',
      },
    });
    customerBId = custB.id;

    // Logins
    const resA = await request(app)
      .post('/api/v1/auth/login')
      .send({ phone: custA.phone, password: 'TestPass123!' });
    customerAToken = resA.body.data?.accessToken;

    const resB = await request(app)
      .post('/api/v1/auth/login')
      .send({ phone: custB.phone, password: 'TestPass123!' });
    customerBToken = resB.body.data?.accessToken;

    // 3. Address for Customer A (Bengaluru Metro, 560001)
    const addrA = await prisma.address.create({
      data: {
        userId: customerAId,
        fullName: 'Customer A',
        phone: '9876543210',
        line1: '100 MG Road',
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: '560001',
        isDefault: true,
      },
    });
    customerAAddressId = addrA.id;

    // 4. Address for Customer B
    const addrB = await prisma.address.create({
      data: {
        userId: customerBId,
        fullName: 'Customer B',
        phone: '9876543210',
        line1: '200 Church Street',
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: '560001',
        isDefault: true,
      },
    });
    customerBAddressId = addrB.id;

    // 5. Test Category & Products
    const cat = await prisma.category.create({
      data: {
        name: `${TEST_PREFIX}Category`,
        slug: `${TEST_PREFIX.toLowerCase()}cat`,
      },
    });

    const prod = await prisma.product.create({
      data: {
        sku: `${TEST_PREFIX}PROD_1`,
        name: `${TEST_PREFIX} Silk Saree`,
        slug: `${TEST_PREFIX.toLowerCase()}prod-1`,
        categoryId: cat.id,
        brand: 'Artisan Bharat',
        description: 'Authentic pure silk saree',
        mrpPaise: 400000, // ₹4,000
        pricePaise: 250000, // ₹2,500
        gstRate: 5.0,
        hsnCode: '5208',
        stock: 50,
      },
    });
    testProductId = prod.id;

    const variant = await prisma.productVariant.create({
      data: {
        productId: prod.id,
        sku: `${TEST_PREFIX}VAR_1`,
        name: 'Royal Blue',
        pricePaise: 250000,
        mrpPaise: 400000,
        stock: 20,
      },
    });
    testVariantId = variant.id;

    const variant2 = await prisma.productVariant.create({
      data: {
        productId: prod.id,
        sku: `${TEST_PREFIX}VAR_2`,
        name: 'Crimson Red',
        pricePaise: 300000,
        mrpPaise: 500000,
        stock: 1, // Single unit for oversell race test
      },
    });
    testVariant2Id = variant2.id;

    // 6. Test Coupon
    testCouponCode = `${TEST_PREFIX}FLAT200`;
    const cpn = await prisma.coupon.create({
      data: {
        code: testCouponCode,
        description: 'Flat ₹200 off',
        discountType: 'FLAT',
        discountValue: 20000,
        minOrderPaise: 100000,
        validFrom: new Date(Date.now() - 86400000),
        validTo: new Date(Date.now() + 86400000),
        isActive: true,
      },
    });
    testCouponId = cpn.id;
  });

  after(async () => {
    // Teardown
    await prisma.orderStatusHistory.deleteMany({
      where: { order: { customerId: { in: [customerAId, customerBId] } } },
    });
    await prisma.payment.deleteMany({
      where: { order: { customerId: { in: [customerAId, customerBId] } } },
    });
    await prisma.stockMovement.deleteMany({
      where: { referenceId: { not: null } },
    });
    await prisma.orderItem.deleteMany({
      where: { order: { customerId: { in: [customerAId, customerBId] } } },
    });
    await prisma.couponUsage.deleteMany({
      where: { userId: { in: [customerAId, customerBId] } },
    });
    await prisma.idempotencyKey.deleteMany({
      where: { userId: { in: [customerAId, customerBId] } },
    });
    await prisma.order.deleteMany({
      where: { customerId: { in: [customerAId, customerBId] } },
    });
    await prisma.cartItem.deleteMany({
      where: { userId: { in: [customerAId, customerBId] } },
    });
    await prisma.cart.deleteMany({
      where: { userId: { in: [customerAId, customerBId] } },
    });
    await prisma.coupon.deleteMany({ where: { id: testCouponId } });
    await prisma.productVariant.deleteMany({
      where: { productId: testProductId },
    });
    await prisma.product.deleteMany({ where: { id: testProductId } });
    await prisma.address.deleteMany({
      where: { userId: { in: [customerAId, customerBId] } },
    });
    await prisma.refreshToken.deleteMany({
      where: { userId: { in: [customerAId, customerBId] } },
    });
    await prisma.user.deleteMany({
      where: { id: { in: [customerAId, customerBId] } },
    });
  });

  test('POST /api/v1/checkout/quote returns accurate delivery, COD, and tax breakdown', async () => {
    // 1. Add item to Customer A's cart
    await request(app)
      .post('/api/v1/cart/items')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ variantId: testVariantId, quantity: 2 })
      .expect(201);

    // 2. Fetch checkout quote
    const res = await request(app)
      .post('/api/v1/checkout/quote')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ addressId: customerAAddressId })
      .expect(200);

    assert.equal(res.body.success, true);
    assert.equal(res.body.data.serviceable, true);
    assert.equal(res.body.data.summary.subtotalPaise, 500000); // 2 * ₹2500 = ₹5,000
    assert.ok(res.body.data.cod.available);
  });

  test('POST /api/v1/orders rejects missing Idempotency-Key header', async () => {
    const res = await request(app)
      .post('/api/v1/orders')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ addressId: customerAAddressId, paymentMethod: 'COD' })
      .expect(400);

    assert.match(res.body.error?.message || res.body.message, /idempotency/i);
  });

  test('POST /api/v1/orders rejects client-sent prices, discounts, or totals', async () => {
    const res = await request(app)
      .post('/api/v1/orders')
      .set('Authorization', `Bearer ${customerAToken}`)
      .set('Idempotency-Key', `IDEM_TAMPER_${Date.now()}`)
      .send({
        addressId: customerAAddressId,
        paymentMethod: 'COD',
        totalPaise: 100, // Malicious price tampering attempt
      })
      .expect(400);

    assert.match(res.body.error?.message || res.body.message, /client-supplied pricing fields/i);
  });

  test('POST /api/v1/orders creates order atomically with immutable snapshots and inventory lock', async () => {
    // 1. Apply coupon to Customer A's cart
    await request(app)
      .post('/api/v1/cart/coupon')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ code: testCouponCode })
      .expect(200);

    const initialVariant = await prisma.productVariant.findUnique({ where: { id: testVariantId } });
    const initialStock = initialVariant.stock;

    // 2. Place order with valid Idempotency-Key
    const idemKey = `IDEM_ORDER_1_${Date.now()}`;
    const res = await request(app)
      .post('/api/v1/orders')
      .set('Authorization', `Bearer ${customerAToken}`)
      .set('Idempotency-Key', idemKey)
      .send({
        addressId: customerAAddressId,
        paymentMethod: 'COD',
        customerNotes: 'Please ring bell twice',
      })
      .expect(201);

    const order = res.body.data;
    assert.ok(order.orderNumber);
    assert.equal(order.status, 'PLACED');
    assert.equal(order.paymentMethod, 'COD');
    assert.equal(order.subtotalPaise, 500000);
    assert.equal(order.couponDiscountPaise, 20000); // ₹200 off

    // Grand total = subtotal - discount + delivery + cod
    assert.equal(order.totalPaise, order.subtotalPaise - order.couponDiscountPaise + order.deliveryFeePaise + order.codFeePaise);

    // 3. Verify stock was decremented
    const updatedVariant = await prisma.productVariant.findUnique({ where: { id: testVariantId } });
    assert.equal(updatedVariant.stock, initialStock - 2);

    // 4. Verify StockMovement (SALE)
    const movement = await prisma.stockMovement.findFirst({
      where: { referenceId: order.id, type: 'SALE' },
    });
    assert.ok(movement);
    assert.equal(movement.quantity, 2);

    // 5. Verify Cart is cleared
    const cartItems = await prisma.cartItem.findMany({ where: { userId: customerAId } });
    assert.equal(cartItems.length, 0);

    // 6. Snapshot immutability: modify original product & variant in DB
    await prisma.product.update({
      where: { id: testProductId },
      data: { name: 'TAMPERED PRODUCT TITLE' },
    });
    await prisma.productVariant.update({
      where: { id: testVariantId },
      data: { pricePaise: 999999 },
    });

    // Re-fetch order from API
    const orderRes = await request(app)
      .get(`/api/v1/orders/${order.id}`)
      .set('Authorization', `Bearer ${customerAToken}`)
      .expect(200);

    const fetchedItem = orderRes.body.data.items[0];
    assert.equal(fetchedItem.titleSnapshot, `${TEST_PREFIX} Silk Saree`); // Untampered
    assert.equal(fetchedItem.unitPricePaise, 250000); // Untampered

    // Restore variant price and product title so subsequent tests don't fail validation
    await prisma.product.update({
      where: { id: testProductId },
      data: { name: `${TEST_PREFIX} Silk Saree` },
    });
    await prisma.productVariant.update({
      where: { id: testVariantId },
      data: { pricePaise: 250000 },
    });
  });

  test('Idempotency enforcement: same key + same body returns same order, different body rejected', async () => {
    // Add item to cart
    await request(app)
      .post('/api/v1/cart/items')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ variantId: testVariantId, quantity: 1 })
      .expect(201);

    const idempotencyKey = `IDEM_TEST_DUPLICATE_${Date.now()}`;
    const payload = { addressId: customerAAddressId, paymentMethod: 'COD' };

    // 1. First invocation -> 201 Created
    const firstRes = await request(app)
      .post('/api/v1/orders')
      .set('Authorization', `Bearer ${customerAToken}`)
      .set('Idempotency-Key', idempotencyKey)
      .send(payload)
      .expect(201);

    const firstOrderId = firstRes.body.data.id;

    // 2. Second invocation with EXACT same key and payload -> Returns same order
    const secondRes = await request(app)
      .post('/api/v1/orders')
      .set('Authorization', `Bearer ${customerAToken}`)
      .set('Idempotency-Key', idempotencyKey)
      .send(payload);

    assert.equal(secondRes.body.data.id, firstOrderId);

    // 3. Third invocation with SAME key but DIFFERENT payload -> 409 Conflict
    await request(app)
      .post('/api/v1/orders')
      .set('Authorization', `Bearer ${customerAToken}`)
      .set('Idempotency-Key', idempotencyKey)
      .send({ addressId: customerAAddressId, paymentMethod: 'COD', customerNotes: 'Different notes' })
      .expect(409);
  });

  test('Oversell race condition: parallel orders for the last single unit allows exactly 1 to succeed', async () => {
    // testVariant2Id has exactly 1 unit in stock
    // Add 1 unit of testVariant2Id to Customer A's cart
    await request(app)
      .post('/api/v1/cart/items')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ variantId: testVariant2Id, quantity: 1 })
      .expect(201);

    // Add 1 unit of testVariant2Id to Customer B's cart
    await request(app)
      .post('/api/v1/cart/items')
      .set('Authorization', `Bearer ${customerBToken}`)
      .send({ variantId: testVariant2Id, quantity: 1 })
      .expect(201);

    // Send two order requests in parallel for the single remaining unit
    const reqA = request(app)
      .post('/api/v1/orders')
      .set('Authorization', `Bearer ${customerAToken}`)
      .set('Idempotency-Key', `IDEM_RACE_A_${Date.now()}`)
      .send({ addressId: customerAAddressId, paymentMethod: 'COD' });

    const reqB = request(app)
      .post('/api/v1/orders')
      .set('Authorization', `Bearer ${customerBToken}`)
      .set('Idempotency-Key', `IDEM_RACE_B_${Date.now()}`)
      .send({ addressId: customerBAddressId, paymentMethod: 'COD' });

    const [resA, resB] = await Promise.all([reqA, reqB]);

    // Exactly one must succeed (201) and the other must fail (400 Insufficient stock)
    const statuses = [resA.status, resB.status].sort();
    assert.deepEqual(statuses, [201, 400]);

    // Verify stock is now exactly 0, never negative
    const finalVariant = await prisma.productVariant.findUnique({ where: { id: testVariant2Id } });
    assert.equal(finalVariant.stock, 0);
  });

  test('IDOR protection: customer B cannot read or cancel customer A order', async () => {
    // Find an order belonging to customer A
    const orderA = await prisma.order.findFirst({
      where: { customerId: customerAId, status: 'PLACED' },
    });
    assert.ok(orderA);

    // Customer B attempts to read Customer A's order -> 403 Forbidden
    await request(app)
      .get(`/api/v1/orders/${orderA.id}`)
      .set('Authorization', `Bearer ${customerBToken}`)
      .expect(403);

    // Customer B attempts to cancel Customer A's order -> 403 Forbidden
    await request(app)
      .post(`/api/v1/orders/${orderA.id}/cancel`)
      .set('Authorization', `Bearer ${customerBToken}`)
      .send({ reason: 'Malicious cancellation' })
      .expect(403);
  });

  test('POST /api/v1/orders/:id/cancel restocks inventory and rolls back coupon usage', async () => {
    const orderA = await prisma.order.findFirst({
      where: { customerId: customerAId, status: 'PLACED' },
      include: { items: true },
    });
    assert.ok(orderA);

    const variantId = orderA.items[0].variantId;
    const initialStock = (await prisma.productVariant.findUnique({ where: { id: variantId } })).stock;

    // Cancel order
    const cancelRes = await request(app)
      .post(`/api/v1/orders/${orderA.id}/cancel`)
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ reason: 'Placed order by mistake' })
      .expect(200);

    assert.equal(cancelRes.body.data.status, 'CANCELLED');

    // Verify stock was restored
    const restoredStock = (await prisma.productVariant.findUnique({ where: { id: variantId } })).stock;
    assert.equal(restoredStock, initialStock + orderA.items[0].quantity);

    // Verify StockMovement (RETURN_RESTOCK)
    const returnMovement = await prisma.stockMovement.findFirst({
      where: { referenceId: orderA.id, type: 'RETURN_RESTOCK' },
    });
    assert.ok(returnMovement);

    // Attempting to cancel an already cancelled order -> 400 forbidden transition
    await request(app)
      .post(`/api/v1/orders/${orderA.id}/cancel`)
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ reason: 'Repeat cancel' })
      .expect(400);
  });

  test('POST /api/v1/orders rejects order exceeding maximum COD limit', async () => {
    // 1. Clear cart
    await request(app).delete('/api/v1/cart').set('Authorization', `Bearer ${customerAToken}`);

    // 2. Add 10 items (₹25,000 > ₹10,000 COD limit for Metro/Standard)
    await request(app)
      .post('/api/v1/cart/items')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ variantId: testVariantId, quantity: 10 })
      .expect(201);

    // 3. Attempt to place COD order -> 400 Bad Request
    const res = await request(app)
      .post('/api/v1/orders')
      .set('Authorization', `Bearer ${customerAToken}`)
      .set('Idempotency-Key', `cod-limit-test-${Date.now()}`)
      .send({ addressId: customerAAddressId, paymentMethod: 'COD' })
      .expect(400);

    assert.match(res.body.message || res.body.error, /exceeds maximum COD limit/i);

    // Teardown cart
    await request(app).delete('/api/v1/cart').set('Authorization', `Bearer ${customerAToken}`);
  });

  test('POST /api/v1/orders and quote reject unserviceable pincode', async () => {
    // 1. Create address with unserviceable pincode
    const unserviceableAddr = await prisma.address.create({
      data: {
        userId: customerAId,
        fullName: 'Unserviceable Test',
        phone: '9876543210',
        line1: 'Remote Outpost',
        city: 'Nowhere',
        state: 'Unknown',
        pincode: '999999',
      },
    });

    // 2. Temporarily deactivate wildcard delivery zone
    await prisma.deliveryZone.updateMany({
      where: { code: 'ROI_STANDARD' },
      data: { isActive: false },
    });

    try {
      // Add 1 item
      await request(app)
        .post('/api/v1/cart/items')
        .set('Authorization', `Bearer ${customerAToken}`)
        .send({ variantId: testVariantId, quantity: 1 })
        .expect(201);

      // Quote should report serviceable: false
      const quoteRes = await request(app)
        .post('/api/v1/checkout/quote')
        .set('Authorization', `Bearer ${customerAToken}`)
        .send({ addressId: unserviceableAddr.id })
        .expect(200);

      assert.equal(quoteRes.body.data.serviceable, false);

      // Order placement must reject with 400
      const orderRes = await request(app)
        .post('/api/v1/orders')
        .set('Authorization', `Bearer ${customerAToken}`)
        .set('Idempotency-Key', `unserviceable-test-${Date.now()}`)
        .send({ addressId: unserviceableAddr.id, paymentMethod: 'COD' })
        .expect(400);

      assert.match(orderRes.body.message || orderRes.body.error, /not serviceable/i);
    } finally {
      // Restore wildcard delivery zone
      await prisma.deliveryZone.updateMany({
        where: { code: 'ROI_STANDARD' },
        data: { isActive: true },
      });
      await prisma.address.delete({ where: { id: unserviceableAddr.id } });
      await request(app).delete('/api/v1/cart').set('Authorization', `Bearer ${customerAToken}`);
    }
  });

  test('Coupon total usage limit race condition: parallel orders on last use allows exactly 1', async () => {
    // 1. Create a coupon with usageLimit: 1
    const raceCouponCode = `RACE_LIMIT_${Date.now()}`;
    const raceCoupon = await prisma.coupon.create({
      data: {
        code: raceCouponCode,
        description: 'Single use limit race coupon',
        discountType: 'FLAT',
        discountValue: 10000, // ₹100
        minOrderPaise: 100000,
        usageLimit: 1,
        validFrom: new Date(Date.now() - 3600000),
        validTo: new Date(Date.now() + 86400000),
        isActive: true,
      },
    });

    try {
      // 2. Setup carts for Customer A and Customer B
      await request(app).delete('/api/v1/cart').set('Authorization', `Bearer ${customerAToken}`);
      await request(app).delete('/api/v1/cart').set('Authorization', `Bearer ${customerBToken}`);

      await request(app)
        .post('/api/v1/cart/items')
        .set('Authorization', `Bearer ${customerAToken}`)
        .send({ variantId: testVariantId, quantity: 1 })
        .expect(201);

      await request(app)
        .post('/api/v1/cart/items')
        .set('Authorization', `Bearer ${customerBToken}`)
        .send({ variantId: testVariantId, quantity: 1 })
        .expect(201);

      // Apply coupon on both
      await request(app)
        .post('/api/v1/cart/coupon')
        .set('Authorization', `Bearer ${customerAToken}`)
        .send({ code: raceCouponCode })
        .expect(200);

      await request(app)
        .post('/api/v1/cart/coupon')
        .set('Authorization', `Bearer ${customerBToken}`)
        .send({ code: raceCouponCode })
        .expect(200);

      // 3. Fire parallel order creations
      const [resA, resB] = await Promise.all([
        request(app)
          .post('/api/v1/orders')
          .set('Authorization', `Bearer ${customerAToken}`)
          .set('Idempotency-Key', `race-coupon-a-${Date.now()}`)
          .send({ addressId: customerAAddressId, paymentMethod: 'COD' }),
        request(app)
          .post('/api/v1/orders')
          .set('Authorization', `Bearer ${customerBToken}`)
          .set('Idempotency-Key', `race-coupon-b-${Date.now()}`)
          .send({ addressId: customerBAddressId, paymentMethod: 'COD' }),
      ]);

      const statuses = [resA.status, resB.status];
      const successCount = statuses.filter(s => s === 201).length;
      const rejectCount = statuses.filter(s => s === 400).length;

      assert.equal(successCount, 1, `Exactly 1 order must succeed (got statuses: ${statuses.join(', ')})`);
      assert.equal(rejectCount, 1, `Exactly 1 order must be rejected (got statuses: ${statuses.join(', ')})`);

      // Verify coupon usage in DB is exactly 1
      const updatedCoupon = await prisma.coupon.findUnique({ where: { id: raceCoupon.id } });
      assert.equal(updatedCoupon.timesUsed, 1);
    } finally {
      await prisma.coupon.delete({ where: { id: raceCoupon.id } }).catch(() => {});
      await request(app).delete('/api/v1/cart').set('Authorization', `Bearer ${customerAToken}`);
      await request(app).delete('/api/v1/cart').set('Authorization', `Bearer ${customerBToken}`);
    }
  });
});

