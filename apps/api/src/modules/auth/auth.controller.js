import { AuthService } from './auth.service.js';
import { successResponse, errorResponse } from '../../lib/response.js';
import { asyncHandler } from '../../lib/asyncHandler.js';
import { config } from '../../config/index.js';

function resolveClientType(req, fallback = 'customer') {
  const raw =
    req.body?.clientType ||
    req.headers['x-client-type'] ||
    (req.originalUrl?.includes('/admin') || (req.cookies?.refreshToken && !req.body?.refreshToken)
      ? 'admin'
      : fallback);

  if (raw === 'web' || raw === 'admin') return 'admin';
  if (raw === 'partner') return 'partner';
  return 'customer';
}

function setAuthCookies(res, refreshToken, req) {
  const clientType = resolveClientType(req, 'customer');
  if (clientType === 'admin' && refreshToken) {
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: config.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/api/v1/auth',
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    });
  }
}

function clearAuthCookies(res) {
  res.clearCookie('refreshToken', {
    path: '/api/v1/auth',
    httpOnly: true,
    sameSite: 'lax',
    secure: config.NODE_ENV === 'production',
  });
}

export const AuthController = {
  // Customer Register (name, phone, optional email; no password)
  register: asyncHandler(async (req, res) => {
    const name = (req.body.name || req.body.fullName || '').trim();
    const { phone, email } = req.body;
    if (!name || !phone) {
      return errorResponse(res, 'Name and phone number are required', 400);
    }

    const user = await AuthService.registerCustomer({
      name,
      phone,
      email,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });

    return successResponse(
      res,
      { user },
      'Customer account created successfully. Please verify your phone number.',
      201
    );
  }),

  // Customer Phone OTP Request
  requestPhoneOtp: asyncHandler(async (req, res) => {
    const phone = req.body?.phone || req.body?.phoneNumber;
    const { purpose } = req.body || {};
    if (!phone) {
      return errorResponse(res, 'Phone number is required', 400);
    }

    const result = await AuthService.requestPhoneOtp({
      phone,
      purpose,
      ip: req.ip,
    });

    return successResponse(res, result, result.message, 200);
  }),

  // Customer Phone OTP Verify / Login
  verifyPhoneOtp: asyncHandler(async (req, res) => {
    const phone = req.body?.phone || req.body?.phoneNumber || req.body?.target;
    const code = req.body?.code || req.body?.otp;
    const { purpose = 'LOGIN', deviceInfo } = req.body || {};

    if (!phone || !code) {
      return errorResponse(res, 'Phone number and verification code are required', 400);
    }

    const result = await AuthService.verifyPhoneOtp({
      phone: String(phone).trim(),
      code: String(code).trim(),
      purpose,
      deviceInfo,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });

    return successResponse(res, result, 'Verification successful', 200);
  }),

  // Delivery Partner Phone OTP Request
  requestPartnerOtp: asyncHandler(async (req, res) => {
    const phone = req.body?.phone || req.body?.phoneNumber;
    if (!phone) {
      return errorResponse(res, 'Phone number is required', 400);
    }

    const result = await AuthService.requestPartnerOtp({
      phone,
      ip: req.ip,
    });

    return successResponse(res, result, result.message, 200);
  }),

  // Delivery Partner Phone OTP Verify / Login
  verifyPartnerOtp: asyncHandler(async (req, res) => {
    const phone = req.body?.phone || req.body?.phoneNumber;
    const code = req.body?.code || req.body?.otp;
    const { deviceInfo } = req.body || {};

    if (!phone || !code) {
      return errorResponse(res, 'Phone number and verification code are required', 400);
    }

    const result = await AuthService.verifyPartnerOtp({
      phone: String(phone).trim(),
      code: String(code).trim(),
      deviceInfo,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });

    return successResponse(res, result, 'Delivery partner login successful', 200);
  }),

  // Admin / Staff Login
  loginAdmin: asyncHandler(async (req, res) => {
    const identifier = req.body.identifier || req.body.email;
    const { password, deviceInfo } = req.body;
    if (!identifier || !password) {
      return errorResponse(res, 'Email/Phone and password are required', 400);
    }

    const result = await AuthService.loginAdmin({
      identifier,
      password,
      deviceInfo,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });

    if (result.refreshToken) {
      setAuthCookies(res, result.refreshToken, req);
    }
    return successResponse(res, result, 'Admin login successful', 200);
  }),

  // Refresh Token Rotation (scoped strictly to clientType)
  refreshToken: asyncHandler(async (req, res) => {
    const token = req.body?.refreshToken || req.cookies?.refreshToken;
    if (!token) {
      return errorResponse(res, 'Refresh token is required in body or cookie', 400);
    }

    const clientType = resolveClientType(req, 'customer');

    const result = await AuthService.refreshTokens({
      refreshToken: token,
      clientType,
      deviceInfo: req.body?.deviceInfo,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });

    if (result.refreshToken) {
      setAuthCookies(res, result.refreshToken, req);
    }
    return successResponse(res, result, 'Token refreshed successfully', 200);
  }),

  // Logout (Current Session)
  logout: asyncHandler(async (req, res) => {
    const token = req.body?.refreshToken || req.cookies?.refreshToken;
    await AuthService.logout({
      refreshToken: token,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });

    clearAuthCookies(res);
    return successResponse(res, null, 'Logged out successfully', 200);
  }),

  // Logout All Sessions
  logoutAll: asyncHandler(async (req, res) => {
    await AuthService.logoutAll({
      userId: req.user.id,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });

    clearAuthCookies(res);
    return successResponse(res, null, 'Logged out of all devices successfully', 200);
  }),

  // Request Email Verification
  requestEmailVerification: asyncHandler(async (req, res) => {
    const { email } = req.body;
    if (!email) {
      return errorResponse(res, 'Email address is required', 400);
    }

    const result = await AuthService.requestEmailVerification({
      email,
      ip: req.ip,
    });
    return successResponse(res, result, result.message, 200);
  }),

  // Confirm Email Verification
  confirmEmailVerification: asyncHandler(async (req, res) => {
    const { email, code } = req.body;
    if (!email || !code) {
      return errorResponse(res, 'Email and verification code are required', 400);
    }

    const result = await AuthService.confirmEmailVerification({ email, code });
    return successResponse(res, result, result.message, 200);
  }),

  // Get Current User (/me)
  getMe: asyncHandler(async (req, res) => {
    const result = await AuthService.getMe(req.user.id);
    return successResponse(res, result, 'User profile retrieved', 200);
  }),
};
