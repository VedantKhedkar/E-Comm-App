import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  client,
  ApiError,
  setAccessToken,
  getAccessToken,
  clearAccessToken,
  setOnAuthFailure,
} from '../src/lib/api/client.js';

describe('Admin API Client Unit Tests', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    clearAccessToken();
    setOnAuthFailure(null);
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  describe('ApiError Normalization', () => {
    it('initializes with correct defaults and metadata', () => {
      const err = new ApiError('Product not found', {
        status: 404,
        code: 'NOT_FOUND',
        fieldErrors: { id: 'Invalid identifier' },
        details: { hint: 'check id' },
      });

      assert.equal(err.name, 'ApiError');
      assert.equal(err.message, 'Product not found');
      assert.equal(err.status, 404);
      assert.equal(err.code, 'NOT_FOUND');
      assert.deepEqual(err.fieldErrors, { id: 'Invalid identifier' });
      assert.deepEqual(err.details, { hint: 'check id' });
    });
  });

  describe('Standard HTTP Requests', () => {
    it('successfully handles GET request and parses JSON body', async () => {
      const mockData = { success: true, data: [{ id: 'p1', name: 'Kurta' }] };
      global.fetch = async (url, options) => {
        assert.equal(options.method, 'GET');
        assert.equal(options.credentials, 'include');
        return new Response(JSON.stringify(mockData), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      };

      const res = await client.get('/products');
      assert.deepEqual(res, mockData);
    });

    it('attaches in-memory Bearer token to request headers', async () => {
      setAccessToken('test-access-token-xyz');
      let capturedAuthHeader = null;

      global.fetch = async (url, options) => {
        capturedAuthHeader = options.headers['Authorization'];
        return new Response(JSON.stringify({ success: true }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      };

      await client.get('/categories');
      assert.equal(capturedAuthHeader, 'Bearer test-access-token-xyz');
    });

    it('formats 400 validation errors into ApiError with fieldErrors', async () => {
      global.fetch = async () => {
        return new Response(
          JSON.stringify({
            success: false,
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Invalid product input',
              fieldErrors: {
                sku: 'SKU is required',
                pricePaise: 'Price must be positive',
              },
            },
          }),
          {
            status: 400,
            headers: { 'Content-Type': 'application/json' },
          }
        );
      };

      await assert.rejects(
        async () => {
          await client.post('/products', { name: 'Item' });
        },
        (err) => {
          assert(err instanceof ApiError);
          assert.equal(err.status, 400);
          assert.equal(err.code, 'VALIDATION_ERROR');
          assert.equal(err.message, 'Invalid product input');
          assert.equal(err.fieldErrors.sku, 'SKU is required');
          return true;
        }
      );
    });
  });

  describe('Timeout and Network Failures', () => {
    it('translates AbortError to 408 TIMEOUT ApiError', async () => {
      global.fetch = async () => {
        const abortErr = new Error('The operation was aborted');
        abortErr.name = 'AbortError';
        throw abortErr;
      };

      await assert.rejects(
        async () => {
          await client.get('/slow-endpoint', { timeout: 100 });
        },
        (err) => {
          assert(err instanceof ApiError);
          assert.equal(err.status, 408);
          assert.equal(err.code, 'TIMEOUT');
          return true;
        }
      );
    });

    it('translates network drops to status 0 NETWORK_ERROR ApiError', async () => {
      global.fetch = async () => {
        throw new TypeError('Failed to fetch');
      };

      await assert.rejects(
        async () => {
          await client.get('/disconnected');
        },
        (err) => {
          assert(err instanceof ApiError);
          assert.equal(err.status, 0);
          assert.equal(err.code, 'NETWORK_ERROR');
          return true;
        }
      );
    });
  });

  describe('401 Token Refresh & Concurrency Mutex', () => {
    it('refreshes token on 401 and replays request with new token', async () => {
      setAccessToken('expired-token');
      let callCount = 0;
      let refreshCalled = false;

      global.fetch = async (url) => {
        if (url.includes('/auth/refresh')) {
          refreshCalled = true;
          return new Response(
            JSON.stringify({
              success: true,
              data: { accessToken: 'brand-new-refreshed-token' },
            }),
            {
              status: 200,
              headers: { 'Content-Type': 'application/json' },
            }
          );
        }

        callCount++;
        if (callCount === 1) {
          // First attempt returns 401
          return new Response(JSON.stringify({ error: { message: 'Token expired' } }), {
            status: 401,
            headers: { 'Content-Type': 'application/json' },
          });
        }

        // Replayed attempt succeeds
        return new Response(JSON.stringify({ success: true, data: { status: 'ok' } }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      };

      const result = await client.get('/me');
      assert.equal(refreshCalled, true);
      assert.equal(callCount, 2);
      assert.equal(getAccessToken(), 'brand-new-refreshed-token');
      assert.deepEqual(result, { success: true, data: { status: 'ok' } });
    });

    it('coalesces multiple simultaneous 401s to a single refresh call (single-flight mutex)', async () => {
      setAccessToken('expired-token');
      let refreshCallCount = 0;
      let targetCallCount = 0;

      global.fetch = async (url) => {
        if (url.includes('/auth/refresh')) {
          refreshCallCount++;
          // Simulate slight network delay
          await new Promise((resolve) => setTimeout(resolve, 20));
          return new Response(
            JSON.stringify({
              success: true,
              data: { accessToken: 'fresh-single-mutex-token' },
            }),
            {
              status: 200,
              headers: { 'Content-Type': 'application/json' },
            }
          );
        }

        targetCallCount++;
        if (targetCallCount <= 3) {
          return new Response(JSON.stringify({ error: { message: 'Unauthorized' } }), {
            status: 401,
            headers: { 'Content-Type': 'application/json' },
          });
        }

        return new Response(JSON.stringify({ success: true, call: targetCallCount }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      };

      // Dispatch 3 concurrent requests that all get 401
      const [r1, r2, r3] = await Promise.all([
        client.get('/endpoint-1'),
        client.get('/endpoint-2'),
        client.get('/endpoint-3'),
      ]);

      assert.equal(refreshCallCount, 1, 'Only one refreshAccessToken network call was dispatched');
      assert.equal(getAccessToken(), 'fresh-single-mutex-token');
      assert(r1.success && r2.success && r3.success);
    });

    it('clears token and triggers callback if token refresh fails', async () => {
      setAccessToken('invalid-token');
      let callbackTriggered = false;
      setOnAuthFailure(() => {
        callbackTriggered = true;
      });

      global.fetch = async (url) => {
        if (url.includes('/auth/refresh')) {
          return new Response(JSON.stringify({ error: { message: 'Refresh session expired' } }), {
            status: 401,
            headers: { 'Content-Type': 'application/json' },
          });
        }
        return new Response(JSON.stringify({ error: { message: 'Unauthorized' } }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        });
      };

      await assert.rejects(async () => {
        await client.get('/protected-resource');
      });

      assert.equal(getAccessToken(), null);
      assert.equal(callbackTriggered, true);
    });
  });
});
