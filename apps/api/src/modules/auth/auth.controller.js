import { AuthService } from './auth.service.js';
import { successResponse, errorResponse } from '../../lib/response.js';
import { asyncHandler } from '../../lib/asyncHandler.js';
import { config } from '../../config/index.js';

function setAuthCookies(res, refreshToken, req) {
  const isWebClient =
    req.body?.clientType === 'web' ||
    req.body?.clientType === 'admin' ||
    req.headers['x-client-type'] === 'web' ||
    req.headers['x-client-type'] === 'admin' ||
    Boolean(req.originalUrl?.includes('/admin')) ||
    Boolean(req.cookies?.refreshToken);

  if (isWebClient && refreshToken) {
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
  // Customer Register
  register: asyncHandler(async (req, res) => {
    const name = (req.body.name || req.body.fullName || '').trim();
    const { phone, email, password } = req.body;
    if (!name || !phone || !password) {
      return errorResponse(res, 'Name, phone number, and password are required', 400);
    }

    const user = await AuthService.registerCustomer({
      name,
      phone,
      email,
      password,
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

  // Phone OTP Request
  requestPhoneOtp: asyncHandler(async (req, res) => {
    const { phone, purpose } = req.body;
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

  // Phone OTP Verify / Login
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

    if (result.refreshToken) {
      if (result.refreshToken) {
      setAuthCookies(res, result.refreshToken, req);
    }
    }

    return successResponse(res, result, 'Verification successful', 200);
  }),

  // Customer Password Login
  loginCustomer: asyncHandler(async (req, res) => {
    const { phone, password, deviceInfo } = req.body;
    if (!phone || !password) {
      return errorResponse(res, 'Phone number and password are required', 400);
    }

    const result = await AuthService.loginCustomer({
      phone,
      password,
      deviceInfo,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });

    if (result.refreshToken) {
      setAuthCookies(res, result.refreshToken, req);
    }
    return successResponse(res, result, 'Login successful', 200);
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

  // Delivery Partner Login
  loginPartner: asyncHandler(async (req, res) => {
    const { phone, pin, otp, deviceInfo } = req.body;
    if (!phone) {
      return errorResponse(res, 'Phone number is required', 400);
    }

    const result = await AuthService.loginPartner({
      phone,
      pin,
      otp,
      deviceInfo,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });

    if (result.refreshToken) {
      setAuthCookies(res, result.refreshToken, req);
    }
    return successResponse(res, result, 'Delivery partner login successful', 200);
  }),

  // Refresh Token Rotation
  refreshToken: asyncHandler(async (req, res) => {
    const token = req.body?.refreshToken || req.cookies?.refreshToken;
    if (!token) {
      return errorResponse(res, 'Refresh token is required in body or cookie', 400);
    }

    const result = await AuthService.refreshTokens({
      refreshToken: token,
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
      userId: req.userId,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });

    clearAuthCookies(res);
    return successResponse(res, null, 'All sessions terminated successfully', 200);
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
      return errorResponse(res, 'Email address and verification code are required', 400);
    }

    const result = await AuthService.confirmEmailVerification({
      email,
      code,
    });

    return successResponse(res, result, result.message, 200);
  }),

  // Forgot Password Request
  forgotPassword: asyncHandler(async (req, res) => {
    const { target, method } = req.body;
    if (!target) {
      return errorResponse(res, 'Phone or email target is required', 400);
    }

    const result = await AuthService.forgotPassword({
      target,
      method,
      ip: req.ip,
    });

    return successResponse(res, result, result.message, 200);
  }),

  // Reset Password via Code
  resetPassword: asyncHandler(async (req, res) => {
    const { target, code, newPassword } = req.body;
    if (!target || !code || !newPassword) {
      return errorResponse(res, 'Target, code, and newPassword are required', 400);
    }

    const result = await AuthService.resetPassword({
      target,
      code,
      newPassword,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });

    clearAuthCookies(res);
    return successResponse(res, result, result.message, 200);
  }),

  // Change Password (Logged In)
  changePassword: asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return errorResponse(res, 'Current password and new password are required', 400);
    }

    const result = await AuthService.changePassword({
      userId: req.userId,
      currentPassword,
      newPassword,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });

    clearAuthCookies(res);
    return successResponse(res, result, result.message, 200);
  }),

  // Current User (GET /me)
  getMe: asyncHandler(async (req, res) => {
    const result = await AuthService.getMe(req.userId);
    return successResponse(res, result, 'User profile retrieved successfully', 200);
  }),
};
