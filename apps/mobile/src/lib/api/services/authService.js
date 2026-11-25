import { apiClient, setAccessToken, setRefreshToken, clearTokens, getRefreshToken } from '../client.js';

export const authService = {
  async requestPhoneOtp({ phone, purpose = 'LOGIN' }) {
    return apiClient('/auth/phone-otp/request', {
      method: 'POST',
      body: { phone, purpose },
    });
  },

  async verifyPhoneOtp({ phone, phoneNumber, otp, code, purpose = 'LOGIN', clientType = 'mobile' }) {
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
        clientType,
      },
    });

    const accessToken = res.data?.accessToken || res.accessToken;
    const refreshToken = res.data?.refreshToken || res.refreshToken;
    const user = res.data?.user || res.user;

    if (accessToken) setAccessToken(accessToken);
    if (refreshToken) await setRefreshToken(refreshToken);

    return { user, accessToken, refreshToken };
  },

  async register({ email, phone, password, fullName, name, clientType = 'mobile' }) {
    const resolvedName = name || fullName;
    const res = await apiClient('/auth/register', {
      method: 'POST',
      body: { email, phone, password, name: resolvedName, fullName: resolvedName, clientType },
    });

    const accessToken = res.data?.accessToken || res.accessToken;
    const refreshToken = res.data?.refreshToken || res.refreshToken;
    const user = res.data?.user || res.user;

    if (accessToken) setAccessToken(accessToken);
    if (refreshToken) await setRefreshToken(refreshToken);

    return { user, accessToken, refreshToken };
  },

  async partnerLogin({ phone, pin, otp, clientType = 'mobile' }) {
    const res = await apiClient('/auth/partner/login', {
      method: 'POST',
      body: { phone, pin, otp, clientType },
    });

    const accessToken = res.data?.accessToken || res.accessToken;
    const refreshToken = res.data?.refreshToken || res.refreshToken;
    const user = res.data?.user || res.user;

    if (accessToken) setAccessToken(accessToken);
    if (refreshToken) await setRefreshToken(refreshToken);

    return { user, accessToken, refreshToken };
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

  async forgotPassword(targetOrIdentifier, maybeMethod) {
    let target = targetOrIdentifier;
    let method = maybeMethod;
    if (typeof targetOrIdentifier === 'object' && targetOrIdentifier !== null) {
      target = targetOrIdentifier.target || targetOrIdentifier.identifier;
      method = targetOrIdentifier.method;
    }
    const resolvedMethod = method || (typeof target === 'string' && target.includes('@') ? 'email' : 'phone');
    return apiClient('/auth/forgot-password', {
      method: 'POST',
      body: { target, method: resolvedMethod },
    });
  },

  async resetPassword({ target, code, token, newPassword }) {
    return apiClient('/auth/reset-password', {
      method: 'POST',
      body: { target, code: code || token, newPassword },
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
        body: { refreshToken, clientType: 'mobile' },
      });
    } catch (err) {
      // Ignore network errors on logout
    } finally {
      await clearTokens();
    }
  },
};
