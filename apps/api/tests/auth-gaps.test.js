import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { app } from '../src/app.js';
import { prisma } from '../src/db/prisma.js';
import { config } from '../src/config/index.js';
import { hashOtp } from '../src/modules/auth/auth.security.js';

describe('Phase 10 Part A: Auth Gaps & Hardening Tests', () => {
  const TEST_TAG = `TEST_P10_AUTH_${Date.now()}`;
  const testPhone = `+9198765${Math.floor(10000 + Math.random() * 90000)}`;
  const testEmail = `p10_${Date.now()}@example.com`;
  const strongPassword = 'StrongPassword123!';

  // Cleanup helper
  async function cleanup() {
    await prisma.otpCode.deleteMany({
      where: { target: { in: [testPhone, testEmail] } },
    });
    const user = await prisma.user.findFirst({
      where: { phone: testPhone },
    });
    if (user) {
      await prisma.refreshToken.deleteMany({ where: { userId: user.id } });
      await prisma.user.delete({ where: { id: user.id } });
    }
    await prisma.refreshToken.deleteMany({
      where: {
        user: {
          OR: [
            { email: 'owner@bharatecommerce.in' },
            { phone: '+91 98201 44521' },
          ],
        },
      },
    });
  }

  test('setup test user', async () => {
    await cleanup();
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Phase 10 Test Customer',
        phone: testPhone,
        email: testEmail,
        password: strongPassword,
      });
    assert.equal(res.status, 201);
  });

  test('phone-otp/verify with purpose LOGIN issues session tokens for existing customer', async () => {
    // 1. Request OTP
    const reqRes = await request(app)
      .post('/api/v1/auth/phone-otp/request')
      .send({ phone: testPhone, purpose: 'LOGIN' });
    assert.equal(reqRes.status, 200);

    // Fetch the active OTP
    const otpRecord = await prisma.otpCode.findFirst({
      where: { target: testPhone, purpose: 'LOGIN', consumedAt: null },
      orderBy: { createdAt: 'desc' },
    });
    assert.ok(otpRecord);

    // Manually set known hash
    const fixedCode = '738291';
    await prisma.otpCode.update({
      where: { id: otpRecord.id },
      data: { hashedCode: hashOtp(fixedCode) },
    });

    // 2. Verify with LOGIN
    const verifyRes = await request(app)
      .post('/api/v1/auth/phone-otp/verify')
      .send({ phone: testPhone, code: fixedCode, purpose: 'LOGIN' });

    assert.equal(verifyRes.status, 200);
    assert.ok(verifyRes.body.data.accessToken);
    assert.ok(verifyRes.body.data.refreshToken);
    assert.equal(verifyRes.body.data.user.phone, testPhone);
    assert.equal(verifyRes.body.data.user.role, 'CUSTOMER');
  });

  test('enforces 30-second cooldown on OTP resend', async () => {
    // Request OTP first time
    await request(app)
      .post('/api/v1/auth/phone-otp/request')
      .send({ phone: testPhone, purpose: 'LOGIN' });

    // Immediate second request must fail with 429
    const secondReq = await request(app)
      .post('/api/v1/auth/phone-otp/request')
      .send({ phone: testPhone, purpose: 'LOGIN' });

    assert.equal(secondReq.status, 429);
    assert.match(secondReq.body.message, /wait/i);
  });

  test('rejects expired OTP', async () => {
    const expiredCode = '991122';
    // Create an expired OTP directly in DB
    await prisma.otpCode.create({
      data: {
        target: testPhone,
        purpose: 'LOGIN',
        hashedCode: hashOtp(expiredCode),
        expiresAt: new Date(Date.now() - 60 * 1000), // expired 1m ago
        resendAvailableAt: new Date(Date.now() - 30 * 1000),
        attempts: 0,
        maxAttempts: 5,
      },
    });

    const verifyRes = await request(app)
      .post('/api/v1/auth/phone-otp/verify')
      .send({ phone: testPhone, code: expiredCode, purpose: 'LOGIN' });

    assert.equal(verifyRes.status, 400);
    assert.match(verifyRes.body.message, /expired/i);
  });

  test('exhausts OTP after 5 failed attempts and marks it consumed', async () => {
    const validCode = '882233';
    const otp = await prisma.otpCode.create({
      data: {
        target: testPhone,
        purpose: 'PHONE_VERIFICATION',
        hashedCode: hashOtp(validCode),
        expiresAt: new Date(Date.now() + 5 * 60 * 1000),
        attempts: 4, // 4 failed attempts already
        maxAttempts: 5,
      },
    });

    // 5th failed attempt
    const res5 = await request(app)
      .post('/api/v1/auth/phone-otp/verify')
      .send({ phone: testPhone, code: '000000', purpose: 'PHONE_VERIFICATION' });
    assert.equal(res5.status, 400);

    // 6th attempt should return maximum attempts exceeded
    const res6 = await request(app)
      .post('/api/v1/auth/phone-otp/verify')
      .send({ phone: testPhone, code: validCode, purpose: 'PHONE_VERIFICATION' });
    assert.equal(res6.status, 400);
    assert.match(res6.body.message, /maximum.*attempts/i);
  });

  test('email verification flow: request and confirm', async () => {
    // 1. Request email verification
    const reqRes = await request(app)
      .post('/api/v1/auth/email-verification/request')
      .send({ email: testEmail });
    assert.equal(reqRes.status, 200);

    // Get the OTP
    const otpRecord = await prisma.otpCode.findFirst({
      where: { target: testEmail, purpose: 'EMAIL_VERIFICATION', consumedAt: null },
      orderBy: { createdAt: 'desc' },
    });
    assert.ok(otpRecord);

    const emailOtpCode = '654321';
    await prisma.otpCode.update({
      where: { id: otpRecord.id },
      data: { hashedCode: hashOtp(emailOtpCode) },
    });

    // 2. Confirm email verification
    const confirmRes = await request(app)
      .post('/api/v1/auth/email-verification/confirm')
      .send({ email: testEmail, code: emailOtpCode });

    assert.equal(confirmRes.status, 200);

    // Verify user record has emailVerifiedAt set
    const user = await prisma.user.findUnique({ where: { email: testEmail } });
    assert.ok(user.emailVerifiedAt);
  });

  test('partner login supports 4-digit PIN and locks out after 5 consecutive failures', async () => {
    // Seed partner Ramesh Verma (+91 98201 44521) with known PIN 4829
    const partnerPhone = '+91 98201 44521';

    // 1. Successful PIN login
    const validLogin = await request(app)
      .post('/api/v1/auth/partner/login')
      .send({ phone: partnerPhone, pin: '4829' });

    assert.equal(validLogin.status, 200);
    assert.ok(validLogin.body.data.accessToken);
    assert.equal(validLogin.body.data.user.role, 'DELIVERY_PARTNER');

    // 2. 5 Consecutive failed PIN attempts triggers lockout (423)
    for (let i = 0; i < 4; i++) {
      const failRes = await request(app)
        .post('/api/v1/auth/partner/login')
        .send({ phone: partnerPhone, pin: '0000' });
      assert.equal(failRes.status, 401);
    }

    // 5th attempt locks account
    const lockRes = await request(app)
      .post('/api/v1/auth/partner/login')
      .send({ phone: partnerPhone, pin: '0000' });
    assert.equal(lockRes.status, 423);
    assert.match(lockRes.body.message, /locked/i);

    // Reset lockout for partner
    await prisma.user.updateMany({
      where: { phone: partnerPhone },
      data: { failedLoginAttempts: 0, lockedUntil: null },
    });
    await prisma.deliveryPartner.updateMany({
      where: { phone: partnerPhone },
      data: { failedPinAttempts: 0, lockedUntil: null },
    });
  });

  test('admin cookie flags: httpOnly, SameSite, and path set on admin login', async () => {
    const adminRes = await request(app)
      .post('/api/v1/auth/admin/login')
      .send({
        email: 'owner@bharatecommerce.in',
        password: config.DEFAULT_DEV_PASSWORD,
        clientType: 'admin',
      });

    assert.equal(adminRes.status, 200);
    const cookies = adminRes.headers['set-cookie'];
    assert.ok(cookies, 'set-cookie header must be present');
    const refreshCookie = cookies.find(
      (c) => c.startsWith('refreshToken=') || c.startsWith('bharat_admin_refresh=')
    );
    assert.ok(refreshCookie, 'refreshToken cookie must be set');
    assert.match(refreshCookie, /HttpOnly/i, 'Cookie must have HttpOnly attribute');
    assert.match(refreshCookie, /SameSite=Lax/i, 'Cookie must have SameSite=Lax');
    assert.match(refreshCookie, /Path=\//i, 'Cookie must have valid Path');
  });

  test('blocked/deactivated user cannot refresh tokens', async () => {
    // 1. Login test user to get a refresh token
    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ phone: testPhone, password: strongPassword });
    assert.equal(loginRes.status, 200);
    const refreshToken = loginRes.body.data.refreshToken;

    // 2. Deactivate user
    await prisma.user.update({
      where: { phone: testPhone },
      data: { isActive: false },
    });

    // 3. Attempt refresh -> 403 Forbidden
    const refreshRes = await request(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken });
    assert.equal(refreshRes.status, 403);
    assert.match(refreshRes.body.message, /deactivated/i);

    // Re-activate
    await prisma.user.update({
      where: { phone: testPhone },
      data: { isActive: true },
    });
  });

  test('logout-all revokes all refresh token sessions for user', async () => {
    // 1. Login twice to create 2 sessions
    const s1 = await request(app).post('/api/v1/auth/login').send({ phone: testPhone, password: strongPassword });
    const s2 = await request(app).post('/api/v1/auth/login').send({ phone: testPhone, password: strongPassword });

    assert.equal(s1.status, 200);
    assert.equal(s2.status, 200);

    const token1 = s1.body.data.refreshToken;
    const token2 = s2.body.data.refreshToken;
    const accessToken = s1.body.data.accessToken;

    // 2. Call logout-all
    const logoutRes = await request(app)
      .post('/api/v1/auth/logout-all')
      .set('Authorization', `Bearer ${accessToken}`);
    assert.equal(logoutRes.status, 200);

    // 3. Both refresh tokens must now be revoked
    const r1 = await request(app).post('/api/v1/auth/refresh').send({ refreshToken: token1 });
    const r2 = await request(app).post('/api/v1/auth/refresh').send({ refreshToken: token2 });

    assert.equal(r1.status, 403); // Revocation / reuse
    assert.equal(r2.status, 403);
  });

  test('expired access token is rejected on authenticated routes', async () => {
    const user = await prisma.user.findUnique({ where: { phone: testPhone } });

    // Sign a token that expired 10 seconds ago
    const expiredToken = jwt.sign(
      {
        sub: user.id,
        phone: user.phone,
        email: user.email,
        role: user.role,
        roleId: user.roleId,
        permissions: ['*'],
      },
      config.JWT_ACCESS_SECRET,
      {
        algorithm: 'HS256',
        expiresIn: '-10s',
        issuer: 'bharat-ecommerce',
        audience: 'bharat-client',
      }
    );

    const pingRes = await request(app)
      .get('/api/v1/customer/ping')
      .set('Authorization', `Bearer ${expiredToken}`);

    assert.equal(pingRes.status, 401);
    assert.match(pingRes.body.message, /expired/i);
  });

  test('cleanup test user', async () => {
    await cleanup();
  });
});
