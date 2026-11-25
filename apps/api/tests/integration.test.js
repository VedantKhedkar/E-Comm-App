import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app } from '../src/app.js';

describe('API Foundation & Health Check Integration', () => {
  it('GET /api/v1/health performs database round-trip check and returns 200 OK', async () => {
    const res = await request(app).get('/api/v1/health');

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.data.status, 'ok');
    assert.strictEqual(res.body.data.service, 'BharatEcommerce API');
    assert.strictEqual(res.body.data.database.status, 'connected');
    assert.ok(typeof res.body.data.database.latencyMs === 'number');
  });

  it('handles nonexistent routes with standard 404 response', async () => {
    const res = await request(app).get('/api/v1/nonexistent-route-xyz');

    assert.strictEqual(res.status, 404);
    assert.strictEqual(res.body.success, false);
    assert.ok(res.body.message.includes('not found') || res.body.error);
  });

  it('includes security headers from Helmet', async () => {
    const res = await request(app).get('/api/v1/health');

    assert.ok(res.headers['x-content-type-options'], 'Missing X-Content-Type-Options header');
    assert.ok(res.headers['x-frame-options'] || res.headers['content-security-policy'], 'Missing frame protection header');
  });
});
