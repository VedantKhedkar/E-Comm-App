import { prisma } from '../../db/prisma.js';
import {
  comparePassword,
  generateAccessToken,
  generateRefreshToken,
  hashToken,
  generateOtp,
  hashOtp,
  verifyOtp,
} from './auth.security.js';
import { getSmsProvider } from './providers/sms.provider.js';
import { getEmailProvider } from './providers/email.provider.js';
import { logAuthEvent } from './auth.audit.js';

const STAFF_ROLES = [
  'STORE_OWNER',
  'STORE_MANAGER',
  'CATALOG_MANAGER',
  'SUPPORT_LEAD',
  'ACCOUNTS_EXEC',
  'ADMIN',
];

function canonicalPhone(raw) {
  const str = String(raw || '').trim();
  const digits = str.replace(/\D/g, '');
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith('91')) return `+${digits}`;
  return str;
}

async function findUserByPhone(raw) {
  const str = String(raw || '').trim();
  const digits = str.replace(/\D/g, '');
  const last10 = digits.length >= 10 ? digits.slice(-10) : '';
  return prisma.user.findFirst({
    where: {
      OR: [
        { phone: str },
        ...(last10
          ? [
              { phone: `+91${last10}` },
              { phone: `+91 ${last10.slice(0, 5)} ${last10.slice(5)}` },
              { phone: last10 },
            ]
          : []),
      ],
    },
  });
}

function sanitizeUser(user) {
  if (!user) return null;
  const sanitized = { ...user };
  delete sanitized.passwordHash;
  delete sanitized.failedLoginAttempts;
  delete sanitized.lockedUntil;
  return sanitized;
}

export class AuthService {
  /**
   * Customer Registration (name, phone, optional email; no password; creates unverified account)
   */
  static async registerCustomer({ name, phone, email, ip, userAgent }) {
    const normalizedPhone = canonicalPhone(phone);
    const normalizedEmail = email ? email.trim().toLowerCase() : null;

    // Reject if phone or email already belongs to ANY account (customer, partner, or staff)
    const existingByPhone = await findUserByPhone(normalizedPhone);
    if (existingByPhone) {
      const err = new Error('Phone number is already registered');
      err.statusCode = 409;
      throw err;
    }

    if (normalizedEmail) {
      const existingByEmail = await prisma.user.findUnique({
        where: { email: normalizedEmail },
      });
      if (existingByEmail) {
        const err = new Error('Email address is already registered');
        err.statusCode = 409;
        throw err;
      }
    }

    const customerRole = await prisma.role.findUnique({ where: { slug: 'customer' } });

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        phone: normalizedPhone,
        email: normalizedEmail,
        passwordHash: null,
        role: 'CUSTOMER',
        roleId: customerRole?.id,
        phoneVerifiedAt: null,
        emailVerifiedAt: null,
        isActive: true,
      },
    });

    await logAuthEvent({
      action: 'REGISTER_SUCCESS',
      userId: user.id,
      ip,
      userAgent,
      details: { role: 'CUSTOMER', phone: normalizedPhone },
    });

    return sanitizeUser(user);
  }

  /**
   * Customer Phone OTP Request (CUSTOMER role only)
   */
  static async requestPhoneOtp({ phone, purpose = 'LOGIN' }) {
    const validPurposes = ['LOGIN', 'PHONE_VERIFICATION', 'ACCOUNT_DELETION'];
    if (!validPurposes.includes(purpose)) {
      const err = new Error('Invalid OTP purpose');
      err.statusCode = 400;
      throw err;
    }

    const targetPhone = canonicalPhone(phone);

    if (purpose === 'LOGIN') {
      const user = await findUserByPhone(phone);
      if (!user) {
        const err = new Error('No account found, please register');
        err.statusCode = 404;
        throw err;
      }
      if (user.role !== 'CUSTOMER') {
        const err = new Error('Invalid login credentials');
        err.statusCode = 401;
        throw err;
      }
      if (!user.isActive || user.deletedAt) {
        const err = new Error('Your account has been deactivated. Please contact support.');
        err.statusCode = 403;
        throw err;
      }
    }

    return AuthService._issueOtp({ target: targetPhone, purpose });
  }

  /**
   * Customer Phone OTP Verify / Login (CUSTOMER role only)
   */
  static async verifyPhoneOtp({ phone, code, purpose = 'LOGIN', deviceInfo, ip, userAgent }) {
    const targetPhone = canonicalPhone(phone);
    let user = null;

    if (purpose === 'LOGIN') {
      user = await findUserByPhone(phone);
      if (!user || user.role !== 'CUSTOMER') {
        const err = new Error('Invalid login credentials');
        err.statusCode = 401;
        throw err;
      }
      if (!user.isActive || user.deletedAt) {
        const err = new Error('Your account has been deactivated. Please contact support.');
        err.statusCode = 403;
        throw err;
      }
    }

    await AuthService._consumeOtp({ target: targetPhone, purpose, code });

    if (purpose === 'PHONE_VERIFICATION') {
      const found = await findUserByPhone(phone);
      if (found) {
        await prisma.user.update({
          where: { id: found.id },
          data: { phoneVerifiedAt: new Date() },
        });
      }
      return { message: 'Phone number verified successfully' };
    }

    if (purpose === 'LOGIN') {
      if (!user.phoneVerifiedAt) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: { phoneVerifiedAt: new Date() },
        });
      }

      const accessToken = generateAccessToken(user);
      const refreshData = generateRefreshToken();

      await prisma.refreshToken.create({
        data: {
          userId: user.id,
          hashedToken: refreshData.hashedToken,
          familyId: refreshData.familyId,
          clientType: 'customer',
          deviceInfo: deviceInfo || 'Customer Mobile Client',
          expiresAt: refreshData.expiresAt,
        },
      });

      await logAuthEvent({
        action: 'LOGIN_SUCCESS',
        userId: user.id,
        ip,
        userAgent,
        details: { method: 'PHONE_OTP', role: user.role },
      });

      return {
        user: sanitizeUser(user),
        accessToken,
        refreshToken: refreshData.token,
        expiresIn: '15m',
      };
    }

    return { message: 'OTP verified successfully' };
  }

  /**
   * Delivery Partner Phone OTP Request (DELIVERY_PARTNER role only)
   */
  static async requestPartnerOtp({ phone, ip }) {
    const targetPhone = canonicalPhone(phone);
    const user = await findUserByPhone(phone);

    const genericError = new Error('Invalid delivery partner credentials');
    genericError.statusCode = 401;

    if (!user || user.role !== 'DELIVERY_PARTNER') {
      await logAuthEvent({
        action: 'PARTNER_LOGIN_FAILED',
        ip,
        details: { phone: targetPhone, reason: 'INVALID_ROLE_OR_MISSING' },
      });
      throw genericError;
    }

    const partnerProfile = await prisma.deliveryPartner.findFirst({
      where: { phone: user.phone },
    });

    if (!user.isActive || user.deletedAt || (partnerProfile && !partnerProfile.isActive)) {
      const err = new Error('Delivery partner account is deactivated. Contact hub operations.');
      err.statusCode = 403;
      throw err;
    }

    return AuthService._issueOtp({ target: targetPhone, purpose: 'PARTNER_LOGIN' });
  }

  /**
   * Delivery Partner Phone OTP Verify / Login (DELIVERY_PARTNER role only)
   */
  static async verifyPartnerOtp({ phone, code, deviceInfo, ip, userAgent }) {
    const targetPhone = canonicalPhone(phone);
    const user = await findUserByPhone(phone);

    const genericError = new Error('Invalid delivery partner credentials');
    genericError.statusCode = 401;

    if (!user || user.role !== 'DELIVERY_PARTNER') {
      await logAuthEvent({
        action: 'PARTNER_LOGIN_FAILED',
        ip,
        userAgent,
        details: { phone: targetPhone, reason: 'INVALID_ROLE_OR_MISSING' },
      });
      throw genericError;
    }

    const partnerProfile = await prisma.deliveryPartner.findFirst({
      where: { phone: user.phone },
    });

    if (!user.isActive || user.deletedAt || (partnerProfile && !partnerProfile.isActive)) {
      const err = new Error('Delivery partner account is deactivated. Contact hub operations.');
      err.statusCode = 403;
      throw err;
    }

    await AuthService._consumeOtp({ target: targetPhone, purpose: 'PARTNER_LOGIN', code });

    if (!user.phoneVerifiedAt) {
      await prisma.user.update({
        where: { id: user.id },
        data: { phoneVerifiedAt: new Date() },
      });
    }

    const accessToken = generateAccessToken(user);
    const refreshData = generateRefreshToken();

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        hashedToken: refreshData.hashedToken,
        familyId: refreshData.familyId,
        clientType: 'partner',
        deviceInfo: deviceInfo || 'Delivery Partner App',
        expiresAt: refreshData.expiresAt,
      },
    });

    await logAuthEvent({
      action: 'PARTNER_LOGIN_SUCCESS',
      userId: user.id,
      ip,
      userAgent,
      details: { method: 'PHONE_OTP', partnerCode: partnerProfile?.code },
    });

    return {
      user: sanitizeUser(user),
      partner: partnerProfile,
      accessToken,
      refreshToken: refreshData.token,
      expiresIn: '15m',
    };
  }

  /**
   * Admin & Staff Login (Web Admin only, email or phone + password)
   */
  static async loginAdmin({ identifier, password, deviceInfo, ip, userAgent }) {
    const raw = identifier.trim();
    const isEmail = raw.includes('@');

    let user;
    const include = {
      staffProfile: true,
      assignedRole: {
        include: {
          permissions: {
            include: { permission: true },
          },
        },
      },
    };

    if (isEmail) {
      user = await prisma.user.findFirst({
        where: { email: raw.toLowerCase() },
        include,
      });
    } else {
      const byPhone = await findUserByPhone(raw);
      if (byPhone) {
        user = await prisma.user.findUnique({ where: { id: byPhone.id }, include });
      }
    }

    const genericError = new Error('Invalid admin credentials');
    genericError.statusCode = 401;

    if (!user || !STAFF_ROLES.includes(user.role)) {
      await logAuthEvent({
        action: 'ADMIN_LOGIN_FAILED',
        ip,
        userAgent,
        details: { identifier: raw, reason: 'INVALID_ROLE' },
      });
      throw genericError;
    }

    if (user.lockedUntil && user.lockedUntil > new Date()) {
      const remainingMinutes = Math.ceil((user.lockedUntil.getTime() - Date.now()) / (60 * 1000));
      const lockError = new Error(
        `Admin account locked due to too many failed attempts. Try again in ${remainingMinutes} minutes.`
      );
      lockError.statusCode = 423;
      throw lockError;
    }

    if (!user.isActive || user.deletedAt) {
      const deactError = new Error('Staff account is inactive or disabled. Contact administrator.');
      deactError.statusCode = 403;
      throw deactError;
    }

    const isMatch = await comparePassword(password, user.passwordHash || '');
    if (!isMatch) {
      const attempts = user.failedLoginAttempts + 1;
      const willLock = attempts >= 5;
      const lockedUntil = willLock ? new Date(Date.now() + 15 * 60 * 1000) : null;

      await prisma.user.update({
        where: { id: user.id },
        data: { failedLoginAttempts: attempts, lockedUntil },
      });

      await logAuthEvent({
        action: willLock ? 'ACCOUNT_LOCKED' : 'ADMIN_LOGIN_FAILED',
        userId: user.id,
        ip,
        userAgent,
        details: { attempts, locked: willLock },
      });

      throw genericError;
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { failedLoginAttempts: 0, lockedUntil: null },
    });

    if (user.staffProfile) {
      await prisma.staffProfile.update({
        where: { id: user.staffProfile.id },
        data: { lastLoginAt: new Date() },
      });
    }

    const accessToken = generateAccessToken(user);
    const refreshData = generateRefreshToken();

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        hashedToken: refreshData.hashedToken,
        familyId: refreshData.familyId,
        clientType: 'admin',
        deviceInfo: deviceInfo || 'Admin Web Dashboard',
        expiresAt: refreshData.expiresAt,
      },
    });

    await logAuthEvent({
      action: 'ADMIN_LOGIN_SUCCESS',
      userId: user.id,
      ip,
      userAgent,
      details: { role: user.role, employeeId: user.staffProfile?.employeeId },
    });

    const permissions =
      user.role === 'STORE_OWNER'
        ? ['*']
        : user.assignedRole?.permissions.map((p) => p.permission.slug) || [];

    return {
      user: sanitizeUser(user),
      permissions,
      accessToken,
      refreshToken: refreshData.token,
      expiresIn: '15m',
    };
  }

  /**
   * Refresh Token Rotation (enforces matching clientType and active status)
   */
  static async refreshTokens({ refreshToken, clientType = 'customer', deviceInfo, ip, userAgent }) {
    if (!refreshToken) {
      const err = new Error('Refresh token is required');
      err.statusCode = 400;
      throw err;
    }

    const tokenHash = hashToken(refreshToken.trim());
    const tokenRecord = await prisma.refreshToken.findUnique({
      where: { hashedToken: tokenHash },
      include: { user: true },
    });

    if (!tokenRecord) {
      const err = new Error('Invalid refresh token');
      err.statusCode = 401;
      throw err;
    }

    // Enforce clientType isolation: refresh tokens only work through the client type they were issued for
    if (tokenRecord.clientType && tokenRecord.clientType !== clientType) {
      const mismatchErr = new Error('Refresh token is not valid for this client type');
      mismatchErr.statusCode = 403;
      throw mismatchErr;
    }

    // TOKEN REUSE DETECTION (with 60s grace window for concurrent requests)
    if (tokenRecord.revokedAt !== null) {
      const msSinceRevoked = Date.now() - new Date(tokenRecord.revokedAt).getTime();
      if (tokenRecord.replacedById && msSinceRevoked <= 60000) {
        const user = tokenRecord.user;
        if (user && user.isActive && !user.deletedAt) {
          const nextAccessToken = generateAccessToken(user);
          return {
            accessToken: nextAccessToken,
            refreshToken: null,
            expiresIn: 900,
          };
        }
      }

      await prisma.refreshToken.updateMany({
        where: { familyId: tokenRecord.familyId },
        data: { revokedAt: new Date() },
      });

      await logAuthEvent({
        action: 'REFRESH_TOKEN_REUSE_DETECTED',
        userId: tokenRecord.userId,
        ip,
        userAgent,
        details: { familyId: tokenRecord.familyId },
      });

      const reuseErr = new Error(
        'Refresh token reuse detected. All sessions have been revoked for your security.'
      );
      reuseErr.statusCode = 403;
      throw reuseErr;
    }

    if (tokenRecord.expiresAt < new Date()) {
      const expErr = new Error('Refresh token has expired. Please log in again.');
      expErr.statusCode = 401;
      throw expErr;
    }

    const user = tokenRecord.user;
    if (!user || !user.isActive || user.deletedAt) {
      const deactErr = new Error('User account is deactivated');
      deactErr.statusCode = 403;
      throw deactErr;
    }

    if (user.role === 'DELIVERY_PARTNER') {
      const partnerProfile = await prisma.deliveryPartner.findFirst({
        where: { phone: user.phone },
      });
      if (partnerProfile && !partnerProfile.isActive) {
        const deactErr = new Error('Delivery partner account is deactivated');
        deactErr.statusCode = 403;
        throw deactErr;
      }
    }

    await prisma.refreshToken.update({
      where: { id: tokenRecord.id },
      data: { revokedAt: new Date() },
    });

    const nextRefresh = generateRefreshToken(tokenRecord.familyId);
    const nextAccessToken = generateAccessToken(user);

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        hashedToken: nextRefresh.hashedToken,
        familyId: tokenRecord.familyId,
        clientType: tokenRecord.clientType || clientType,
        deviceInfo: deviceInfo || tokenRecord.deviceInfo,
        expiresAt: nextRefresh.expiresAt,
        replacedById: tokenRecord.id,
      },
    });

    return {
      accessToken: nextAccessToken,
      refreshToken: nextRefresh.token,
      expiresIn: '15m',
    };
  }

  /**
   * Logout (revokes specific refresh token)
   */
  static async logout({ refreshToken, ip, userAgent }) {
    if (refreshToken) {
      const tokenHash = hashToken(refreshToken.trim());
      const tokenRecord = await prisma.refreshToken.findUnique({
        where: { hashedToken: tokenHash },
      });

      if (tokenRecord) {
        await prisma.refreshToken.update({
          where: { id: tokenRecord.id },
          data: { revokedAt: new Date() },
        });

        await logAuthEvent({
          action: 'LOGOUT',
          userId: tokenRecord.userId,
          ip,
          userAgent,
        });
      }
    }

    return { message: 'Logged out successfully' };
  }

  /**
   * Logout All Sessions (revokes all refresh tokens for user)
   */
  static async logoutAll({ userId, ip, userAgent }) {
    await prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    await logAuthEvent({
      action: 'LOGOUT_ALL_SESSIONS',
      userId,
      ip,
      userAgent,
    });

    return { message: 'All active sessions have been terminated' };
  }

  /**
   * Request Email Verification Code
   */
  static async requestEmailVerification({ email }) {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

    if (!user) {
      return { message: 'If this email is registered, a verification code has been sent.' };
    }

    const recentOtp = await prisma.otpCode.findFirst({
      where: {
        target: normalizedEmail,
        purpose: 'EMAIL_VERIFICATION',
        consumedAt: null,
        resendAvailableAt: { gt: new Date() },
      },
    });

    if (recentOtp) {
      const secondsRemaining = Math.ceil((recentOtp.resendAvailableAt.getTime() - Date.now()) / 1000);
      const err = new Error(`Please wait ${secondsRemaining}s before requesting a new verification code`);
      err.statusCode = 429;
      throw err;
    }

    const otp = generateOtp();
    const hashed = hashOtp(otp);
    const now = Date.now();

    await prisma.otpCode.updateMany({
      where: { target: normalizedEmail, purpose: 'EMAIL_VERIFICATION', consumedAt: null },
      data: { consumedAt: new Date() },
    });

    await prisma.otpCode.create({
      data: {
        target: normalizedEmail,
        purpose: 'EMAIL_VERIFICATION',
        hashedCode: hashed,
        expiresAt: new Date(now + 5 * 60 * 1000),
        resendAvailableAt: new Date(now + 30 * 1000),
        attempts: 0,
        maxAttempts: 5,
      },
    });

    await getEmailProvider().sendEmail(
      normalizedEmail,
      'Verify Your BharatEcommerce Email',
      `Your verification code is: ${otp}`
    );

    return { message: 'If this email is registered, a verification code has been sent.' };
  }

  /**
   * Confirm Email Verification
   */
  static async confirmEmailVerification({ email, code }) {
    const normalizedEmail = email.trim().toLowerCase();

    const otpRecord = await prisma.otpCode.findFirst({
      where: {
        target: normalizedEmail,
        purpose: 'EMAIL_VERIFICATION',
        consumedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!otpRecord || !verifyOtp(code.trim(), otpRecord.hashedCode)) {
      const err = new Error('Invalid or expired verification code');
      err.statusCode = 400;
      throw err;
    }

    await prisma.otpCode.update({
      where: { id: otpRecord.id },
      data: { consumedAt: new Date() },
    });

    await prisma.user.update({
      where: { email: normalizedEmail },
      data: { emailVerifiedAt: new Date() },
    });

    return { message: 'Email address verified successfully' };
  }

  /**
   * Get Current Authenticated User Profile & Permissions (/me)
   */
  static async getMe(userId) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        staffProfile: true,
        assignedRole: {
          include: {
            permissions: {
              include: { permission: true },
            },
          },
        },
      },
    });

    if (!user) {
      const err = new Error('User not found');
      err.statusCode = 404;
      throw err;
    }

    const permissions =
      user.role === 'STORE_OWNER'
        ? ['*']
        : user.assignedRole?.permissions.map((p) => p.permission.slug) || [];

    return {
      user: sanitizeUser(user),
      permissions,
    };
  }

  // =========================================================================
  // Internal OTP Helpers (30s cooldown, 5m expiry, max 5 attempts, no reuse)
  // =========================================================================
  static async _issueOtp({ target, purpose }) {
    const recentOtp = await prisma.otpCode.findFirst({
      where: {
        target,
        purpose,
        consumedAt: null,
        resendAvailableAt: { gt: new Date() },
      },
    });

    if (recentOtp) {
      const secondsRemaining = Math.ceil((recentOtp.resendAvailableAt.getTime() - Date.now()) / 1000);
      const err = new Error(`Please wait ${secondsRemaining}s before requesting a new OTP`);
      err.statusCode = 429;
      throw err;
    }

    const otp = generateOtp();
    const hashed = hashOtp(otp);
    const now = Date.now();
    const expiresAt = new Date(now + 5 * 60 * 1000); // 5 minutes
    const resendAvailableAt = new Date(now + 30 * 1000); // 30 seconds cooldown

    await prisma.otpCode.updateMany({
      where: { target, purpose, consumedAt: null },
      data: { consumedAt: new Date() },
    });

    await prisma.otpCode.create({
      data: {
        target,
        purpose,
        hashedCode: hashed,
        expiresAt,
        resendAvailableAt,
        attempts: 0,
        maxAttempts: 5,
      },
    });

    await getSmsProvider().sendOtp(target, otp, purpose);

    return {
      message: 'OTP sent successfully',
      target,
      expiresInSeconds: 300,
      resendAvailableInSeconds: 30,
    };
  }

  static async _consumeOtp({ target, purpose, code }) {
    const otpRecord = await prisma.otpCode.findFirst({
      where: {
        target,
        purpose,
        consumedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!otpRecord) {
      const err = new Error('Invalid or expired OTP');
      err.statusCode = 400;
      throw err;
    }

    if (otpRecord.attempts >= otpRecord.maxAttempts) {
      await prisma.otpCode.update({
        where: { id: otpRecord.id },
        data: { consumedAt: new Date() },
      });
      const err = new Error('Maximum verification attempts exceeded. Please request a new OTP.');
      err.statusCode = 400;
      throw err;
    }

    const nextAttempts = otpRecord.attempts + 1;
    await prisma.otpCode.update({
      where: { id: otpRecord.id },
      data: { attempts: nextAttempts },
    });

    const isValid = verifyOtp(String(code || '').trim(), otpRecord.hashedCode);
    if (!isValid) {
      const err = new Error('Invalid or expired OTP');
      err.statusCode = 400;
      throw err;
    }

    await prisma.otpCode.update({
      where: { id: otpRecord.id },
      data: { consumedAt: new Date() },
    });

    return otpRecord;
  }
}
