import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import request from 'supertest';
import { z } from 'zod';
import { errorHandler } from '../src/middleware/errorHandler.js';
import { notFound } from '../src/middleware/notFound.js';

describe('Standard Error Formats (Validation 400, Not Found 404, Internal 500)', () => {
  const testApp = express();
  testApp.use(express.json());

  // Validation route
  testApp.post('/test-validation', (req, res, next) => {
    try {
      const schema = z.object({
        email: z.string().email('Invalid email address format'),
        age: z.number().min(18, 'Must be at least 18 years old'),
      });
      schema.parse(req.body);
      res.json({ success: true });
    } catch (err) {
      next(err);
    }
  });

  // 500 error route
  testApp.get('/test-internal-error', (req, res, next) => {
    next(new Error('Simulated database crash'));
  });

  // Not found
  testApp.use(notFound);

  // Global error handler
  testApp.use(errorHandler);

  it('formats Zod validation error into standard 400 format with field errors', async () => {
    const res = await request(testApp)
      .post('/test-validation')
      .send({ email: 'not-an-email', age: 12 });

    assert.strictEqual(res.status, 400);
    assert.strictEqual(res.body.success, false);
    assert.strictEqual(res.body.statusCode, 400);
    assert.strictEqual(res.body.message, 'Validation error');
    assert.ok(Array.isArray(res.body.errors));
    assert.ok(res.body.errors.some((e) => e.field === 'email' || e.message.includes('email')));
    assert.ok(res.body.errors.some((e) => e.field === 'age' || e.message.includes('18')));
  });

  it('formats 404 route errors into standard error format', async () => {
    const res = await request(testApp).get('/unknown-endpoint-404');

    assert.strictEqual(res.status, 404);
    assert.strictEqual(res.body.success, false);
    assert.strictEqual(res.body.statusCode, 404);
    assert.ok(res.body.message.includes('not found'));
  });

  it('formats unhandled 500 internal errors into standard error format', async () => {
    const res = await request(testApp).get('/test-internal-error');

    assert.strictEqual(res.status, 500);
    assert.strictEqual(res.body.success, false);
    assert.strictEqual(res.body.statusCode, 500);
    assert.strictEqual(res.body.message, 'Simulated database crash');
  });
});
