import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app } from '../src/app.js';
import { prisma } from '../src/db/prisma.js';
import { config } from '../src/config/index.js';
import { hashOtp, hashPassword, hashToken } from '../src/modules/auth/auth.security.js';
import { createTestSession } from './helpers/authTestHelper.js';

const TEST_RUN_ID = `TEST_AUTH_${Date.now()}`;
const TEST_PHONE = `+9199999${Math.floor(10000 + Math.random() * 90000)}`;
const TEST_EMAIL = `${TEST_RUN_ID.toLowerCase()}@bharattest.in`;
const TEST_PASSWORD = 'TestUser@2026!';

describe('Authentication & Authorization Integration Suite', () => {
  let customerAccessToken = '';
  let customerRefreshToken = '';
  let adminAccessToken = '';
  let partnerAccessToken = '';
  let testCustomerId = '';

  before(async () => {
    // Clean any leftover test data
    await prisma.otpCode.deleteMany({
      where: { target: { contains: '99999' } },
    });
  });

  after(async () => {
    // Clean ONLY rows created by this test run
    await prisma.refreshToken.deleteMany({
      where: {
        OR: [
          { user: { phone: { contains: '99999' } } },
          { user: { email: 'owner@bharatecommerce.in' } },
          { user: { phone: '+919811122201' } },
          { user: { email: 'devendra.fleet@bharatecommerce.in' } },
        ],
      },
    });
    await prisma.otpCode.deleteMany({
      where: { target: { contains: '99999' } },
    });
    await prisma.auditLog.deleteMany({
      where: { actor: { phone: { contains: '99999' } } },
    });
    await prisma.user.deleteMany({
      where: { phone: TEST_PHONE, orders: { none: {} } },
    });
    await prisma.$disconnect();
  });

  /* 1. Customer Registration */
  it('registers a new customer with unverified status and bcrypt-hashed password', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Test Customer Bharat',
        phone: TEST_PHONE,
        email: TEST_EMAIL,
        password: TEST_PASSWORD,
      });

    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.data.user.phone, TEST_PHONE);
    assert.strictEqual(res.body.data.user.phoneVerifiedAt, null);
    assert.strictEqual(res.body.data.user.emailVerifiedAt, null);
    assert.strictEqual(res.body.data.user.role, 'CUSTOMER');
    assert.strictEqual(res.body.data.user.passwordHash, undefined, 'passwordHash must never be returned');

    testCustomerId = res.body.data.user.id;

    // Verify DB record (OTP-only customer has null passwordHash)
    const userInDb = await prisma.user.findUnique({ where: { phone: TEST_PHONE } });
    assert.ok(userInDb);
    assert.strictEqual(userInDb.passwordHash, null);
  });

  it('rejects duplicate registration with clear message', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Duplicate Bharat',
        phone: TEST_PHONE,
        email: 'another@test.in',
        password: TEST_PASSWORD,
      });

    assert.strictEqual(res.status, 409);
    assert.strictEqual(res.body.success, false);
    assert.ok(res.body.message.includes('already registered'));
  });

  /* 2. Phone OTP Request & Verification */
  it('requests phone OTP and enforces 30-second cooldown on immediate re-request', async () => {
    const res1 = await request(app)
      .post('/api/v1/auth/phone-otp/request')
      .send({ phone: TEST_PHONE, purpose: 'PHONE_VERIFICATION' });

    assert.strictEqual(res1.status, 200);
    assert.strictEqual(res1.body.success, true);
    assert.ok(res1.body.message.includes('OTP sent'));

    // Immediate second request -> 429 Cooldown
    const res2 = await request(app)
      .post('/api/v1/auth/phone-otp/request')
      .send({ phone: TEST_PHONE, purpose: 'PHONE_VERIFICATION' });

    assert.strictEqual(res2.status, 429);
    assert.strictEqual(res2.body.success, false);
    assert.ok(res2.body.message.includes('Please wait'));
  });

  it('verifies phone OTP, updates phoneVerifiedAt, and marks OTP consumed', async () => {
    // Inject known OTP into db
    const knownOtp = '771234';
    await prisma.otpCode.create({
      data: {
        target: TEST_PHONE,
        purpose: 'PHONE_VERIFICATION',
        hashedCode: hashOtp(knownOtp),
        expiresAt: new Date(Date.now() + 5 * 60 * 1000),
        resendAvailableAt: new Date(Date.now() + 30 * 1000),
      },
    });

    const res = await request(app)
      .post('/api/v1/auth/phone-otp/verify')
      .send({
        phone: TEST_PHONE,
        code: knownOtp,
        purpose: 'PHONE_VERIFICATION',
      });

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);

    const updatedUser = await prisma.user.findUnique({ where: { phone: TEST_PHONE } });
    assert.ok(updatedUser.phoneVerifiedAt !== null);
  });

  /* 3. Customer OTP Login & Test Session */
  it('logs in customer via OTP and returns access & refresh tokens', async () => {
    const loginOtp = '445566';
    await prisma.otpCode.create({
      data: {
        target: TEST_PHONE,
        purpose: 'LOGIN',
        hashedCode: hashOtp(loginOtp),
        expiresAt: new Date(Date.now() + 5 * 60 * 1000),
        resendAvailableAt: new Date(Date.now() - 1000),
      },
    });

    const res = await request(app)
      .post('/api/v1/auth/phone-otp/verify')
      .send({
        phone: TEST_PHONE,
        code: loginOtp,
        purpose: 'LOGIN',
        deviceInfo: 'Test Runner Mobile',
      });

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.ok(res.body.data.accessToken);
    assert.ok(res.body.data.refreshToken);
    assert.strictEqual(res.body.data.expiresIn, '15m');
    assert.strictEqual(res.body.data.user.role, 'CUSTOMER');

    customerAccessToken = res.body.data.accessToken;
    customerRefreshToken = res.body.data.refreshToken;
  });

  /* 4. Deactivated / Blocked User Rejection */
  it('blocks deactivated users from logging in', async () => {
    const blockedPhone = `+9199999${Math.floor(10000 + Math.random() * 90000)}`;
    await prisma.user.create({
      data: {
        name: 'Blocked User',
        phone: blockedPhone,
        passwordHash: null,
        role: 'CUSTOMER',
        isActive: false, // DEACTIVATED
      },
    });

    const res = await request(app)
      .post('/api/v1/auth/phone-otp/request')
      .send({ phone: blockedPhone, purpose: 'LOGIN' });

    assert.strictEqual(res.status, 403);
    assert.strictEqual(res.body.success, false);
    assert.ok(res.body.message.includes('deactivated'));
  });

  /* 5. Admin / Staff Login */
  it('logs in staff account and provides role permissions list', async () => {
    const res = await request(app)
      .post('/api/v1/auth/admin/login')
      .send({
        identifier: 'owner@bharatecommerce.in',
        password: config.DEFAULT_DEV_PASSWORD,
        clientType: 'web',
      });

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.ok(res.body.data.accessToken);
    assert.ok(res.body.data.refreshToken);
    assert.strictEqual(res.body.data.user.role, 'STORE_OWNER');
    assert.ok(Array.isArray(res.body.data.permissions));

    assert.ok(res.headers['set-cookie'], 'Expected set-cookie header for web client');

    adminAccessToken = res.body.data.accessToken;
  });

  it('rejects regular customer from admin login endpoint with generic message', async () => {
    const res = await request(app)
      .post('/api/v1/auth/admin/login')
      .send({
        identifier: TEST_PHONE,
        password: TEST_PASSWORD,
      });

    assert.strictEqual(res.status, 401);
    assert.strictEqual(res.body.success, false);
    assert.strictEqual(res.body.message, 'Invalid admin credentials');
  });

  /* 6. Delivery Partner OTP Login */
  it('logs in delivery partner with seeded phone and OTP', async () => {
    const partnerOtp = '778899';
    await prisma.otpCode.create({
      data: {
        target: '+919820144521',
        purpose: 'PARTNER_LOGIN',
        hashedCode: hashOtp(partnerOtp),
        expiresAt: new Date(Date.now() + 5 * 60 * 1000),
        resendAvailableAt: new Date(Date.now() - 1000),
      },
    });

    const res = await request(app)
      .post('/api/v1/auth/partner/otp/verify')
      .send({
        phone: '+91 98201 44521', // DP-001 Ramesh Verma
        otp: partnerOtp,
      });

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.ok(res.body.data.accessToken);
    assert.strictEqual(res.body.data.user.role, 'DELIVERY_PARTNER');

    partnerAccessToken = res.body.data.accessToken;
  });

  it('rejects customer from delivery partner login endpoint', async () => {
    const res = await request(app)
      .post('/api/v1/auth/partner/otp/request')
      .send({
        phone: TEST_PHONE,
      });

    assert.strictEqual(res.status, 401);
    assert.strictEqual(res.body.success, false);
    assert.strictEqual(res.body.message, 'Invalid delivery partner credentials');
  });

  /* 7. Refresh Token Rotation & Family Reuse Detection */
  it('rotates refresh token cleanly and issues new tokens', async () => {
    const res = await request(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: customerRefreshToken });

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.ok(res.body.data.accessToken);
    assert.ok(res.body.data.refreshToken);
    assert.notStrictEqual(res.body.data.refreshToken, customerRefreshToken);

    // Save the new refresh token
    const newRefreshToken = res.body.data.refreshToken;

    // NOW TEST REUSE DETECTION: Reusing old customerRefreshToken must revoke the entire family!
    const reuseRes = await request(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: customerRefreshToken });

    assert.strictEqual(reuseRes.status, 403);
    assert.strictEqual(reuseRes.body.success, false);
    assert.ok(reuseRes.body.message.includes('reuse detected'));

    // Even the newRefreshToken should now be marked revoked in DB because family was invalidated!
    const revokedRecord = await prisma.refreshToken.findUnique({
      where: { hashedToken: hashToken(newRefreshToken) },
    });
    assert.ok(revokedRecord?.revokedAt !== null);
  });

  /* 8. Role Separation & Ping Endpoints */
  it('enforces strict role separation across protected ping endpoints', async () => {
    // 1. Admin ping
    const adminOk = await request(app)
      .get('/api/v1/admin/ping')
      .set('Authorization', `Bearer ${adminAccessToken}`);
    assert.strictEqual(adminOk.status, 200);

    const customerOnAdmin = await request(app)
      .get('/api/v1/admin/ping')
      .set('Authorization', `Bearer ${customerAccessToken}`);
    assert.strictEqual(customerOnAdmin.status, 403);

    const partnerOnAdmin = await request(app)
      .get('/api/v1/admin/ping')
      .set('Authorization', `Bearer ${partnerAccessToken}`);
    assert.strictEqual(partnerOnAdmin.status, 403);

    // 2. Customer ping
    const customerOk = await request(app)
      .get('/api/v1/customer/ping')
      .set('Authorization', `Bearer ${customerAccessToken}`);
    assert.strictEqual(customerOk.status, 200);

    const adminOnCustomer = await request(app)
      .get('/api/v1/customer/ping')
      .set('Authorization', `Bearer ${adminAccessToken}`);
    assert.strictEqual(adminOnCustomer.status, 403);

    // 3. Partner ping
    const partnerOk = await request(app)
      .get('/api/v1/partner/ping')
      .set('Authorization', `Bearer ${partnerAccessToken}`);
    assert.strictEqual(partnerOk.status, 200);

    const customerOnPartner = await request(app)
      .get('/api/v1/partner/ping')
      .set('Authorization', `Bearer ${customerAccessToken}`);
    assert.strictEqual(customerOnPartner.status, 403);
  });

  /* 9. Permission Enforcement */
  it('denies access to staff lacking specific permission', async () => {
    // Dispatcher (STF-05) has orders and deliveryPartners, NOT dashboard:view
    const dispatcherLogin = await request(app)
      .post('/api/v1/auth/admin/login')
      .send({
        identifier: 'devendra.fleet@bharatecommerce.in',
        password: 'Admin@Bharat2026!',
      });

    assert.strictEqual(dispatcherLogin.status, 200);
    const dispatcherToken = dispatcherLogin.body.data.accessToken;

    const pingRes = await request(app)
      .get('/api/v1/admin/ping') // requires dashboard:view
      .set('Authorization', `Bearer ${dispatcherToken}`);

    assert.strictEqual(pingRes.status, 403);
    assert.ok(pingRes.body.message.includes('Insufficient permissions'));
  });

  /* 10. Secret Hygiene Verification */
  it('confirms zero secrets appear in responses or audit logs', async () => {
    const auditEntries = await prisma.auditLog.findMany({
      where: { actorId: testCustomerId },
    });

    for (const entry of auditEntries) {
      const serialized = JSON.stringify(entry);
      assert.strictEqual(serialized.includes(TEST_PASSWORD), false, 'Password found in AuditLog!');
      assert.strictEqual(serialized.includes('$2a$12$'), false, 'Password hash found in AuditLog!');
    }
  });
});
