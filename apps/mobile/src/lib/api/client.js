let SecureStore = null;
try {
  SecureStore = require('expo-secure-store');
} catch (e) {
  // Fallback for Node test runner or environments without native SecureStore
  const memoryStore = new Map();
  SecureStore = {
    getItemAsync: async (key) => memoryStore.get(key) || null,
    setItemAsync: async (key, val) => { memoryStore.set(key, String(val)); },
    deleteItemAsync: async (key) => { memoryStore.delete(key); },
  };
}

export class ApiError extends Error {
  constructor(message, status = 500, code = 'INTERNAL_ERROR', details = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
    this.isNetworkError = status === 0 || code === 'NETWORK_ERROR';
    this.fieldErrors = {};
    if (Array.isArray(details)) {
      details.forEach((err) => {
        if (err && err.field && err.message) {
          this.fieldErrors[err.field] = err.message;
        }
      });
    } else if (details && typeof details === 'object') {
      this.fieldErrors = details.fieldErrors || details;
    }
  }
}

// In-memory access token storage (never written to disk)
let inMemoryAccessToken = null;

export const getAccessToken = () => inMemoryAccessToken;
export const setAccessToken = (token) => {
  inMemoryAccessToken = token || null;
};

// Secure refresh token & client type storage
const REFRESH_TOKEN_KEY = 'bharat_mobile_refresh_token';
const CLIENT_TYPE_KEY = 'bharat_mobile_client_type';

export const getClientType = async () => {
  try {
    return (await SecureStore.getItemAsync(CLIENT_TYPE_KEY)) || 'customer';
  } catch (err) {
    return 'customer';
  }
};

export const setClientType = async (clientType) => {
  try {
    if (clientType) {
      await SecureStore.setItemAsync(CLIENT_TYPE_KEY, clientType);
    } else {
      await SecureStore.deleteItemAsync(CLIENT_TYPE_KEY);
    }
  } catch (err) {
    // Ignore
  }
};

export const getRefreshToken = async () => {
  try {
    return await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
  } catch (err) {
    return null;
  }
};

export const setRefreshToken = async (token) => {
  try {
    if (token) {
      await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token);
    } else {
      await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
    }
  } catch (err) {
    console.error('Failed to update SecureStore refresh token:', err);
  }
};

export const clearTokens = async () => {
  inMemoryAccessToken = null;
  await setRefreshToken(null);
  await setClientType(null);
};

let Constants = null;
try {
  Constants = require('expo-constants').default || require('expo-constants');
} catch (e) {
  // Fallback if expo-constants is not loaded
}

// Base URL resolution
const DEFAULT_API_URL = 'http://localhost:4000/api/v1';

export const getBaseUrl = () => {
  let url = (typeof process !== 'undefined' && process.env && process.env.EXPO_PUBLIC_API_URL)
    ? process.env.EXPO_PUBLIC_API_URL
    : DEFAULT_API_URL;

  // On physical device with Expo Go, automatically detect the computer's current LAN IP from hostUri in DEV only
  const isDev = typeof __DEV__ !== 'undefined' ? __DEV__ : process.env.NODE_ENV !== 'production';
  const hostUri = Constants?.expoConfig?.hostUri || Constants?.manifest2?.extra?.expoClient?.hostUri;
  if (isDev && hostUri) {
    const hostIp = hostUri.split(':')[0];
    if (hostIp && hostIp !== 'localhost' && hostIp !== '127.0.0.1') {
      // If url was using an old IP or localhost, dynamically point to Expo's active host IP
      url = url.replace(/(https?:\/\/)[^:/]+(?::\d+)?(.*)/, `$1${hostIp}:4000$2`);
    }
  }

  return url.replace(/\/+$/, '');
};

// Single-flight refresh mutex and queue
let isRefreshing = false;
let refreshSubscribers = [];

const subscribeTokenRefresh = (cb) => {
  refreshSubscribers.push(cb);
};

const onTokenRefreshed = (newAccessToken) => {
  refreshSubscribers.forEach((cb) => cb(newAccessToken));
  refreshSubscribers = [];
};

const onRefreshFailed = (error) => {
  refreshSubscribers.forEach((cb) => cb(null, error));
  refreshSubscribers = [];
};

export const refreshSession = async () => {
  const storedRefreshToken = await getRefreshToken();
  if (!storedRefreshToken) {
    throw new ApiError('No refresh token available', 401, 'UNAUTHORIZED');
  }

  const storedClientType = await getClientType();
  const baseUrl = getBaseUrl();
  const res = await fetch(`${baseUrl}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      refreshToken: storedRefreshToken,
      clientType: storedClientType,
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    await clearTokens();
    const message = data.message || data.error || 'Session expired. Please log in again.';
    throw new ApiError(message, res.status, data.code || 'TOKEN_REFRESH_FAILED');
  }

  const newAccessToken = data.data?.accessToken || data.accessToken;
  const newRefreshToken = data.data?.refreshToken || data.refreshToken;

  if (newAccessToken) {
    setAccessToken(newAccessToken);
  }
  if (newRefreshToken) {
    await setRefreshToken(newRefreshToken);
  }

  return newAccessToken;
};

export async function apiClient(endpoint, options = {}) {
  const {
    method = 'GET',
    headers = {},
    body = null,
    timeoutMs = 15000,
    requiresAuth = false,
    retryOn401 = true,
  } = options;

  const baseUrl = getBaseUrl();
  const url = endpoint.startsWith('http') ? endpoint : `${baseUrl}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;

  const requestHeaders = {
    'Accept': 'application/json',
    ...headers,
  };

  if (!(body instanceof FormData) && !requestHeaders['Content-Type'] && body) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  const token = getAccessToken();
  const isProtectedPath = /^\/(cart|wishlist|addresses|orders|me)(\/|$)/.test(endpoint);

  if (token) {
    requestHeaders['Authorization'] = `Bearer ${token}`;
  } else if (requiresAuth || isProtectedPath) {
    // Attempt silent refresh before calling a protected endpoint if no access token in memory
    try {
      const newToken = await refreshSession();
      if (newToken) {
        requestHeaders['Authorization'] = `Bearer ${newToken}`;
      } else {
        throw new ApiError('Authentication required', 401, 'UNAUTHORIZED');
      }
    } catch (e) {
      throw new ApiError('Authentication required', 401, 'UNAUTHORIZED');
    }
  }

  // AbortController for 15s timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  let response;
  try {
    response = await fetch(url, {
      method,
      headers: requestHeaders,
      body: body && typeof body === 'object' && !(body instanceof FormData) ? JSON.stringify(body) : body,
      signal: controller.signal,
    });
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      throw new ApiError('Request timed out. Please check your network connection.', 0, 'TIMEOUT_ERROR');
    }
    throw new ApiError(
      err.message || 'Unable to connect to BharatEcommerce API. Please ensure server is running.',
      0,
      'NETWORK_ERROR'
    );
  } finally {
    clearTimeout(timeoutId);
  }

  // Handle 401 Token Expiration with single-flight mutex (only for authenticated requests, never login/OTP endpoints)
  const isAuthPublicEndpoint = /^\/auth\/(phone-otp|partner\/otp|login|register|refresh)/.test(endpoint);
  if (response.status === 401 && retryOn401 && !isAuthPublicEndpoint && Boolean(token || requiresAuth || isProtectedPath)) {
    if (!isRefreshing) {
      isRefreshing = true;
      try {
        const newAccessToken = await refreshSession();
        isRefreshing = false;
        onTokenRefreshed(newAccessToken);

        // Retry initial request with new access token
        return apiClient(endpoint, {
          ...options,
          retryOn401: false,
        });
      } catch (refreshErr) {
        isRefreshing = false;
        onRefreshFailed(refreshErr);
        throw refreshErr;
      }
    } else {
      // Refresh in progress: wait in queue
      return new Promise((resolve, reject) => {
        subscribeTokenRefresh((newToken, err) => {
          if (err || !newToken) {
            reject(err || new ApiError('Session expired', 401, 'UNAUTHORIZED'));
          } else {
            resolve(
              apiClient(endpoint, {
                ...options,
                retryOn401: false,
              })
            );
          }
        });
      });
    }
  }

  let json;
  try {
    json = await response.json();
  } catch (parseErr) {
    json = null;
  }

  if (!response.ok) {
    const errorMsg = json?.message || json?.error?.message || json?.error || `Request failed with status ${response.status}`;
    const errorCode = json?.code || `HTTP_${response.status}`;
    const errorDetails = json?.errors || json?.details || null;
    throw new ApiError(errorMsg, response.status, errorCode, errorDetails);
  }

  return json;
}

// Convenience method helpers (get, post, put, patch, delete)
apiClient.get = (endpoint, options = {}) => apiClient(endpoint, { ...options, method: 'GET' });
apiClient.post = (endpoint, body, options = {}) => apiClient(endpoint, { ...options, method: 'POST', body });
apiClient.put = (endpoint, body, options = {}) => apiClient(endpoint, { ...options, method: 'PUT', body });
apiClient.patch = (endpoint, body, options = {}) => apiClient(endpoint, { ...options, method: 'PATCH', body });
apiClient.delete = (endpoint, options = {}) => apiClient(endpoint, { ...options, method: 'DELETE' });
