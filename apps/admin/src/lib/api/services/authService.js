import { client } from '../client.js';

export const authService = {
  /**
   * Log in an admin/staff user
   * @param {{ identifier: string, password: string, clientType?: string }} credentials
   */
  async loginAdmin({ identifier, password, clientType = 'web' }) {
    const res = await client.post('/auth/admin/login', {
      identifier,
      password,
      clientType,
    });

    const data = res?.data || res;
    if (data?.accessToken) {
      client.setAccessToken(data.accessToken);
    }
    if (data?.refreshToken) {
      client.setRefreshToken(data.refreshToken);
    }
    return data;
  },

  /**
   * Refresh the active session
   */
  async refreshToken() {
    try {
      const storedRefreshToken = client.getRefreshToken();
      const res = await client.post(
        '/auth/refresh',
        {
          clientType: 'web',
          ...(storedRefreshToken ? { refreshToken: storedRefreshToken } : {}),
        },
        { skipRetry: true }
      );
      const data = res?.data || res;
      if (data?.accessToken) {
        client.setAccessToken(data.accessToken);
        if (data.refreshToken) {
          client.setRefreshToken(data.refreshToken);
        }
        return data;
      }
      return null;
    } catch (err) {
      client.clearAccessToken();
      return null;
    }
  },

  /**
   * Get authenticated user profile with permissions
   */
  async getMe() {
    const res = await client.get('/auth/me');
    return res?.data || res;
  },

  /**
   * Log out of current session
   */
  async logout() {
    try {
      await client.post('/auth/logout');
    } finally {
      client.clearAccessToken();
    }
  },

  /**
   * Log out of all sessions across devices
   */
  async logoutAll() {
    try {
      await client.post('/auth/logout-all');
    } finally {
      client.clearAccessToken();
    }
  },
};

export default authService;
