import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import request from 'supertest';
import rateLimit from 'express-rate-limit';
import { errorResponse } from '../src/lib/response.js';

describe('Rate Limiter & Standard 429 Error Format', () => {
  it('exceeds rate limit and confirms HTTP 429 in standard error format', async () => {
    const testApp = express();

    const strictLimiter = rateLimit({
      windowMs: 60 * 1000,
      max: 2,
      standardHeaders: true,
      legacyHeaders: false,
      handler: (req, res) => {
        return errorResponse(res, 'Too many requests from this IP, please try again after 15 minutes', 429);
      },
    });

    testApp.use('/test-rate-limit', strictLimiter, (req, res) => {
      res.json({ success: true, message: 'ok' });
    });

    // Request 1: OK
    const res1 = await request(testApp).get('/test-rate-limit');
    assert.strictEqual(res1.status, 200);
    assert.strictEqual(res1.body.success, true);

    // Request 2: OK
    const res2 = await request(testApp).get('/test-rate-limit');
    assert.strictEqual(res2.status, 200);

    // Request 3: Exceeded -> 429
    const res3 = await request(testApp).get('/test-rate-limit');
    assert.strictEqual(res3.status, 429);
    assert.strictEqual(res3.body.success, false);
    assert.strictEqual(res3.body.statusCode, 429);
    assert.ok(res3.body.message.includes('Too many requests'));
  });
});
