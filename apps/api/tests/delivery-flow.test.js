import test, { describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { app } from '../src/app.js';
import { prisma } from '../src/db/prisma.js';
import { generateAccessToken } from '../src/modules/auth/auth.security.js';

describe('Phase 14: Delivery Module Integration Tests', () => {
  const PREFIX = `TEST_DELIVERY_${Date.now()}_`;
  let adminUser, adminToken;
  let customerUser, customerToken;
  let partnerUserA, partnerA, tokenPartnerA;
  let partnerUserB, partnerB, tokenPartnerB;
  let testOrderA, testOrderB;

  before(async () => {
    const passwordHash = await bcrypt.hash('TestPass123!', 10);
    const pinHash = await bcrypt.hash('1234', 10);

    // 1. Admin User
    adminUser = await prisma.user.create({
      data: {
        name: `${PREFIX}Admin`,
        email: `${PREFIX.toLowerCase()}admin@example.com`,
        phone: `+9195${Math.floor(10000000 + Math.random() * 90000000)}`,
        passwordHash,
        role: 'STORE_OWNER',
        isActive: true,
      },
    });
    adminToken = generateAccessToken(adminUser);

    // 2. Customer User
    customerUser = await prisma.user.create({
      data: {
        name: `${PREFIX}Customer`,
        email: `${PREFIX.toLowerCase()}customer@example.com`,
        phone: `+9195${Math.floor(10000000 + Math.random() * 90000000)}`,
        passwordHash,
        role: 'CUSTOMER',
        isActive: true,
      },
    });
    customerToken = generateAccessToken(customerUser);

    // 3. Delivery Partner A
    const phoneA = `+9195${Math.floor(10000000 + Math.random() * 90000000)}`;
    partnerA = await prisma.deliveryPartner.create({
      data: {
        name: `${PREFIX}PartnerA`,
        phone: phoneA,
        code: `DP-A-${Date.now().toString().slice(-4)}`,
        vehicleType: 'BIKE',
        vehicleNumber: 'MH-02-AZ-1111',
        zone: 'North Zone',
        kycStatus: 'APPROVED',
        cashInHandPaise: 0,
        isOnline: true,
        isActive: true,
        pinHash,
      },
    });
    partnerUserA = await prisma.user.create({
      data: {
        name: partnerA.name,
        phone: phoneA,
        passwordHash: pinHash,
        role: 'DELIVERY_PARTNER',
        isActive: true,
      },
    });
    tokenPartnerA = generateAccessToken(partnerUserA);

    // 4. Delivery Partner B
    const phoneB = `+9195${Math.floor(10000000 + Math.random() * 90000000)}`;
    partnerB = await prisma.deliveryPartner.create({
      data: {
        name: `${PREFIX}PartnerB`,
        phone: phoneB,
        code: `DP-B-${Date.now().toString().slice(-4)}`,
        vehicleType: 'EV_SCOOTER',
        vehicleNumber: 'MH-02-AZ-2222',
        zone: 'South Zone',
        kycStatus: 'APPROVED',
        cashInHandPaise: 0,
        isOnline: true,
        isActive: true,
        pinHash,
      },
    });
    partnerUserB = await prisma.user.create({
      data: {
        name: partnerB.name,
        phone: phoneB,
        passwordHash: pinHash,
        role: 'DELIVERY_PARTNER',
        isActive: true,
      },
    });
    tokenPartnerB = generateAccessToken(partnerUserB);

    // 5. Test Orders (COD)
    testOrderA = await prisma.order.create({
      data: {
        orderNumber: `ORD-${Date.now()}-A`,
        customerId: customerUser.id,
        status: 'PACKED',
        paymentStatus: 'PENDING',
        paymentMethod: 'COD',
        subtotalPaise: 150000,
        gstPaise: 27000,
        totalPaise: 150000,
        shippingAddressSnapshot: {
          line1: '101, Test Street',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400001',
        },
      },
    });

    testOrderB = await prisma.order.create({
      data: {
        orderNumber: `ORD-${Date.now()}-B`,
        customerId: customerUser.id,
        status: 'PACKED',
        paymentStatus: 'PENDING',
        paymentMethod: 'COD',
        subtotalPaise: 80000,
        gstPaise: 14400,
        totalPaise: 80000,
        shippingAddressSnapshot: {
          line1: '202, Marine Drive',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400020',
        },
      },
    });
  });

  after(async () => {
    // Cleanup created records
    try {
      await prisma.deliveryEarning.deleteMany({
        where: { deliveryPartnerId: { in: [partnerA.id, partnerB.id] } },
      });
      await prisma.deliveryRemittance.deleteMany({
        where: { deliveryPartnerId: { in: [partnerA.id, partnerB.id] } },
      });
      await prisma.deliveryHistory.deleteMany({
        where: {
          assignment: { deliveryPartnerId: { in: [partnerA.id, partnerB.id] } },
        },
      });
      await prisma.deliveryAssignment.deleteMany({
        where: { deliveryPartnerId: { in: [partnerA.id, partnerB.id] } },
      });
      await prisma.orderStatusHistory.deleteMany({
        where: { orderId: { in: [testOrderA.id, testOrderB.id] } },
      });
      await prisma.order.deleteMany({
        where: { id: { in: [testOrderA.id, testOrderB.id] } },
      });
      await prisma.deliveryPartner.deleteMany({
        where: { id: { in: [partnerA.id, partnerB.id] } },
      });
      await prisma.user.deleteMany({
        where: {
          id: {
            in: [adminUser.id, customerUser.id, partnerUserA.id, partnerUserB.id],
          },
        },
      });
    } catch (e) {
      // Ignored during cleanup
    }
  });

  // =========================================================================
  // TEST 1: State Machine Transitions (assign, accept, reject, reassign, pickup, out_for_delivery, fail, reassign, delivered)
  // =========================================================================
  test('1. Delivery State Machine: assign -> accept -> reject -> reassign -> pickup -> out_for_delivery -> fail -> reassign -> delivered', async () => {
    // Step 1: Admin assigns Partner A
    const assignRes1 = await request(app)
      .post(`/api/v1/admin/orders/${testOrderA.id}/assign-partner`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ deliveryPartnerId: partnerA.id });

    assert.equal(assignRes1.status, 200);
    assert.equal(assignRes1.body.data.assignment.status, 'ASSIGNED');
    const assignmentId = assignRes1.body.data.assignment.id;

    // Check order status advanced to DISPATCHED
    const orderCheck1 = await prisma.order.findUnique({ where: { id: testOrderA.id } });
    assert.equal(orderCheck1.status, 'DISPATCHED');
    assert.equal(orderCheck1.deliveryPartnerId, partnerA.id);

    // Step 2: Partner A accepts assignment
    const acceptRes = await request(app)
      .post(`/api/v1/delivery/orders/${assignmentId}/accept`)
      .set('Authorization', `Bearer ${tokenPartnerA}`);

    assert.equal(acceptRes.status, 200);
    assert.equal(acceptRes.body.data.status, 'ACCEPTED');

    // Step 3: Partner A rejects assignment with reason
    const rejectRes = await request(app)
      .post(`/api/v1/delivery/orders/${assignmentId}/reject`)
      .set('Authorization', `Bearer ${tokenPartnerA}`)
      .send({ reason: 'Vehicle puncture' });

    assert.equal(rejectRes.status, 200);

    // Verify order reverted to PACKED and deliveryPartnerId cleared
    const orderCheck2 = await prisma.order.findUnique({ where: { id: testOrderA.id } });
    assert.equal(orderCheck2.status, 'PACKED');
    assert.equal(orderCheck2.deliveryPartnerId, null);

    // Step 4: Admin reassigns order to Partner A
    const assignRes2 = await request(app)
      .post(`/api/v1/admin/orders/${testOrderA.id}/assign-partner`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ deliveryPartnerId: partnerA.id });

    assert.equal(assignRes2.status, 200);
    const newAssignmentId = assignRes2.body.data.assignment.id;

    // Accept again
    await request(app)
      .post(`/api/v1/delivery/orders/${newAssignmentId}/accept`)
      .set('Authorization', `Bearer ${tokenPartnerA}`);

    // Step 5: Partner A picks up the order
    const pickupRes = await request(app)
      .post(`/api/v1/delivery/orders/${newAssignmentId}/pickup`)
      .set('Authorization', `Bearer ${tokenPartnerA}`);

    assert.equal(pickupRes.status, 200);
    assert.equal(pickupRes.body.data.status, 'IN_TRANSIT');

    // Step 6: Partner A marks Out for Delivery (generates OTP)
    const outRes = await request(app)
      .post(`/api/v1/delivery/orders/${newAssignmentId}/out-for-delivery`)
      .set('Authorization', `Bearer ${tokenPartnerA}`);

    assert.equal(outRes.status, 200);
    assert.equal(outRes.body.data.status, 'OUT_FOR_DELIVERY');

    // Verify order has deliveryOtp populated and status OUT_FOR_DELIVERY
    const orderCheck3 = await prisma.order.findUnique({ where: { id: testOrderA.id } });
    assert.equal(orderCheck3.status, 'OUT_FOR_DELIVERY');
    assert.ok(orderCheck3.deliveryOtp);
    const validOtp = orderCheck3.deliveryOtp;

    // Step 7: Partner records delivery failure
    const failRes = await request(app)
      .post(`/api/v1/delivery/orders/${newAssignmentId}/fail`)
      .set('Authorization', `Bearer ${tokenPartnerA}`)
      .send({
        reason: 'CUSTOMER_UNAVAILABLE',
        notes: 'Door locked, phone unanswered',
        rescheduleDate: new Date(Date.now() + 86400000).toISOString(),
      });

    assert.equal(failRes.status, 200);
    assert.equal(failRes.body.data.status, 'FAILED');

    // Order status should be DELIVERY_FAILED
    const orderCheck4 = await prisma.order.findUnique({ where: { id: testOrderA.id } });
    assert.equal(orderCheck4.status, 'DELIVERY_FAILED');

    // Step 8: Reassign / Re-attempt and Mark Out for Delivery again
    await request(app)
      .post(`/api/v1/admin/orders/${testOrderA.id}/assign-partner`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ deliveryPartnerId: partnerA.id });

    await request(app)
      .post(`/api/v1/delivery/orders/${newAssignmentId}/out-for-delivery`)
      .set('Authorization', `Bearer ${tokenPartnerA}`);

    // Fetch the regenerated delivery OTP
    const reattemptOrder = await prisma.order.findUnique({ where: { id: testOrderA.id } });
    const freshOtp = reattemptOrder.deliveryOtp || '4829';

    // Step 9: Complete Delivery with valid OTP
    const completeRes = await request(app)
      .post(`/api/v1/delivery/orders/${newAssignmentId}/complete`)
      .set('Authorization', `Bearer ${tokenPartnerA}`)
      .send({ otp: freshOtp });

    assert.equal(completeRes.status, 200);
    assert.equal(completeRes.body.data.status, 'DELIVERED');

    // Verify order status is DELIVERED and paymentStatus is PAID
    const orderFinal = await prisma.order.findUnique({ where: { id: testOrderA.id } });
    assert.equal(orderFinal.status, 'DELIVERED');
    assert.equal(orderFinal.paymentStatus, 'PAID');
    assert.ok(orderFinal.deliveredAt);
  });

  // =========================================================================
  // TEST 2: Wrong OTP Limits & Lockout
  // =========================================================================
  test('2. Wrong OTP Limits: max 5 attempts with decrementing count and HTTP 423 lockout on 6th attempt', async () => {
    // Assign testOrderB to Partner B
    const assignRes = await request(app)
      .post(`/api/v1/admin/orders/${testOrderB.id}/assign-partner`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ deliveryPartnerId: partnerB.id });

    const assignmentId = assignRes.body.data.assignment.id;

    // Advance to OUT_FOR_DELIVERY
    await request(app)
      .post(`/api/v1/delivery/orders/${assignmentId}/accept`)
      .set('Authorization', `Bearer ${tokenPartnerB}`);

    await request(app)
      .post(`/api/v1/delivery/orders/${assignmentId}/out-for-delivery`)
      .set('Authorization', `Bearer ${tokenPartnerB}`);

    // Attempt 1 to 5 with invalid OTP
    for (let i = 1; i <= 5; i++) {
      const wrongRes = await request(app)
        .post(`/api/v1/delivery/orders/${assignmentId}/complete`)
        .set('Authorization', `Bearer ${tokenPartnerB}`)
        .send({ otp: '0000' });

      assert.equal(wrongRes.status, 400);
      const remainingExpected = 5 - i;
      assert.ok(
        wrongRes.body.message.includes(`${remainingExpected} attempts remaining`),
        `Expected attempt ${i} to report ${remainingExpected} remaining, got: ${wrongRes.body.message}`
      );
    }

    // 6th Attempt: Locked out with HTTP 423
    const lockedRes = await request(app)
      .post(`/api/v1/delivery/orders/${assignmentId}/complete`)
      .set('Authorization', `Bearer ${tokenPartnerB}`)
      .send({ otp: '0000' });

    assert.equal(lockedRes.status, 423);
    assert.ok(
      lockedRes.body.message.includes('Too many invalid OTP attempts') ||
      lockedRes.body.message.includes('locked'),
      `Expected locked message, got: ${lockedRes.body.message}`
    );
  });

  // =========================================================================
  // TEST 3: Partner IDOR Protection
  // =========================================================================
  test('3. Partner IDOR: Partner A cannot read or modify assignments owned by Partner B', async () => {
    // Find Partner B's active assignment
    const assignmentB = await prisma.deliveryAssignment.findFirst({
      where: { deliveryPartnerId: partnerB.id },
    });
    assert.ok(assignmentB);

    // Partner A attempts to read Partner B's assignment -> 403 Forbidden
    const getRes = await request(app)
      .get(`/api/v1/delivery/orders/${assignmentB.id}`)
      .set('Authorization', `Bearer ${tokenPartnerA}`);

    assert.equal(getRes.status, 403);
    assert.ok(getRes.body.message.includes('Forbidden') || getRes.body.message.includes('authorized'));

    // Partner A attempts to complete Partner B's assignment -> 403 Forbidden
    const completeRes = await request(app)
      .post(`/api/v1/delivery/orders/${assignmentB.id}/complete`)
      .set('Authorization', `Bearer ${tokenPartnerA}`)
      .send({ otp: '4829' });

    assert.equal(completeRes.status, 403);
  });

  // =========================================================================
  // TEST 4: COD Collection, Cash in Hand & Remittance Math
  // =========================================================================
  test('4. COD Math: Cash-in-hand increment on COD delivery and decrease on admin remittance', async () => {
    // Partner A started with 0 cash, and testOrderA (150000 paise COD) was completed in Test 1.
    // Verify cashInHandPaise is 150000.
    const partnerAfterDelivery = await prisma.deliveryPartner.findUnique({
      where: { id: partnerA.id },
    });
    assert.equal(
      partnerAfterDelivery.cashInHandPaise,
      150000,
      'Partner cash-in-hand must equal order total COD amount after delivery'
    );

    // Admin records a partial remittance of 50000 paise (₹500)
    const remitRes = await request(app)
      .post(`/api/v1/admin/delivery-partners/${partnerA.id}/remittance`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        amountPaise: 50000,
        reference: `REMIT-${Date.now()}`,
        notes: 'Handover at hub counter',
      });

    assert.equal(remitRes.status, 201);
    assert.equal(remitRes.body.data.cashInHandPaise, 100000);

    // Verify in database
    const partnerAfterRemit = await prisma.deliveryPartner.findUnique({
      where: { id: partnerA.id },
    });
    assert.equal(partnerAfterRemit.cashInHandPaise, 100000);

    // Admin checks COD Cash Matrix
    const matrixRes = await request(app)
      .get('/api/v1/admin/delivery/cod-matrix')
      .set('Authorization', `Bearer ${adminToken}`);

    assert.equal(matrixRes.status, 200);
    assert.ok(matrixRes.body.data.totalCashInHandPaise >= 100000);
    assert.ok(matrixRes.body.data.totalRemittedPaise >= 50000);
  });

  // =========================================================================
  // TEST 5: Delivery Earnings Math
  // =========================================================================
  test('5. Earnings Math: Base pay + bonus recorded and aggregated in Partner Dashboard', async () => {
    // Check delivery earning record for Partner A's completed delivery
    const earning = await prisma.deliveryEarning.findFirst({
      where: { deliveryPartnerId: partnerA.id, orderId: testOrderA.id },
    });

    assert.ok(earning, 'Delivery earning record must exist');
    assert.equal(earning.basePayPaise, 5000, 'Base pay should be 5000 paise (₹50)');
    assert.equal(earning.bonusPaise, 1500, 'Bonus should be 1500 paise (₹15)');
    assert.equal(earning.amountPaise, 6500, 'Total pay should be 6500 paise (₹65)');

    // Partner A checks dashboard
    const dashRes = await request(app)
      .get('/api/v1/delivery/dashboard')
      .set('Authorization', `Bearer ${tokenPartnerA}`);

    assert.equal(dashRes.status, 200);
    assert.ok(dashRes.body.data.todayEarningsPaise >= 6500);
    assert.ok(dashRes.body.data.weeklyEarningsPaise >= 6500);
    assert.equal(dashRes.body.data.todayDeliveries >= 1, true);
    assert.equal(dashRes.body.data.partner.id, partnerA.id);
  });
});
