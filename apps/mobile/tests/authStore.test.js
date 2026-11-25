import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { useAuthStore } from '../src/store/authStore.js';
import { authService } from '../src/lib/api/services/authService.js';
import * as clientModule from '../src/lib/api/client.js';

describe('Mobile authStore Session & RBAC Tests', () => {
  let originalFetch;

  beforeEach(async () => {
    originalFetch = globalThis.fetch;
    // Reset Zustand store state
    useAuthStore.setState({
      user: null,
      role: 'customer',
      isAuthenticated: false,
      isGuest: false,
      isRestoringSession: true,
      hasSeenOnboarding: false,
      pendingPhone: '',
      pendingEmail: '',
      guestAddresses: [],
    });
    await clientModule.clearTokens();
  });

  describe('Session Restore', () => {
    it('returns null and finishes restoration if no refresh token is stored', async () => {
      const result = await useAuthStore.getState().restoreSession();
      assert.equal(result, null);
      const state = useAuthStore.getState();
      assert.equal(state.isRestoringSession, false);
      assert.equal(state.isAuthenticated, false);
      assert.equal(state.user, null);
    });

    it('successfully restores customer session when valid refresh token exists', async () => {
      await clientModule.setRefreshToken('valid-refresh-token');

      const mockCustomer = {
        id: 'usr_cust_001',
        name: 'Aarav Patel',
        phone: '+919820188921',
        email: 'aarav@example.com',
        role: 'CUSTOMER',
      };

      globalThis.fetch = async (url) => {
        if (url.includes('/auth/refresh')) {
          return new Response(
            JSON.stringify({
              success: true,
              data: {
                accessToken: 'fresh-access-token-999',
                refreshToken: 'rotated-refresh-token-999',
              },
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          );
        }
        if (url.includes('/auth/me')) {
          return new Response(
            JSON.stringify({
              success: true,
              data: { user: mockCustomer },
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          );
        }
        return new Response('{}', { status: 404 });
      };

      try {
        const restored = await useAuthStore.getState().restoreSession();
        assert.deepEqual(restored, mockCustomer);

        const state = useAuthStore.getState();
        assert.equal(state.isAuthenticated, true);
        assert.equal(state.isGuest, false);
        assert.equal(state.role, 'customer');
        assert.equal(state.user.id, 'usr_cust_001');
        assert.equal(state.isRestoringSession, false);
      } finally {
        globalThis.fetch = originalFetch;
      }
    });

    it('wipes tokens and marks unauthenticated when refresh fails with 401', async () => {
      await clientModule.setRefreshToken('expired-refresh-token');

      globalThis.fetch = async () =>
        new Response(
          JSON.stringify({
            success: false,
            message: 'Refresh token expired or revoked',
          }),
          { status: 401, headers: { 'Content-Type': 'application/json' } }
        );

      try {
        const result = await useAuthStore.getState().restoreSession();
        assert.equal(result, null);

        const state = useAuthStore.getState();
        assert.equal(state.isAuthenticated, false);
        assert.equal(state.user, null);
        assert.equal(state.isRestoringSession, false);
        assert.equal(await clientModule.getRefreshToken(), null);
      } finally {
        globalThis.fetch = originalFetch;
      }
    });
  });

  describe('Role Handling', () => {
    it('sets role to "delivery" when authenticated user has DELIVERY_PARTNER role', async () => {
      await clientModule.setRefreshToken('partner-refresh-token');

      const mockPartner = {
        id: 'usr_partner_001',
        name: 'Ramesh Verma',
        phone: '+919820144521',
        role: 'DELIVERY_PARTNER',
      };

      globalThis.fetch = async (url) => {
        if (url.includes('/auth/refresh')) {
          return new Response(
            JSON.stringify({
              success: true,
              data: {
                accessToken: 'fresh-partner-token',
                refreshToken: 'rotated-partner-refresh',
              },
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          );
        }
        if (url.includes('/auth/me')) {
          return new Response(
            JSON.stringify({
              success: true,
              data: { user: mockPartner },
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          );
        }
        return new Response('{}', { status: 404 });
      };

      try {
        await useAuthStore.getState().restoreSession();
        const state = useAuthStore.getState();
        assert.equal(state.role, 'delivery');
        assert.equal(state.isAuthenticated, true);
        assert.equal(state.user.id, 'usr_partner_001');
      } finally {
        globalThis.fetch = originalFetch;
      }
    });

    it('sets role to "customer" for standard users after OTP login', async () => {
      const originalVerify = authService.verifyPhoneOtp;
      authService.verifyPhoneOtp = async () => ({
        user: { id: 'usr_002', name: 'Priya', role: 'CUSTOMER' },
        accessToken: 'mock-access',
        refreshToken: 'mock-refresh',
      });

      try {
        await useAuthStore.getState().loginWithOtp('+919820188921', '123456');
        const state = useAuthStore.getState();
        assert.equal(state.role, 'customer');
        assert.equal(state.isAuthenticated, true);
        assert.equal(state.user.name, 'Priya');
      } finally {
        authService.verifyPhoneOtp = originalVerify;
      }
    });
  });

  describe('Logout & Session Teardown', () => {
    it('clears state, purges memory tokens, and sets isAuthenticated to false', async () => {
      useAuthStore.setState({
        user: { id: 'usr_active', name: 'Active User' },
        isAuthenticated: true,
        role: 'customer',
      });
      clientModule.setAccessToken('active-access-token');
      await clientModule.setRefreshToken('active-refresh-token');

      globalThis.fetch = async () =>
        new Response(JSON.stringify({ success: true }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });

      try {
        await useAuthStore.getState().logout();

        const state = useAuthStore.getState();
        assert.equal(state.isAuthenticated, false);
        assert.equal(state.user, null);
        assert.equal(state.role, 'customer');
        assert.equal(clientModule.getAccessToken(), null);
        assert.equal(await clientModule.getRefreshToken(), null);
      } finally {
        globalThis.fetch = originalFetch;
      }
    });
  });

  describe('Guest Mode', () => {
    it('allows browsing as guest with null user and isGuest=true', () => {
      useAuthStore.getState().continueAsGuest();
      const state = useAuthStore.getState();
      assert.equal(state.isGuest, true);
      assert.equal(state.isAuthenticated, false);
      assert.equal(state.user, null);
    });
  });
});
