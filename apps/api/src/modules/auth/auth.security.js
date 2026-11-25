import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { config } from '../../config/index.js';

const BCRYPT_ROUNDS = 12;

/**
 * Zod Password Rules
 * - Minimum 8 characters, max 128
 * - At least one uppercase letter
 * - At least one lowercase letter
 * - At least one numeric digit
 * - Rejects trivially weak passwords
 */
export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters long')
  .max(128, 'Password must not exceed 128 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')
  .refine(
    (val) => {
      const common = [
        'password',
        'password123',
        '12345678',
        '123456789',
        'admin123',
        'qwerty123',
        'bharat123',
        'bharat@123',
      ];
      return !common.includes(val.toLowerCase());
    },
    { message: 'Password is too common or easily guessable' }
  );

/**
 * Hashes a plaintext password with bcrypt (cost factor 12)
 * @param {string} plaintext
 * @returns {Promise<string>}
 */
export async function hashPassword(plaintext) {
  return bcrypt.hash(plaintext, BCRYPT_ROUNDS);
}

/**
 * Compares plaintext password against bcrypt hash
 * @param {string} plaintext
 * @param {string} hash
 * @returns {Promise<boolean>}
 */
export async function comparePassword(plaintext, hash) {
  if (!plaintext || !hash) return false;
  return bcrypt.compare(plaintext, hash);
}

/**
 * Generates an HS256-signed JWT Access Token (15-minute expiry)
 * @param {object} user
 * @returns {string} Signed JWT
 */
export function generateAccessToken(user) {
  const payload = {
    sub: user.id,
    role: user.role,
    phone: user.phone,
    email: user.email || undefined,
  };

  return jwt.sign(payload, config.JWT_ACCESS_SECRET, {
    algorithm: 'HS256',
    expiresIn: config.JWT_ACCESS_EXPIRY,
    issuer: 'bharat-ecommerce',
    audience: 'bharat-client',
    jwtid: crypto.randomUUID(),
  });
}

/**
 * Verifies and decodes an HS256 JWT Access Token
 * @param {string} token
 * @returns {object} Decoded payload
 */
export function verifyAccessToken(token) {
  return jwt.verify(token, config.JWT_ACCESS_SECRET, {
    algorithms: ['HS256'],
    issuer: 'bharat-ecommerce',
    audience: 'bharat-client',
  });
}

/**
 * Hashes a token or secret using SHA-256 for secure DB lookup
 * @param {string} raw
 * @returns {string} Hex-encoded SHA-256 hash
 */
export function hashToken(raw) {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

/**
 * Generates a high-entropy random refresh token
 * @returns {{ token: string, hashedToken: string, familyId: string, expiresAt: Date }}
 */
export function generateRefreshToken(familyId = crypto.randomUUID()) {
  const token = crypto.randomBytes(40).toString('hex');
  const hashedToken = hashToken(token);
  // 30 days expiry
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  return {
    token,
    hashedToken,
    familyId,
    expiresAt,
  };
}

/**
 * Generates a secure, random 6-digit OTP
 * @returns {string} 6-digit numeric string
 */
export function generateOtp() {
  return crypto.randomInt(100000, 999999).toString();
}

/**
 * Hashes an OTP code for storage
 * @param {string} otp
 * @returns {string}
 */
export function hashOtp(otp) {
  return crypto.createHash('sha256').update(otp).digest('hex');
}

/**
 * Validates an OTP code against stored hash using constant-time comparison
 * @param {string} otp
 * @param {string} storedHash
 * @returns {boolean}
 */
export function verifyOtp(otp, storedHash) {
  if (!otp || !storedHash) return false;
  const candidateHash = hashOtp(otp);
  const a = Buffer.from(candidateHash, 'utf8');
  const b = Buffer.from(storedHash, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
