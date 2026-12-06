import test, { describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { app } from '../src/app.js';
import { prisma } from '../src/db/prisma.js';
import { hashOtp } from '../src/modules/auth/auth.security.js';
import { createTestSession } from './helpers/authTestHelper.js';

describe('Phase 12: Profile, Addresses & Serviceability Integration Tests', () => {
  const TEST_PREFIX = `TEST_P12_PROF_${Date.now()}_`;
  let customerAToken;
  let customerBToken;
  let customerAId;
  let customerBId;
  let customerAPhone;
  let customerBPhone;

  before(async () => {
    const passwordHash = await bcrypt.hash('TestPass123!', 10);

    // 1. Customer A
    customerAPhone = `+9198${Math.floor(10000000 + Math.random() * 90000000)}`;
    const custA = await prisma.user.create({
      data: {
        name: `${TEST_PREFIX}CustA`,
        email: `${TEST_PREFIX.toLowerCase()}a@test.com`,
        phone: customerAPhone,
        passwordHash,
        role: 'CUSTOMER',
        emailVerifiedAt: new Date(),
        phoneVerifiedAt: new Date(),
      },
    });
    customerAId = custA.id;

    // 2. Customer B
    customerBPhone = `+9198${Math.floor(10000000 + Math.random() * 90000000)}`;
    const custB = await prisma.user.create({
      data: {
        name: `${TEST_PREFIX}CustB`,
        email: `${TEST_PREFIX.toLowerCase()}b@test.com`,
        phone: customerBPhone,
        passwordHash,
        role: 'CUSTOMER',
      },
    });
    customerBId = custB.id;

    // Session A
    customerAToken = (await createTestSession(custA, 'customer')).accessToken;

    // Session B
    customerBToken = (await createTestSession(custB, 'customer')).accessToken;
  });

  after(async () => {
    // Teardown test records
    await prisma.address.deleteMany({ where: { userId: { in: [customerAId, customerBId] } } });
    await prisma.order.deleteMany({ where: { customerId: { in: [customerAId, customerBId] } } });
    await prisma.refreshToken.deleteMany({ where: { userId: { in: [customerAId, customerBId] } } });
    await prisma.otpCode.deleteMany({ where: { target: { contains: 'test.com' } } });
    await prisma.user.deleteMany({ where: { id: { in: [customerAId, customerBId] } } });
  });

  test('GET /api/v1/me/profile returns authenticated customer profile with verification flags', async () => {
    const res = await request(app)
      .get('/api/v1/me/profile')
      .set('Authorization', `Bearer ${customerAToken}`)
      .expect(200);

    assert.equal(res.body.success, true);
    assert.equal(res.body.data.id, customerAId);
    assert.equal(res.body.data.emailVerified, true);
    assert.equal(res.body.data.phoneVerified, true);
  });

  test('PATCH /api/v1/me/profile updates name, gender, and dateOfBirth', async () => {
    const res = await request(app)
      .patch('/api/v1/me/profile')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({
        name: 'Vedant Sharma',
        gender: 'Male',
        dateOfBirth: '1995-05-15',
      })
      .expect(200);

    assert.equal(res.body.data.name, 'Vedant Sharma');
    assert.equal(res.body.data.gender, 'Male');
    assert.ok(res.body.data.dateOfBirth);
  });

  test('PATCH /api/v1/me/profile resets emailVerified when email is changed', async () => {
    const newEmail = `${TEST_PREFIX.toLowerCase()}new_email@test.com`;

    const res = await request(app)
      .patch('/api/v1/me/profile')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ email: newEmail })
      .expect(200);

    assert.equal(res.body.data.email, newEmail);
    assert.equal(res.body.data.emailVerified, false);
    assert.equal(res.body.data.emailVerifiedAt, null);
  });

  test('PATCH /api/v1/me/profile requires OTP for phone change and updates after verification', async () => {
    const newPhone = `+9197${Math.floor(10000000 + Math.random() * 90000000)}`;

    // 1. Attempt phone change without OTP -> 400 with requiresOtp
    const failRes = await request(app)
      .patch('/api/v1/me/profile')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ phone: newPhone })
      .expect(400);

    assert.match(failRes.body.error?.message || failRes.body.message, /OTP verification/i);

    // 2. Request phone change OTP
    const otpRes = await request(app)
      .post('/api/v1/me/profile/phone-otp')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ newPhone })
      .expect(200);

    const devCode = otpRes.body.data.devCode;
    assert.ok(devCode);

    // 3. Provide valid OTP -> Success
    const successRes = await request(app)
      .patch('/api/v1/me/profile')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ phone: newPhone, phoneOtp: devCode })
      .expect(200);

    assert.equal(successRes.body.data.phone, newPhone);
    assert.equal(successRes.body.data.phoneVerified, true);
  });

  test('POST /api/v1/addresses validates 6-digit pincode and 10-digit phone', async () => {
    // Invalid pincode
    const badPinRes = await request(app)
      .post('/api/v1/addresses')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({
        fullName: 'Test User',
        phone: '9876543210',
        line1: '123 MG Road',
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: '5600', // 4 digits
      })
      .expect(400);

    assert.match(badPinRes.body.error?.message || badPinRes.body.message, /pincode/i);

    // Invalid phone
    const badPhoneRes = await request(app)
      .post('/api/v1/addresses')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({
        fullName: 'Test User',
        phone: '123', // 3 digits
        line1: '123 MG Road',
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: '560001',
      })
      .expect(400);

    assert.match(badPhoneRes.body.error?.message || badPhoneRes.body.message, /phone/i);
  });

  test('POST /api/v1/addresses establishes single default and enforces max 10 limit', async () => {
    // 1. Create first address -> automatically becomes default
    const addr1Res = await request(app)
      .post('/api/v1/addresses')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({
        fullName: 'Home Address',
        phone: '9876543210',
        line1: 'Flat 101, Lake View',
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: '560001',
      })
      .expect(201);

    assert.equal(addr1Res.body.data.isDefault, true);

    // 2. Create second address with isDefault: true -> unseats first
    const addr2Res = await request(app)
      .post('/api/v1/addresses')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({
        fullName: 'Office Address',
        phone: '9876543210',
        line1: 'Prestige Tech Park',
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: '560103',
        isDefault: true,
      })
      .expect(201);

    assert.equal(addr2Res.body.data.isDefault, true);

    // Check list: addr2 is default, addr1 is not
    const listRes = await request(app)
      .get('/api/v1/addresses')
      .set('Authorization', `Bearer ${customerAToken}`)
      .expect(200);

    const defaultAddresses = listRes.body.data.filter((a) => a.isDefault);
    assert.equal(defaultAddresses.length, 1);
    assert.equal(defaultAddresses[0].id, addr2Res.body.data.id);

    // 3. Fill up to 10 addresses
    for (let i = listRes.body.data.length; i < 10; i++) {
      await request(app)
        .post('/api/v1/addresses')
        .set('Authorization', `Bearer ${customerAToken}`)
        .send({
          fullName: `Address ${i + 1}`,
          phone: '9876543210',
          line1: `Street ${i + 1}`,
          city: 'Bengaluru',
          state: 'Karnataka',
          pincode: '560001',
        })
        .expect(201);
    }

    // 4. 11th address should fail with 400
    const limitRes = await request(app)
      .post('/api/v1/addresses')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({
        fullName: '11th Address',
        phone: '9876543210',
        line1: 'Extra Line',
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: '560001',
      })
      .expect(400);

    assert.match(limitRes.body.message, /limit of 10/i);
  });

  test('IDOR protection: customer B cannot read, update, or delete customer A address', async () => {
    // Get customer A's address
    const aAddresses = await request(app)
      .get('/api/v1/addresses')
      .set('Authorization', `Bearer ${customerAToken}`)
      .expect(200);

    const targetAddressId = aAddresses.body.data[0].id;

    // Customer B attempts to update A's address -> 403 Forbidden
    await request(app)
      .put(`/api/v1/addresses/${targetAddressId}`)
      .set('Authorization', `Bearer ${customerBToken}`)
      .send({ fullName: 'Malicious Overwrite' })
      .expect(403);

    // Customer B attempts to delete A's address -> 403 Forbidden
    await request(app)
      .delete(`/api/v1/addresses/${targetAddressId}`)
      .set('Authorization', `Bearer ${customerBToken}`)
      .expect(403);

    // Customer B attempts to set default on A's address -> 403 Forbidden
    await request(app)
      .patch(`/api/v1/addresses/${targetAddressId}/default`)
      .set('Authorization', `Bearer ${customerBToken}`)
      .expect(403);
  });

  test('DELETE /api/v1/addresses/:id soft-deletes and re-assigns default if deleted address was default', async () => {
    const listRes = await request(app)
      .get('/api/v1/addresses')
      .set('Authorization', `Bearer ${customerAToken}`)
      .expect(200);

    const defaultAddr = listRes.body.data.find((a) => a.isDefault);
    assert.ok(defaultAddr);

    // Delete default address
    await request(app)
      .delete(`/api/v1/addresses/${defaultAddr.id}`)
      .set('Authorization', `Bearer ${customerAToken}`)
      .expect(200);

    // Verify soft delete in DB
    const dbRecord = await prisma.address.findUnique({ where: { id: defaultAddr.id } });
    assert.ok(dbRecord.deletedAt);
    assert.equal(dbRecord.isDefault, false);

    // Verify remaining addresses have exactly 1 default
    const newListRes = await request(app)
      .get('/api/v1/addresses')
      .set('Authorization', `Bearer ${customerAToken}`)
      .expect(200);

    const remainingDefaults = newListRes.body.data.filter((a) => a.isDefault);
    assert.equal(remainingDefaults.length, 1);
  });

  test('GET /api/v1/serviceability returns delivery rules for pincode', async () => {
    // 1. Serviceable Metro pincode
    const metroRes = await request(app)
      .get('/api/v1/serviceability?pincode=560001')
      .expect(200);

    assert.equal(metroRes.body.data.serviceable, true);
    assert.equal(metroRes.body.data.pincode, '560001');
    assert.ok(metroRes.body.data.standardDeliveryFeePaise >= 0);
    assert.ok(metroRes.body.data.deliveryTimePromise);

    // 2. Invalid pincode format (5 digits)
    await request(app)
      .get('/api/v1/serviceability?pincode=56000')
      .expect(400);
  });

  test('POST /api/v1/me/delete-account is blocked when customer has active undelivered order', async () => {
    // 1. Create active order for Customer A
    const activeOrder = await prisma.order.create({
      data: {
        orderNumber: `ORD_TEST_ACT_${Date.now()}`,
        customerId: customerAId,
        status: 'CONFIRMED',
        paymentStatus: 'PENDING',
        paymentMethod: 'COD',
        subtotalPaise: 50000,
        gstPaise: 2500,
        totalPaise: 50000,
        shippingAddressSnapshot: { city: 'Bengaluru', pincode: '560001' },
      },
    });

    try {
      const currentUser = await prisma.user.findUnique({ where: { id: customerAId } });
      const delOtp = '519283';
      await prisma.otpCode.create({
        data: {
          target: currentUser.phone,
          purpose: 'ACCOUNT_DELETION',
          hashedCode: hashOtp(delOtp),
          expiresAt: new Date(Date.now() + 300000),
          resendAvailableAt: new Date(Date.now() - 1000),
        },
      });

      // 2. Attempt account deletion -> should be blocked
      const blockRes = await request(app)
        .post('/api/v1/me/delete-account')
        .set('Authorization', `Bearer ${customerAToken}`)
        .send({ otp: delOtp })
        .expect(400);

      assert.match(blockRes.body.message, /active undelivered orders/i);
    } finally {
      // Clean up order
      await prisma.order.delete({ where: { id: activeOrder.id } });
    }
  });

  test('POST /api/v1/me/delete-account soft-deletes and anonymizes user without active orders', async () => {
    const currentUser = await prisma.user.findUnique({ where: { id: customerAId } });
    const delOtp = '629384';
    await prisma.otpCode.create({
      data: {
        target: currentUser.phone,
        purpose: 'ACCOUNT_DELETION',
        hashedCode: hashOtp(delOtp),
        expiresAt: new Date(Date.now() + 300000),
        resendAvailableAt: new Date(Date.now() - 1000),
      },
    });

    const delRes = await request(app)
      .post('/api/v1/me/delete-account')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ otp: delOtp })
      .expect(200);

    assert.equal(delRes.body.success, true);

    // Verify DB user is anonymized
    const anonUser = await prisma.user.findUnique({ where: { id: customerAId } });
    assert.equal(anonUser.name, 'Deleted User');
    assert.equal(anonUser.isActive, false);
    assert.equal(anonUser.isAnonymized, true);
    assert.ok(anonUser.deletedAt);
    assert.match(anonUser.phone, /^\+910000000000_/);
  });
});
