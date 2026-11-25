import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app } from '../src/app.js';
import { prisma } from '../src/db/prisma.js';
import { config } from '../src/config/index.js';
import {
  validateImageMagicBytes,
  LocalStorageProvider,
} from '../src/modules/storage/storage.provider.js';

describe('Phase 10 Part C: Image Storage & Magic Bytes Tests', () => {
  let adminAccessToken;

  before(async () => {
    // Login as Store Owner to get admin access token
    const loginRes = await request(app)
      .post('/api/v1/auth/admin/login')
      .send({
        email: 'owner@bharatecommerce.in',
        password: config.DEFAULT_DEV_PASSWORD,
      });
    adminAccessToken = loginRes.body.data.accessToken;
  });

  // 1. Magic Bytes Validation
  test('detects valid JPEG magic bytes', () => {
    const jpegBuffer = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01]);
    const result = validateImageMagicBytes(jpegBuffer);
    assert.equal(result.mime, 'image/jpeg');
    assert.equal(result.ext, '.jpg');
  });

  test('detects valid PNG magic bytes', () => {
    const pngBuffer = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d]);
    const result = validateImageMagicBytes(pngBuffer);
    assert.equal(result.mime, 'image/png');
    assert.equal(result.ext, '.png');
  });

  test('detects valid WebP magic bytes', () => {
    // RIFF....WEBP
    const webpBuffer = Buffer.from([
      0x52, 0x49, 0x46, 0x46, 0x20, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
    ]);
    const result = validateImageMagicBytes(webpBuffer);
    assert.equal(result.mime, 'image/webp');
    assert.equal(result.ext, '.webp');
  });

  test('strictly rejects SVG images and payloads containing <svg', () => {
    const svgBuffer = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><circle r="10"/></svg>');
    assert.throws(() => validateImageMagicBytes(svgBuffer), /SVG images are strictly prohibited/i);
  });

  test('rejects fake images (e.g. text or script disguised with image extension)', () => {
    const textBuffer = Buffer.from('console.log("malicious code disguised as image");');
    assert.throws(() => validateImageMagicBytes(textBuffer), /Unsupported image format/i);
  });

  // 2. Storage Provider
  test('LocalStorageProvider saves image and generates thumbnail & medium variant', async () => {
    const provider = new LocalStorageProvider();

    // Valid minimal 1x1 PNG byte sequence
    const minimalPng = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64'
    );

    const saved = await provider.save({
      buffer: minimalPng,
      originalname: 'test_swatch.png',
      mimeType: 'image/png',
    });

    assert.ok(saved.filename);
    assert.ok(saved.url.includes('/uploads/'));
    assert.ok(saved.thumbnailUrl.includes('-thumb.webp'));
    assert.ok(saved.mediumUrl.includes('-medium.webp'));
    assert.equal(saved.mimeType, 'image/png');

    // Clean up
    await provider.delete(saved.filename);
    await provider.delete(saved.filename.replace('.png', '-thumb.webp'));
    await provider.delete(saved.filename.replace('.png', '-medium.webp'));
  });

  // 3. API Upload Endpoint
  test('POST /api/v1/admin/uploads rejects unauthenticated upload attempts', async () => {
    const minimalPng = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64'
    );

    const res = await request(app)
      .post('/api/v1/admin/uploads')
      .attach('file', minimalPng, 'unauth.png');

    assert.equal(res.status, 401);
  });

  test('POST /api/v1/admin/uploads succeeds for authorized admin and returns URLs', async () => {
    const minimalPng = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64'
    );

    const res = await request(app)
      .post('/api/v1/admin/uploads')
      .set('Authorization', `Bearer ${adminAccessToken}`)
      .attach('file', minimalPng, 'product_saree.png');

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.url);
    assert.ok(res.body.data.thumbnailUrl);
    assert.ok(res.body.data.mediumUrl);
  });

  test('POST /api/v1/admin/uploads rejects fake image disguised as png', async () => {
    const fakeBuffer = Buffer.from('Plain text fake image content');

    const res = await request(app)
      .post('/api/v1/admin/uploads')
      .set('Authorization', `Bearer ${adminAccessToken}`)
      .attach('file', fakeBuffer, 'fake.png');

    assert.equal(res.status, 400);
    assert.match(res.body.message, /Unsupported image format/i);
  });

  test('POST /api/v1/admin/uploads rejects SVG upload', async () => {
    const svgBuffer = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><text>SVG Attack</text></svg>');

    const res = await request(app)
      .post('/api/v1/admin/uploads')
      .set('Authorization', `Bearer ${adminAccessToken}`)
      .attach('file', svgBuffer, 'vector.svg');

    assert.equal(res.status, 400);
    assert.match(res.body.message, /SVG.*prohibited/i);
  });

  after(async () => {
    const admin = await prisma.user.findUnique({ where: { email: 'owner@bharatecommerce.in' } });
    if (admin) {
      await prisma.refreshToken.deleteMany({ where: { userId: admin.id } });
    }
  });
});
