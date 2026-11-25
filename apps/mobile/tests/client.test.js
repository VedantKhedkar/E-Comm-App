import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  ApiError,
  setAccessToken,
  getAccessToken,
  setRefreshToken,
  getRefreshToken,
  clearTokens,
  apiClient,
} from '../src/lib/api/client.js';

describe('Mobile API Client Unit Tests', () => {
  beforeEach(async () => {
    await clearTokens();
  });

  describe('ApiError normalization', () => {
    it('creates normalized errors with status, code, and details', () => {
      const err = new ApiError('Validation failed', 422, 'VALIDATION_ERROR', { field: 'phone' });
      assert.equal(err.name, 'ApiError');
      assert.equal(err.message, 'Validation failed');
      assert.equal(err.status, 422);
      assert.equal(err.code, 'VALIDATION_ERROR');
      assert.deepEqual(err.details, { field: 'phone' });
      assert.equal(err.isNetworkError, false);
    });

    it('identifies network and connection errors', () => {
      const netErr = new ApiError('Failed to connect', 0, 'NETWORK_ERROR');
      assert.equal(netErr.isNetworkError, true);
    });
  });

  describe('Token management', () => {
    it('stores access token in memory only', () => {
      assert.equal(getAccessToken(), null);
      setAccessToken('test-access-token-123');
      assert.equal(getAccessToken(), 'test-access-token-123');
      setAccessToken(null);
      assert.equal(getAccessToken(), null);
    });

    it('stores and retrieves refresh token securely', async () => {
      assert.equal(await getRefreshToken(), null);
      await setRefreshToken('test-refresh-token-456');
      assert.equal(await getRefreshToken(), 'test-refresh-token-456');
      await clearTokens();
      assert.equal(await getRefreshToken(), null);
      assert.equal(getAccessToken(), null);
    });
  });

  describe('Request timeout', () => {
    it('aborts requests exceeding specified timeout threshold', async () => {
      // Mock global fetch with abort-aware delayed response
      const originalFetch = globalThis.fetch;
      globalThis.fetch = (url, opts) =>
        new Promise((resolve, reject) => {
          const timer = setTimeout(() => resolve(new Response('{}')), 100);
          opts?.signal?.addEventListener('abort', () => {
            clearTimeout(timer);
            const err = new Error('The operation was aborted');
            err.name = 'AbortError';
            reject(err);
          });
        });

      try {
        await assert.rejects(
          async () => {
            await apiClient('/timeout-test', { timeoutMs: 20 });
          },
          (err) => {
            assert.equal(err instanceof ApiError, true);
            assert.equal(err.code, 'TIMEOUT_ERROR');
            return true;
          }
        );
      } finally {
        globalThis.fetch = originalFetch;
      }
    });
  });

  describe('401 Silent Token Refresh & Mutex Lock', () => {
    it('refreshes token once and replays failed request on 401', async () => {
      const originalFetch = globalThis.fetch;
      let refreshCallCount = 0;
      let requestCallCount = 0;

      await setRefreshToken('valid-initial-refresh-token');

      globalThis.fetch = async (url, opts) => {
        const urlStr = String(url);
        if (urlStr.includes('/auth/refresh')) {
          refreshCallCount++;
          return new Response(
            JSON.stringify({
              data: {
                accessToken: 'new-valid-access-token',
                refreshToken: 'new-valid-refresh-token',
              },
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          );
        }

        requestCallCount++;
        const authHeader = opts?.headers?.['Authorization'] || opts?.headers?.Authorization;
        if (authHeader !== 'Bearer new-valid-access-token') {
          return new Response(
            JSON.stringify({ message: 'Token expired', code: 'UNAUTHORIZED' }),
            { status: 401, headers: { 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ data: { message: 'Authenticated Success' } }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      };

      try {
        const res = await apiClient('/protected-profile', { retryOn401: true });
        assert.equal(res.data.message, 'Authenticated Success');
        assert.equal(refreshCallCount, 1, 'Refresh endpoint must be called exactly once');
        assert.equal(getAccessToken(), 'new-valid-access-token');
      } finally {
        globalThis.fetch = originalFetch;
      }
    });
  });
});
