import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  hashPassword,
  comparePassword,
  passwordSchema,
  generateAccessToken,
  verifyAccessToken,
  generateRefreshToken,
  hashToken,
  generateOtp,
  hashOtp,
  verifyOtp,
} from '../src/modules/auth/auth.security.js';

describe('Auth Security Unit Tests', () => {
  describe('Password Hashing (bcrypt cost 12)', () => {
    it('hashes passwords with bcrypt cost factor 12', async () => {
      const plain = 'StrongPass@2026!';
      const hash = await hashPassword(plain);

      assert.strictEqual(typeof hash, 'string');
      // bcrypt format: $2a$12$ or $2b$12$
      assert.ok(hash.startsWith('$2a$12$') || hash.startsWith('$2b$12$'), `Expected cost 12 in hash: ${hash}`);

      const isMatch = await comparePassword(plain, hash);
      assert.strictEqual(isMatch, true);

      const isNotMatch = await comparePassword('WrongPass@2026!', hash);
      assert.strictEqual(isNotMatch, false);
    });
  });

  describe('Zod Password Rules', () => {
    it('accepts compliant passwords', () => {
      const validPasswords = ['Bharat@2026!', 'StrongP@ssw0rd', 'SuperSecure#99'];
      for (const p of validPasswords) {
        assert.strictEqual(passwordSchema.safeParse(p).success, true, `Failed for: ${p}`);
      }
    });

    it('rejects passwords shorter than 8 characters', () => {
      const res = passwordSchema.safeParse('Sh0rt!');
      assert.strictEqual(res.success, false);
      assert.ok(res.error.errors.some((e) => e.message.includes('8 characters')));
    });

    it('rejects passwords missing uppercase, lowercase, or numbers', () => {
      assert.strictEqual(passwordSchema.safeParse('alllowercase12!').success, false);
      assert.strictEqual(passwordSchema.safeParse('ALLUPPERCASE12!').success, false);
      assert.strictEqual(passwordSchema.safeParse('NoNumbersHere!').success, false);
    });

    it('rejects trivially weak or common passwords', () => {
      assert.strictEqual(passwordSchema.safeParse('password').success, false);
      assert.strictEqual(passwordSchema.safeParse('12345678').success, false);
      assert.strictEqual(passwordSchema.safeParse('admin123').success, false);
      assert.strictEqual(passwordSchema.safeParse('bharat123').success, false);
    });
  });

  describe('JWT Access Token Signing & Verification (HS256 pinned)', () => {
    const mockUser = {
      id: 'test-user-id-123',
      role: 'CUSTOMER',
      phone: '+919820011111',
      email: 'test@bharatecommerce.in',
    };

    it('signs tokens with HS256 algorithm and standard claims', () => {
      const token = generateAccessToken(mockUser);
      assert.strictEqual(typeof token, 'string');

      const decoded = verifyAccessToken(token);
      assert.strictEqual(decoded.sub, mockUser.id);
      assert.strictEqual(decoded.role, mockUser.role);
      assert.strictEqual(decoded.phone, mockUser.phone);
      assert.strictEqual(decoded.iss, 'bharat-ecommerce');
      assert.strictEqual(decoded.aud, 'bharat-client');
      assert.ok(decoded.jti, 'Missing jti claim');
      assert.ok(decoded.exp, 'Missing exp claim');
      assert.ok(decoded.iat, 'Missing iat claim');
    });

    it('rejects tampered tokens', () => {
      const token = generateAccessToken(mockUser);
      const parts = token.split('.');
      // Tamper with signature
      const tampered = `${parts[0]}.${parts[1]}.tampered_signature_xyz`;

      assert.throws(() => verifyAccessToken(tampered), /invalid signature/);
    });
  });

  describe('Refresh Tokens & Hash Lookup', () => {
    it('generates high-entropy refresh tokens with SHA-256 hash', () => {
      const tokenData = generateRefreshToken();

      assert.strictEqual(typeof tokenData.token, 'string');
      assert.ok(tokenData.token.length >= 64);
      assert.strictEqual(typeof tokenData.hashedToken, 'string');
      assert.strictEqual(tokenData.hashedToken, hashToken(tokenData.token));
      assert.ok(tokenData.familyId);
      assert.ok(tokenData.expiresAt > new Date());
    });
  });

  describe('OTP Generation & Verification', () => {
    it('generates random 6-digit numeric OTPs', () => {
      for (let i = 0; i < 20; i++) {
        const otp = generateOtp();
        assert.strictEqual(typeof otp, 'string');
        assert.strictEqual(otp.length, 6);
        assert.ok(/^\d{6}$/.test(otp), `OTP ${otp} is not 6 digits`);
      }
    });

    it('hashes OTPs and verifies accurately via constant-time comparison', () => {
      const otp = '849201';
      const hash = hashOtp(otp);

      assert.strictEqual(verifyOtp(otp, hash), true);
      assert.strictEqual(verifyOtp('849202', hash), false);
      assert.strictEqual(verifyOtp('', hash), false);
      assert.strictEqual(verifyOtp(otp, ''), false);
    });
  });
});
