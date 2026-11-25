import test, { describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { app } from '../src/app.js';
import { prisma } from '../src/db/prisma.js';
import { generateAccessToken } from '../src/modules/auth/auth.security.js';

describe('Phase 13: Operational Modules & Invariants Integration Tests', () => {
  const PREFIX = `TEST_P13_${Date.now()}_`;
  let customerA, customerB, staffOwner, staffManager, managerRole;
  let tokenA, tokenB, tokenOwner, tokenManager;
  let testProduct, testVariant, deliveredOrder, orderItemA;

  before(async () => {
    const passwordHash = await bcrypt.hash('TestPass123!', 10);

    // 1. Create Users
    customerA = await prisma.user.create({
      data: {
        name: `${PREFIX}CustA`,
        email: `${PREFIX.toLowerCase()}a@example.com`,
        phone: `+9197${Math.floor(10000000 + Math.random() * 90000000)}`,
        passwordHash,
        role: 'CUSTOMER',
        isActive: true,
      },
    });
    tokenA = generateAccessToken(customerA);

    customerB = await prisma.user.create({
      data: {
        name: `${PREFIX}CustB`,
        email: `${PREFIX.toLowerCase()}b@example.com`,
        phone: `+9197${Math.floor(10000000 + Math.random() * 90000000)}`,
        passwordHash,
        role: 'CUSTOMER',
        isActive: true,
      },
    });
    tokenB = generateAccessToken(customerB);

    staffOwner = await prisma.user.create({
      data: {
        name: `${PREFIX}Owner`,
        email: `${PREFIX.toLowerCase()}owner@example.com`,
        phone: `+9197${Math.floor(10000000 + Math.random() * 90000000)}`,
        passwordHash,
        role: 'STORE_OWNER',
        isActive: true,
      },
    });
    tokenOwner = generateAccessToken(staffOwner);

    const staffPerm = await prisma.permission.upsert({
      where: { slug: 'staff:manage' },
      update: {},
      create: {
        name: 'Manage Staff',
        slug: 'staff:manage',
        module: 'staff',
      },
    });

    managerRole = await prisma.role.create({
      data: {
        name: `${PREFIX} Manager`,
        slug: `${PREFIX.toLowerCase()}mgr`,
      },
    });

    await prisma.rolePermission.create({
      data: {
        roleId: managerRole.id,
        permissionId: staffPerm.id,
      },
    });

    staffManager = await prisma.user.create({
      data: {
        name: `${PREFIX}Manager`,
        email: `${PREFIX.toLowerCase()}mgr@example.com`,
        phone: `+9197${Math.floor(10000000 + Math.random() * 90000000)}`,
        passwordHash,
        role: 'STORE_MANAGER',
        roleId: managerRole.id,
        isActive: true,
      },
    });
    tokenManager = generateAccessToken(staffManager);

    // 2. Create Category, Product and Variant
    const category = await prisma.category.create({
      data: {
        name: `${PREFIX}Category`,
        slug: `${PREFIX.toLowerCase()}cat`,
        isActive: true,
      },
    });

    testProduct = await prisma.product.create({
      data: {
        name: `${PREFIX}Kashmiri Shawl`,
        slug: `${PREFIX.toLowerCase()}shawl`,
        sku: `${PREFIX}PROD-01`,
        categoryId: category.id,
        brand: 'BharatArtisans',
        description: 'Authentic pure wool handwoven Kashmiri shawl',
        gstRate: 5.0,
        hsnCode: '6214',
        pricePaise: 499900,
        mrpPaise: 799900,
        stock: 10,
        rating: 0,
        reviewCount: 0,
        isActive: true,
      },
    });

    testVariant = await prisma.productVariant.create({
      data: {
        productId: testProduct.id,
        name: 'Standard Indigo',
        sku: `${PREFIX}VAR-01`,
        pricePaise: 499900,
        mrpPaise: 799900,
        stock: 10,
      },
    });

    // 3. Create Delivered Order for Customer A
    deliveredOrder = await prisma.order.create({
      data: {
        orderNumber: `${PREFIX}ORD-001`,
        customerId: customerA.id,
        status: 'DELIVERED',
        totalPaise: 499900,
        subtotalPaise: 499900,
        gstPaise: 23805,
        paymentMethod: 'COD',
        shippingAddressSnapshot: {
          line1: 'Flat 101, Bharat Heights',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400001',
        },
        deliveredAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago (within 7d window)
      },
    });

    orderItemA = await prisma.orderItem.create({
      data: {
        orderId: deliveredOrder.id,
        productId: testProduct.id,
        variantId: testVariant.id,
        titleSnapshot: testProduct.name,
        skuSnapshot: testVariant.sku,
        quantity: 1,
        unitMrpPaise: 799900,
        unitPricePaise: 499900,
        gstRateSnapshot: 5.0,
        gstAmountPaise: 23805,
        totalPaise: 499900,
      },
    });

    await prisma.payment.create({
      data: {
        orderId: deliveredOrder.id,
        paymentNumber: `PAY-${deliveredOrder.orderNumber}`,
        method: 'COD',
        status: 'PAID',
        amountPaise: 499900,
      },
    });
  });

  after(async () => {
    // Cleanup created test records
    await prisma.reviewVote.deleteMany({ where: { userId: { in: [customerA.id, customerB.id] } } });
    await prisma.review.deleteMany({ where: { productId: testProduct.id } });
    await prisma.ticketMessage.deleteMany({ where: { senderId: { in: [customerA.id, customerB.id] } } });
    await prisma.supportTicket.deleteMany({ where: { customerId: { in: [customerA.id, customerB.id] } } });
    await prisma.notification.deleteMany({ where: { userId: { in: [customerA.id, customerB.id] } } });
    await prisma.refund.deleteMany({ where: { payment: { orderId: deliveredOrder.id } } });
    await prisma.returnRequest.deleteMany({ where: { orderId: deliveredOrder.id } });
    await prisma.payment.deleteMany({ where: { orderId: deliveredOrder.id } });
    await prisma.orderItem.deleteMany({ where: { orderId: deliveredOrder.id } });
    await prisma.orderStatusHistory.deleteMany({ where: { orderId: deliveredOrder.id } });
    await prisma.order.deleteMany({ where: { id: deliveredOrder.id } });
    await prisma.stockMovement.deleteMany({ where: { productId: testProduct.id } });
    await prisma.productVariant.deleteMany({ where: { id: testVariant.id } });
    await prisma.product.deleteMany({ where: { id: testProduct.id } });
    await prisma.user.deleteMany({
      where: { id: { in: [customerA.id, customerB.id, staffOwner.id, staffManager.id] } },
    });
    if (managerRole) {
      await prisma.rolePermission.deleteMany({ where: { roleId: managerRole.id } });
      await prisma.role.deleteMany({ where: { id: managerRole.id } });
    }
  });

  // TEST 1: Return window and 1-open-request rule + restock on QC pass
  test('1. Return window and 1-open-request rules + restock on QC pass', async () => {
    // A. Request return for delivered order item
    const res = await request(app)
      .post('/api/v1/returns')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        orderId: deliveredOrder.id,
        orderItemId: orderItemA.id,
        reason: 'SIZE_FIT_ISSUE',
        reasonDetail: 'Too large for my size',
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.data.status, 'REQUESTED');
    const returnId = res.body.data.id;

    // B. Enforce 1-open-request rule (cannot request another return for same item)
    const dupRes = await request(app)
      .post('/api/v1/returns')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        orderId: deliveredOrder.id,
        orderItemId: orderItemA.id,
        reason: 'DEFECTIVE',
      });

    assert.equal(dupRes.status, 400);
    const dupMsg = dupRes.body.message || dupRes.body.error?.message || '';
    assert.ok(dupMsg.includes('already exists'));

    // C. QC Pass by Staff -> triggers restocking and stock movement
    const prevStock = testProduct.stock;
    const qcRes = await request(app)
      .patch(`/api/v1/admin/returns/${returnId}/status`)
      .set('Authorization', `Bearer ${tokenOwner}`)
      .send({
        status: 'RECEIVED',
        qcNotes: 'Item verified in unused original box',
        qcPassed: true,
      });

    assert.equal(qcRes.status, 200);
    assert.equal(qcRes.body.data.status, 'RECEIVED');
    assert.equal(qcRes.body.data.qcPassed, true);

    // Verify stock incremented
    const updatedProd = await prisma.product.findUnique({ where: { id: testProduct.id } });
    assert.equal(updatedProd.stock, prevStock + orderItemA.quantity);

    // Verify StockMovement recorded
    const movement = await prisma.stockMovement.findFirst({
      where: { productId: testProduct.id, type: 'RETURN_RESTOCK' },
    });
    assert.ok(movement);
    assert.equal(movement.quantity, 1);
  });

  // TEST 2: Review eligibility (delivered buyers only, 1 per item) and rating aggregation
  test('2. Review eligibility (delivered buyers only, 1 per item) and rating aggregate', async () => {
    // A. Customer B (non-buyer) cannot review
    const nonBuyerRes = await request(app)
      .post('/api/v1/reviews')
      .set('Authorization', `Bearer ${tokenB}`)
      .send({
        orderItemId: orderItemA.id,
        rating: 5,
        title: 'Fake review',
        comment: 'I never purchased this',
      });

    assert.equal(nonBuyerRes.status, 403);

    // B. Customer A (buyer of delivered item) can review
    const buyerRes = await request(app)
      .post('/api/v1/reviews')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        orderItemId: orderItemA.id,
        rating: 4,
        title: 'Authentic Warmth',
        comment: 'Pure Kashmiri weave. Loved the embroidery.',
      });

    assert.equal(buyerRes.status, 201);
    assert.equal(buyerRes.body.data.rating, 4);

    // C. Max 1 review per item rule
    const dupReviewRes = await request(app)
      .post('/api/v1/reviews')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        orderItemId: orderItemA.id,
        rating: 5,
        title: 'Second review',
      });

    assert.equal(dupReviewRes.status, 409);

    // D. Rating aggregate on Product updated
    const prod = await prisma.product.findUnique({ where: { id: testProduct.id } });
    assert.equal(prod.rating, 4);
    assert.equal(prod.reviewCount, 1);

    // E. Helpful vote (1 vote per user)
    const voteRes = await request(app)
      .post(`/api/v1/reviews/${buyerRes.body.data.id}/vote`)
      .set('Authorization', `Bearer ${tokenB}`);

    assert.equal(voteRes.status, 200);
    assert.equal(voteRes.body.data.helpfulVotes, 1);

    const dupVoteRes = await request(app)
      .post(`/api/v1/reviews/${buyerRes.body.data.id}/vote`)
      .set('Authorization', `Bearer ${tokenB}`);

    assert.equal(dupVoteRes.status, 400);
  });

  // TEST 3: Support ticket IDOR protection (customer A cannot read customer B's ticket)
  test('3. Support ticket IDOR protection (customer A cannot read customer B ticket)', async () => {
    // Customer B creates a ticket
    const ticketRes = await request(app)
      .post('/api/v1/support/tickets')
      .set('Authorization', `Bearer ${tokenB}`)
      .send({
        subject: 'Confidential inquiry regarding billing',
        message: 'Please review invoice #88124.',
        category: 'BILLING',
      });

    assert.equal(ticketRes.status, 201);
    const ticketId = ticketRes.body.data.id;

    // Customer A attempts to view Customer B's ticket -> 403 Forbidden
    const idorRes = await request(app)
      .get(`/api/v1/support/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${tokenA}`);

    assert.equal(idorRes.status, 403);

    // Customer B can read own ticket -> 200 OK
    const legitRes = await request(app)
      .get(`/api/v1/support/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${tokenB}`);

    assert.equal(legitRes.status, 200);
    assert.equal(legitRes.body.data.id, ticketId);
  });

  // TEST 4: Staff protections (owner cannot be removed, no self-lockout)
  test('4. Staff protections (owner cannot be removed, no self-lockout)', async () => {
    // Create a second owner to test owner cannot be deactivated by another
    const secondOwner = await prisma.user.create({
      data: {
        name: `${PREFIX}Owner2`,
        email: `${PREFIX.toLowerCase()}owner2@example.com`,
        phone: `+9197${Math.floor(10000000 + Math.random() * 90000000)}`,
        passwordHash: staffOwner.passwordHash,
        role: 'STORE_OWNER',
        isActive: true,
      },
    });

    // A. Attempt to deactivate STORE_OWNER -> 400 Rejected
    const deactOwnerRes = await request(app)
      .patch(`/api/v1/admin/staff/${secondOwner.id}`)
      .set('Authorization', `Bearer ${tokenOwner}`)
      .send({ isActive: false });

    assert.equal(deactOwnerRes.status, 400);
    const ownerMsg = deactOwnerRes.body.message || deactOwnerRes.body.error?.message || '';
    assert.ok(ownerMsg.includes('Store Owner'));

    // B. Self-lockout: Current staff attempting to deactivate themselves -> 400 Rejected
    const selfLockoutRes = await request(app)
      .patch(`/api/v1/admin/staff/${staffOwner.id}`)
      .set('Authorization', `Bearer ${tokenOwner}`)
      .send({ isActive: false });

    assert.equal(selfLockoutRes.status, 400);
    const selfMsg = selfLockoutRes.body.message || selfLockoutRes.body.error?.message || '';
    assert.ok(selfMsg.includes('own account'));

    await prisma.user.delete({ where: { id: secondOwner.id } });
  });

  // TEST 5: Notification created on order status change
  test('5. Notification created on order status change', async () => {
    // Create an order in PLACED status
    const newOrder = await prisma.order.create({
      data: {
        orderNumber: `${PREFIX}ORD-002`,
        customerId: customerA.id,
        status: 'PLACED',
        totalPaise: 499900,
        subtotalPaise: 499900,
        gstPaise: 23805,
        paymentMethod: 'COD',
        shippingAddressSnapshot: {
          line1: 'Flat 101, Bharat Heights',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400001',
        },
      },
    });

    // Update order status via admin from PLACED to CONFIRMED
    const updateRes = await request(app)
      .patch(`/api/v1/admin/orders/${newOrder.id}/status`)
      .set('Authorization', `Bearer ${tokenOwner}`)
      .send({ status: 'CONFIRMED', notes: 'Confirmed by merchant' });

    assert.equal(updateRes.status, 200);

    // Verify notification was created for Customer A
    const notif = await prisma.notification.findFirst({
      where: {
        userId: customerA.id,
        type: 'ORDER_STATUS_UPDATE',
      },
      orderBy: { createdAt: 'desc' },
    });

    assert.ok(notif);
    assert.ok(notif.message.includes('CONFIRMED'));

    await prisma.orderStatusHistory.deleteMany({ where: { orderId: newOrder.id } });
    await prisma.order.delete({ where: { id: newOrder.id } });
  });
});
