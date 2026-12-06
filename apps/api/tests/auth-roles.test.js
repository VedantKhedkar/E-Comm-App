import test, { describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app } from '../src/app.js';
import { prisma } from '../src/db/prisma.js';
import { config } from '../src/config/index.js';
import { hashPassword, hashOtp } from '../src/modules/auth/auth.security.js';
import { setSmsProvider } from '../src/modules/auth/providers/sms.provider.js';
import { createTestSession } from './helpers/authTestHelper.js';

describe('Role-Based OTP Auth & Isolation Tests', () => {
  const PREFIX = `AUTH_ROLES_${Date.now()}`;
  const customerPhone = `+9198${Math.floor(10000000 + Math.random() * 89999999)}`;
  const customerEmail = `${PREFIX.toLowerCase()}_cust@example.com`;
  const partnerPhone = `+9197${Math.floor(10000000 + Math.random() * 89999999)}`;
  const partnerEmail = `${PREFIX.toLowerCase()}_partner@example.com`;
  const staffPhone = `+9196${Math.floor(10000000 + Math.random() * 89999999)}`;
  const staffEmail = `${PREFIX.toLowerCase()}_staff@example.com`;
  const staffPassword = config.DEFAULT_DEV_PASSWORD || 'TestStaffPass@2026!';

  let customerUser;
  let partnerUser;
  let partnerProfile;
  let staffUser;
  let capturedOtps = [];

  before(async () => {
    setSmsProvider({
      async sendOtp(phone, otp, purpose) {
        capturedOtps.push({ phone, otp, purpose });
        return { success: true };
      },
    });

    const custRole = await prisma.role.findUnique({ where: { slug: 'customer' } });
    const staffRole = await prisma.role.findUnique({ where: { slug: 'owner' } });

    customerUser = await prisma.user.create({
      data: {
        name: `${PREFIX} Customer`,
        phone: customerPhone,
        email: customerEmail,
        passwordHash: null,
        role: 'CUSTOMER',
        roleId: custRole?.id,
        isActive: true,
        phoneVerifiedAt: new Date(),
      },
    });

    partnerUser = await prisma.user.create({
      data: {
        name: `${PREFIX} Partner`,
        phone: partnerPhone,
        email: partnerEmail,
        passwordHash: null,
        role: 'DELIVERY_PARTNER',
        isActive: true,
        phoneVerifiedAt: new Date(),
      },
    });

    partnerProfile = await prisma.deliveryPartner.create({
      data: {
        code: `DP-TEST-${Date.now().toString().slice(-4)}`,
        name: `${PREFIX} Partner`,
        phone: partnerPhone,
        email: partnerEmail,
        isActive: true,
      },
    });

    staffUser = await prisma.user.create({
      data: {
        name: `${PREFIX} Staff`,
        phone: staffPhone,
        email: staffEmail,
        passwordHash: await hashPassword(staffPassword),
        role: 'STORE_OWNER',
        roleId: staffRole?.id,
        isActive: true,
        phoneVerifiedAt: new Date(),
      },
    });
  });

  after(async () => {
    await prisma.otpCode.deleteMany({
      where: { target: { in: [customerPhone, partnerPhone, staffPhone] } },
    });
    await prisma.refreshToken.deleteMany({
      where: { userId: { in: [customerUser.id, partnerUser.id, staffUser.id] } },
    });
    await prisma.deliveryPartner.deleteMany({ where: { id: partnerProfile.id } });
    await prisma.user.deleteMany({
      where: { id: { in: [customerUser.id, partnerUser.id, staffUser.id] } },
    });
  });

  test('1. Role matrix: each login flow accepts only its own role and returns identical generic failure for others', async () => {
    // A. Customer OTP flow
    const custOk = await request(app)
      .post('/api/v1/auth/phone-otp/request')
      .send({ phone: customerPhone, purpose: 'LOGIN' });
    assert.equal(custOk.status, 200);

    const partnerOnCust = await request(app)
      .post('/api/v1/auth/phone-otp/request')
      .send({ phone: partnerPhone, purpose: 'LOGIN' });
    const staffOnCust = await request(app)
      .post('/api/v1/auth/phone-otp/request')
      .send({ phone: staffPhone, purpose: 'LOGIN' });

    assert.equal(partnerOnCust.status, 401);
    assert.equal(staffOnCust.status, 401);
    assert.equal(partnerOnCust.body.message, staffOnCust.body.message);

    // Unregistered phone on customer login -> clear register prompt
    const unregRes = await request(app)
      .post('/api/v1/auth/phone-otp/request')
      .send({ phone: '+919999900000', purpose: 'LOGIN' });
    assert.equal(unregRes.status, 404);
    assert.match(unregRes.body.message, /No account found, please register/i);

    // B. Partner OTP flow
    const partnerOk = await request(app)
      .post('/api/v1/auth/partner/otp/request')
      .send({ phone: partnerPhone });
    assert.equal(partnerOk.status, 200);

    const custOnPartner = await request(app)
      .post('/api/v1/auth/partner/otp/request')
      .send({ phone: customerPhone });
    const staffOnPartner = await request(app)
      .post('/api/v1/auth/partner/otp/request')
      .send({ phone: staffPhone });

    assert.equal(custOnPartner.status, 401);
    assert.equal(staffOnPartner.status, 401);
    assert.equal(custOnPartner.body.message, staffOnPartner.body.message);

    // C. Admin password flow
    const adminOk = await request(app)
      .post('/api/v1/auth/admin/login')
      .send({ identifier: staffEmail, password: staffPassword });
    assert.equal(adminOk.status, 200);

    const custOnAdmin = await request(app)
      .post('/api/v1/auth/admin/login')
      .send({ identifier: customerEmail, password: staffPassword });
    const partnerOnAdmin = await request(app)
      .post('/api/v1/auth/admin/login')
      .send({ identifier: partnerEmail, password: staffPassword });

    assert.equal(custOnAdmin.status, 401);
    assert.equal(partnerOnAdmin.status, 401);
    assert.equal(custOnAdmin.body.message, partnerOnAdmin.body.message);

    // D. Refresh token clientType isolation
    const custSession = await createTestSession(customerUser, 'customer');
    const crossRefresh = await request(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: custSession.refreshToken, clientType: 'partner' });
    assert.equal(crossRefresh.status, 403);

    // E. Removed password/PIN endpoints return 404
    const oldCustLogin = await request(app).post('/api/v1/auth/login').send({});
    const oldPartnerLogin = await request(app).post('/api/v1/auth/partner/login').send({});
    const oldForgot = await request(app).post('/api/v1/auth/password/forgot').send({});
    assert.equal(oldCustLogin.status, 404);
    assert.equal(oldPartnerLogin.status, 404);
    assert.equal(oldForgot.status, 404);
  });

  test('2. A partner or staff phone or email cannot register as a customer', async () => {
    const res1 = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Test', phone: partnerPhone });
    assert.equal(res1.status, 409);

    const res2 = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Test', phone: '+919111122222', email: partnerEmail });
    assert.equal(res2.status, 409);

    const res3 = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Test', phone: staffPhone });
    assert.equal(res3.status, 409);

    const res4 = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Test', phone: '+919111133333', email: staffEmail });
    assert.equal(res4.status, 409);
  });

  test('3. A deactivated partner and a blocked customer cannot log in or refresh', async () => {
    const custSession = await createTestSession(customerUser, 'customer');
    const partnerSession = await createTestSession(partnerUser, 'partner');

    // Block customer & deactivate partner
    await prisma.user.update({ where: { id: customerUser.id }, data: { isActive: false } });
    await prisma.deliveryPartner.update({ where: { id: partnerProfile.id }, data: { isActive: false } });

    const custLogin = await request(app)
      .post('/api/v1/auth/phone-otp/request')
      .send({ phone: customerPhone, purpose: 'LOGIN' });
    assert.equal(custLogin.status, 403);

    const custRefresh = await request(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: custSession.refreshToken, clientType: 'customer' });
    assert.equal(custRefresh.status, 403);

    const partnerLogin = await request(app)
      .post('/api/v1/auth/partner/otp/request')
      .send({ phone: partnerPhone });
    assert.equal(partnerLogin.status, 403);

    const partnerRefresh = await request(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: partnerSession.refreshToken, clientType: 'partner' });
    assert.equal(partnerRefresh.status, 403);

    // Restore active flags
    await prisma.user.update({ where: { id: customerUser.id }, data: { isActive: true } });
    await prisma.deliveryPartner.update({ where: { id: partnerProfile.id }, data: { isActive: true } });
  });

  test('4. Token role isolation across customer, partner, and admin routes', async () => {
    const custToken = (await createTestSession(customerUser, 'customer')).accessToken;
    const partnerToken = (await createTestSession(partnerUser, 'partner')).accessToken;
    const staffToken = (await createTestSession(staffUser, 'admin')).accessToken;

    // Customer rejected on partner and admin routes
    const cOnP = await request(app)
      .get('/api/v1/delivery/dashboard')
      .set('Authorization', `Bearer ${custToken}`);
    const cOnA = await request(app)
      .get('/api/v1/admin/orders')
      .set('Authorization', `Bearer ${custToken}`);
    assert.equal(cOnP.status, 403);
    assert.equal(cOnA.status, 403);

    // Partner rejected on customer and admin routes
    const pOnC = await request(app)
      .get('/api/v1/cart')
      .set('Authorization', `Bearer ${partnerToken}`);
    const pOnA = await request(app)
      .get('/api/v1/admin/orders')
      .set('Authorization', `Bearer ${partnerToken}`);
    assert.equal(pOnC.status, 403);
    assert.equal(pOnA.status, 403);

    // Staff rejected on customer cart and order routes
    const sOnCart = await request(app)
      .get('/api/v1/cart')
      .set('Authorization', `Bearer ${staffToken}`);
    const sOnOrders = await request(app)
      .get('/api/v1/orders')
      .set('Authorization', `Bearer ${staffToken}`);
    assert.equal(sOnCart.status, 403);
    assert.equal(sOnOrders.status, 403);
  });

  test('5. OTP rules: cooldown, expiry, 5 attempts, no reuse, no fixed OTP', async () => {
    // Clear existing OTPs for customerPhone
    await prisma.otpCode.deleteMany({ where: { target: customerPhone } });
    capturedOtps = [];

    // Request OTP
    const req1 = await request(app)
      .post('/api/v1/auth/phone-otp/request')
      .send({ phone: customerPhone, purpose: 'LOGIN' });
    assert.equal(req1.status, 200);
    const realOtp = capturedOtps[capturedOtps.length - 1]?.otp;
    assert.ok(realOtp && realOtp.length === 6);

    // Cooldown enforced immediately
    const req2 = await request(app)
      .post('/api/v1/auth/phone-otp/request')
      .send({ phone: customerPhone, purpose: 'LOGIN' });
    assert.equal(req2.status, 429);

    // Fixed OTPs rejected
    for (const fixed of ['123456', '000000']) {
      const fixedRes = await request(app)
        .post('/api/v1/auth/phone-otp/verify')
        .send({ phone: customerPhone, code: fixed, purpose: 'LOGIN' });
      assert.equal(fixedRes.status, 400);
    }

    // Remaining 3 wrong attempts exhaust max 5 attempts
    for (let i = 0; i < 3; i++) {
      const wrongRes = await request(app)
        .post('/api/v1/auth/phone-otp/verify')
        .send({ phone: customerPhone, code: '999999', purpose: 'LOGIN' });
      assert.equal(wrongRes.status, 400);
    }

    // 6th attempt even with real OTP fails because OTP is consumed after 5 attempts
    const afterMaxRes = await request(app)
      .post('/api/v1/auth/phone-otp/verify')
      .send({ phone: customerPhone, code: realOtp, purpose: 'LOGIN' });
    assert.equal(afterMaxRes.status, 400);

    // Test valid OTP login & no reuse
    await prisma.otpCode.deleteMany({ where: { target: customerPhone } });
    const freshOtp = '738291';
    await prisma.otpCode.create({
      data: {
        target: customerPhone,
        purpose: 'LOGIN',
        hashedCode: hashOtp(freshOtp),
        expiresAt: new Date(Date.now() + 300000),
        resendAvailableAt: new Date(Date.now() - 1000),
        attempts: 0,
        maxAttempts: 5,
      },
    });

    const verifyOk = await request(app)
      .post('/api/v1/auth/phone-otp/verify')
      .send({ phone: customerPhone, code: freshOtp, purpose: 'LOGIN' });
    assert.equal(verifyOk.status, 200);
    assert.ok(verifyOk.body.data.accessToken);

    // Reuse fails
    const reuseRes = await request(app)
      .post('/api/v1/auth/phone-otp/verify')
      .send({ phone: customerPhone, code: freshOtp, purpose: 'LOGIN' });
    assert.equal(reuseRes.status, 400);

    // Expiry fails
    const expiredOtp = '619283';
    await prisma.otpCode.create({
      data: {
        target: customerPhone,
        purpose: 'LOGIN',
        hashedCode: hashOtp(expiredOtp),
        expiresAt: new Date(Date.now() - 10000),
        resendAvailableAt: new Date(Date.now() - 60000),
        attempts: 0,
        maxAttempts: 5,
      },
    });
    const expRes = await request(app)
      .post('/api/v1/auth/phone-otp/verify')
      .send({ phone: customerPhone, code: expiredOtp, purpose: 'LOGIN' });
    assert.equal(expRes.status, 400);
  });
});
