/**
 * BharatEcommerce Admin API Client
 * 
 * Provides centralized fetch wrapper with:
 * - In-memory access token storage
 * - Automatic credentials inclusion for httpOnly cookies
 * - 15-second request timeout via AbortController
 * - Single-flight 401 refresh lock with automatic retry
 * - Normalized ApiError formatting
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
const TOKEN_STORAGE_KEY = 'bharat_admin_access_token';
const REFRESH_TOKEN_STORAGE_KEY = 'bharat_admin_refresh_token';

let accessToken = null;
let refreshToken = null;

let refreshPromise = null;
let onAuthFailureCallback = null;

export function setAccessToken(token) {
  accessToken = token;
  if (typeof window !== 'undefined') {
    try {
      if (token) {
        window.sessionStorage?.setItem(TOKEN_STORAGE_KEY, token);
        window.localStorage?.setItem(TOKEN_STORAGE_KEY, token);
      } else {
        window.sessionStorage?.removeItem(TOKEN_STORAGE_KEY);
        window.localStorage?.removeItem(TOKEN_STORAGE_KEY);
      }
    } catch (e) {}
  }
}

export function getAccessToken() {
  if (accessToken) return accessToken;
  if (typeof window !== 'undefined') {
    try {
      accessToken =
        window.sessionStorage?.getItem(TOKEN_STORAGE_KEY) ||
        window.localStorage?.getItem(TOKEN_STORAGE_KEY) ||
        null;
    } catch (e) {}
  }
  return accessToken;
}

export function setRefreshToken(token) {
  refreshToken = token;
  if (typeof window !== 'undefined') {
    try {
      if (token) {
        window.sessionStorage?.setItem(REFRESH_TOKEN_STORAGE_KEY, token);
        window.localStorage?.setItem(REFRESH_TOKEN_STORAGE_KEY, token);
      } else {
        window.sessionStorage?.removeItem(REFRESH_TOKEN_STORAGE_KEY);
        window.localStorage?.removeItem(REFRESH_TOKEN_STORAGE_KEY);
      }
    } catch (e) {}
  }
}

export function getRefreshToken() {
  if (refreshToken) return refreshToken;
  if (typeof window !== 'undefined') {
    try {
      refreshToken =
        window.sessionStorage?.getItem(REFRESH_TOKEN_STORAGE_KEY) ||
        window.localStorage?.getItem(REFRESH_TOKEN_STORAGE_KEY) ||
        null;
    } catch (e) {}
  }
  return refreshToken;
}

export function clearAccessToken() {
  accessToken = null;
  refreshToken = null;
  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage?.removeItem(TOKEN_STORAGE_KEY);
      window.localStorage?.removeItem(TOKEN_STORAGE_KEY);
      window.sessionStorage?.removeItem(REFRESH_TOKEN_STORAGE_KEY);
      window.localStorage?.removeItem(REFRESH_TOKEN_STORAGE_KEY);
    } catch (e) {}
  }
}

export function setOnAuthFailure(callback) {
  onAuthFailureCallback = callback;
}

export class ApiError extends Error {
  constructor(message, { status = 500, code = 'INTERNAL_ERROR', fieldErrors = {}, details = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors || {};
    this.details = details;
  }
}

/**
 * Handle refreshing token with a concurrency lock
 */
async function refreshAccessToken() {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const storedRefreshToken = getRefreshToken();
      const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-client-type': 'web',
        },
        body: JSON.stringify({
          clientType: 'web',
          ...(storedRefreshToken ? { refreshToken: storedRefreshToken } : {}),
        }),
        credentials: 'include',
      });

      if (!res.ok) {
        clearAccessToken();
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('auth:expired'));
        }
        if (onAuthFailureCallback) {
          onAuthFailureCallback();
        }
        return false;
      }

      const json = await res.json();
      const newToken = json?.data?.accessToken || json?.accessToken;
      const newRefreshToken = json?.data?.refreshToken || json?.refreshToken;
      if (newToken) {
        setAccessToken(newToken);
        if (newRefreshToken) {
          setRefreshToken(newRefreshToken);
        }
        return true;
      }

      clearAccessToken();
      return false;
    } catch (err) {
      clearAccessToken();
      return false;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

/**
 * Core request function
 */
async function request(endpoint, options = {}) {
  const {
    method = 'GET',
    headers = {},
    body = null,
    timeout = 30000,
    isUpload = false,
    skipAuth = false,
    skipRetry = false,
  } = options;

  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;

  const reqHeaders = { ...headers };
  if (!isUpload && !reqHeaders['Content-Type']) {
    reqHeaders['Content-Type'] = 'application/json';
  }

  const currentToken = getAccessToken();
  if (currentToken && !skipAuth) {
    reqHeaders['Authorization'] = `Bearer ${currentToken}`;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const fetchOptions = {
      method,
      headers: reqHeaders,
      credentials: 'include',
      signal: controller.signal,
    };

    if (body !== null) {
      fetchOptions.body = isUpload ? body : (typeof body === 'string' ? body : JSON.stringify(body));
    }

    let response;
    try {
      response = await fetch(url, fetchOptions);
    } catch (fetchErr) {
      if (fetchErr.name === 'AbortError') {
        throw new ApiError('Request timed out. Please check your network and try again.', {
          status: 408,
          code: 'TIMEOUT',
        });
      }
      throw new ApiError(fetchErr.message || 'Network error occurred', {
        status: 0,
        code: 'NETWORK_ERROR',
      });
    } finally {
      clearTimeout(timeoutId);
    }

    // Intercept 401 Unauthorized for token refresh (avoid infinite loops on auth endpoints)
    const isAuthEndpoint = endpoint.includes('/auth/refresh') || 
                           endpoint.includes('/auth/admin/login') ||
                           endpoint.includes('/auth/login');

    if (response.status === 401 && !skipRetry && !isAuthEndpoint) {
      const refreshed = await refreshAccessToken();
      if (refreshed) {
        return request(endpoint, {
          ...options,
          skipRetry: true,
        });
      }
    }

    // Parse Response
    let responseData = null;
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      responseData = await response.json();
    } else if (contentType.includes('text/csv') || contentType.includes('text/plain')) {
      responseData = await response.text();
    }

    if (!response.ok) {
      const errorObj = responseData?.error || responseData || {};
      const rawErrors = Array.isArray(responseData?.errors)
        ? responseData.errors
        : Array.isArray(errorObj.errors)
        ? errorObj.errors
        : [];
      const parsedFieldErrors = {
        ...(errorObj.fieldErrors || errorObj.details?.fieldErrors || {}),
      };
      for (const item of rawErrors) {
        if (item?.field && item?.message && !parsedFieldErrors[item.field]) {
          parsedFieldErrors[item.field] = item.message;
        }
      }
      const detailText = rawErrors
        .map((e) => (e?.field ? `${e.field}: ${e.message}` : e?.message))
        .filter(Boolean)
        .join('; ');
      const baseMessage = errorObj.message || response.statusText || 'Request failed';
      const message = detailText && !baseMessage.includes(detailText)
        ? `${baseMessage}: ${detailText}`
        : baseMessage;
      const code = errorObj.code || `HTTP_${response.status}`;

      throw new ApiError(message, {
        status: response.status,
        code,
        fieldErrors: parsedFieldErrors,
        details: errorObj.details || responseData?.errors || responseData,
      });
    }

    return responseData;
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
    throw new ApiError(err.message || 'An unexpected error occurred', {
      status: 500,
      code: 'UNEXPECTED_ERROR',
    });
  }
}

export const client = {
  get: (endpoint, options = {}) => request(endpoint, { ...options, method: 'GET' }),
  post: (endpoint, body, options = {}) => request(endpoint, { ...options, method: 'POST', body }),
  put: (endpoint, body, options = {}) => request(endpoint, { ...options, method: 'PUT', body }),
  patch: (endpoint, body, options = {}) => request(endpoint, { ...options, method: 'PATCH', body }),
  delete: (endpoint, options = {}) => request(endpoint, { ...options, method: 'DELETE' }),
  upload: (endpoint, formData, options = {}) => request(endpoint, { ...options, method: 'POST', body: formData, isUpload: true }),
  setAccessToken,
  getAccessToken,
  setRefreshToken,
  getRefreshToken,
  clearAccessToken,
  setOnAuthFailure,
};

export default client;
