import {
  apiClient,
  setAccessToken,
  setRefreshToken,
  setClientType,
  clearTokens,
  getRefreshToken,
} from '../client.js';

export const authService = {
  async requestPhoneOtp({ phone, purpose = 'LOGIN' }) {
    return apiClient('/auth/phone-otp/request', {
      method: 'POST',
      body: { phone, purpose },
      retryOn401: false,
    });
  },

  async verifyPhoneOtp({ phone, phoneNumber, otp, code, purpose = 'LOGIN' }) {
    const resolvedPhone = phone || phoneNumber;
    const resolvedCode = code || otp;
    const res = await apiClient('/auth/phone-otp/verify', {
      method: 'POST',
      body: {
        phone: resolvedPhone,
        phoneNumber: resolvedPhone,
        code: resolvedCode,
        otp: resolvedCode,
        purpose,
        clientType: 'customer',
      },
      retryOn401: false,
    });

    const accessToken = res.data?.accessToken || res.accessToken;
    const refreshToken = res.data?.refreshToken || res.refreshToken;
    const user = res.data?.user || res.user;

    if (accessToken) setAccessToken(accessToken);
    if (refreshToken) {
      await setRefreshToken(refreshToken);
      await setClientType('customer');
    }

    return { user, accessToken, refreshToken };
  },

  async register({ email, phone, fullName, name }) {
    const resolvedName = name || fullName;
    const res = await apiClient('/auth/register', {
      method: 'POST',
      body: {
        ...(email ? { email } : {}),
        phone,
        name: resolvedName,
        fullName: resolvedName,
      },
    });

    const user = res.data?.user || res.user;
    return { user };
  },

  async requestPartnerOtp({ phone }) {
    return apiClient('/auth/partner/otp/request', {
      method: 'POST',
      body: { phone },
      retryOn401: false,
    });
  },

  async verifyPartnerOtp({ phone, code, otp }) {
    const resolvedCode = code || otp;
    const res = await apiClient('/auth/partner/otp/verify', {
      method: 'POST',
      body: {
        phone,
        code: resolvedCode,
        otp: resolvedCode,
        clientType: 'partner',
      },
      retryOn401: false,
    });

    const accessToken = res.data?.accessToken || res.accessToken;
    const refreshToken = res.data?.refreshToken || res.refreshToken;
    const user = res.data?.user || res.user;
    const partner = res.data?.partner || res.partner;

    if (accessToken) setAccessToken(accessToken);
    if (refreshToken) {
      await setRefreshToken(refreshToken);
      await setClientType('partner');
    }

    return { user, partner, accessToken, refreshToken };
  },

  async requestEmailVerification(email) {
    return apiClient('/auth/email-verification/request', {
      method: 'POST',
      body: { email },
    });
  },

  async confirmEmailVerification({ email, code, token }) {
    return apiClient('/auth/email-verification/confirm', {
      method: 'POST',
      body: { email, code: code || token },
    });
  },

  async getMe() {
    const res = await apiClient('/auth/me', {
      method: 'GET',
      requiresAuth: true,
    });
    return res.data?.user || res.user || res.data;
  },

  async logout() {
    try {
      const refreshToken = await getRefreshToken();
      await apiClient('/auth/logout', {
        method: 'POST',
        body: { refreshToken },
      });
    } catch (err) {
      // Ignore network errors on logout
    } finally {
      await clearTokens();
    }
  },
};
