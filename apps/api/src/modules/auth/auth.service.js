import crypto from 'crypto';
import { prisma } from '../../db/prisma.js';
import {
  hashPassword,
  comparePassword,
  passwordSchema,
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
   * Customer Registration (creates unverified account)
   */
  static async registerCustomer({ name, phone, email, password, ip, userAgent }) {
    // Validate password policy
    passwordSchema.parse(password);

    const normalizedPhone = phone.trim();
    const normalizedEmail = email ? email.trim().toLowerCase() : null;

    // Check unique constraints
    const existing = await prisma.user.findFirst({
      where: {
        OR: [
          { phone: normalizedPhone },
          ...(normalizedEmail ? [{ email: normalizedEmail }] : []),
        ],
      },
    });

    if (existing) {
      const err = new Error(
        existing.phone === normalizedPhone
          ? 'Phone number is already registered'
          : 'Email address is already registered'
      );
      err.statusCode = 409;
      throw err;
    }

    const passwordHashed = await hashPassword(password);

    // Find default customer role
    const customerRole = await prisma.role.findUnique({ where: { slug: 'customer' } });

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        phone: normalizedPhone,
        email: normalizedEmail,
        passwordHash: passwordHashed,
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
   * Request Phone OTP (for login, verification, or password reset)
   */
  static async requestPhoneOtp({ phone, purpose = 'LOGIN', ip }) {
    const validPurposes = ['LOGIN', 'PHONE_VERIFICATION', 'PASSWORD_RESET'];
    if (!validPurposes.includes(purpose)) {
      const err = new Error('Invalid OTP purpose');
      err.statusCode = 400;
      throw err;
    }

    const normalizedPhone = phone.trim();

    // Check 30-second cooldown on active OTP
    const recentOtp = await prisma.otpCode.findFirst({
      where: {
        target: normalizedPhone,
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

    // Generate random 6-digit OTP
    const otp = generateOtp();
    const hashed = hashOtp(otp);
    const now = Date.now();
    const expiresAt = new Date(now + 5 * 60 * 1000); // 5 minutes
    const resendAvailableAt = new Date(now + 30 * 1000); // 30 seconds cooldown

    // Invalidate earlier active OTPs for this target & purpose
    await prisma.otpCode.updateMany({
      where: {
        target: normalizedPhone,
        purpose,
        consumedAt: null,
      },
      data: {
        consumedAt: new Date(),
      },
    });

    // Create new OTP record
    await prisma.otpCode.create({
      data: {
        target: normalizedPhone,
        purpose,
        hashedCode: hashed,
        expiresAt,
        resendAvailableAt,
        attempts: 0,
        maxAttempts: 5,
      },
    });

    // Send via SMS provider (logs to console in dev mode, safe fail in prod)
    await getSmsProvider().sendOtp(normalizedPhone, otp, purpose);

    return {
      message: 'OTP sent successfully',
      target: normalizedPhone,
      expiresInSeconds: 300,
      resendAvailableInSeconds: 30,
    };
  }

  /**
   * Verify Phone OTP (for login or phone verification)
   */
  static async verifyPhoneOtp({ phone, code, purpose = 'LOGIN', deviceInfo, ip, userAgent }) {
    const normalizedPhone = phone.trim();

    const otpRecord = await prisma.otpCode.findFirst({
      where: {
        target: normalizedPhone,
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

    // Increment attempts
    await prisma.otpCode.update({
      where: { id: otpRecord.id },
      data: { attempts: { increment: 1 } },
    });

    const isValid = verifyOtp(code.trim(), otpRecord.hashedCode);
    if (!isValid) {
      const err = new Error('Invalid or expired OTP');
      err.statusCode = 400;
      throw err;
    }

    // Mark consumed
    await prisma.otpCode.update({
      where: { id: otpRecord.id },
      data: { consumedAt: new Date() },
    });

    // For PHONE_VERIFICATION: update user record
    if (purpose === 'PHONE_VERIFICATION') {
      const user = await prisma.user.findUnique({ where: { phone: normalizedPhone } });
      if (user) {
        await prisma.user.update({
          where: { id: user.id },
          data: { phoneVerifiedAt: new Date() },
        });
      }
      return { message: 'Phone number verified successfully' };
    }

    // For LOGIN: find or create customer, then issue tokens
    if (purpose === 'LOGIN') {
      let user = await prisma.user.findUnique({ where: { phone: normalizedPhone } });

      if (!user) {
        const customerRole = await prisma.role.findUnique({ where: { slug: 'customer' } });
        user = await prisma.user.create({
          data: {
            phone: normalizedPhone,
            role: 'CUSTOMER',
            roleId: customerRole?.id,
            phoneVerifiedAt: new Date(),
            isActive: true,
          },
        });
      } else {
        if (!user.isActive || user.deletedAt) {
          const err = new Error('Your account has been deactivated. Please contact support.');
          err.statusCode = 403;
          throw err;
        }
        if (!user.phoneVerifiedAt) {
          user = await prisma.user.update({
            where: { id: user.id },
            data: { phoneVerifiedAt: new Date() },
          });
        }
      }

      // Generate Tokens
      const accessToken = generateAccessToken(user);
      const refreshData = generateRefreshToken();

      await prisma.refreshToken.create({
        data: {
          userId: user.id,
          hashedToken: refreshData.hashedToken,
          familyId: refreshData.familyId,
          deviceInfo: deviceInfo || 'Mobile Client',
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
   * Customer Login via Phone + Password
   */
  static async loginCustomer({ phone, password, deviceInfo, ip, userAgent }) {
    const rawPhone = String(phone || '').trim();
    const cleanDigits = rawPhone.replace(/\D/g, '');
    const user = await prisma.user.findFirst({
      where: {
        role: 'CUSTOMER',
        OR: [
          { phone: rawPhone },
          ...(cleanDigits.length >= 10
            ? [
                { phone: `+91 ${cleanDigits.slice(-10, -5)} ${cleanDigits.slice(-5)}` },
                { phone: `+91${cleanDigits.slice(-10)}` },
                { phone: cleanDigits.slice(-10) },
              ]
            : []),
        ],
      },
    });

    // Generic error message to prevent account enumeration
    const genericError = new Error('Invalid phone number or password');
    genericError.statusCode = 401;

    if (!user || user.role !== 'CUSTOMER') {
      await logAuthEvent({ action: 'LOGIN_FAILED', ip, userAgent, details: { phone: normalizedPhone, reason: 'NOT_FOUND' } });
      throw genericError;
    }

    // Check account lockout
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      const remainingMinutes = Math.ceil((user.lockedUntil.getTime() - Date.now()) / (60 * 1000));
      const lockError = new Error(`Account is temporarily locked due to too many failed attempts. Try again in ${remainingMinutes} minutes.`);
      lockError.statusCode = 423;
      throw lockError;
    }

    // Check active / deleted
    if (!user.isActive || user.deletedAt) {
      const deactError = new Error('Your account has been deactivated. Please contact customer support.');
      deactError.statusCode = 403;
      throw deactError;
    }

    // Verify password
    const isMatch = await comparePassword(password, user.passwordHash || '');
    if (!isMatch) {
      const attempts = user.failedLoginAttempts + 1;
      const willLock = attempts >= 5;
      const lockedUntil = willLock ? new Date(Date.now() + 15 * 60 * 1000) : null;

      await prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: attempts,
          lockedUntil,
        },
      });

      await logAuthEvent({
        action: willLock ? 'ACCOUNT_LOCKED' : 'LOGIN_FAILED',
        userId: user.id,
        ip,
        userAgent,
        details: { attempts, locked: willLock },
      });

      throw genericError;
    }

    // Successful login: reset failed attempts
    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
    });

    const accessToken = generateAccessToken(user);
    const refreshData = generateRefreshToken();

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        hashedToken: refreshData.hashedToken,
        familyId: refreshData.familyId,
        deviceInfo: deviceInfo || 'Customer Client',
        expiresAt: refreshData.expiresAt,
      },
    });

    await logAuthEvent({
      action: 'LOGIN_SUCCESS',
      userId: user.id,
      ip,
      userAgent,
      details: { method: 'PASSWORD', role: user.role },
    });

    return {
      user: sanitizeUser(user),
      accessToken,
      refreshToken: refreshData.token,
      expiresIn: '15m',
    };
  }

  /**
   * Admin & Staff Login (email or phone + password)
   */
  static async loginAdmin({ identifier, password, deviceInfo, ip, userAgent }) {
    const raw = identifier.trim();
    const isEmail = raw.includes('@');

    const user = await prisma.user.findFirst({
      where: isEmail
        ? { email: raw.toLowerCase() }
        : { phone: raw },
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

    const genericError = new Error('Invalid admin credentials');
    genericError.statusCode = 401;

    // Reject non-staff users or missing accounts
    if (!user || !STAFF_ROLES.includes(user.role)) {
      await logAuthEvent({ action: 'ADMIN_LOGIN_FAILED', ip, userAgent, details: { identifier: raw, reason: 'INVALID_ROLE' } });
      throw genericError;
    }

    // Check account lockout
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      const remainingMinutes = Math.ceil((user.lockedUntil.getTime() - Date.now()) / (60 * 1000));
      const lockError = new Error(`Admin account locked due to too many failed attempts. Try again in ${remainingMinutes} minutes.`);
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
        data: {
          failedLoginAttempts: attempts,
          lockedUntil,
        },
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

    // Reset attempts & update staff lastLoginAt
    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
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

    const permissions = user.role === 'STORE_OWNER'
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
   * Delivery Partner Login (phone + 4-digit PIN with lockout or phone + OTP)
   */
  static async loginPartner({ phone, pin, otp, password, deviceInfo, ip, userAgent }) {
    const normalizedPhone = phone.trim();

    const user = await prisma.user.findUnique({
      where: { phone: normalizedPhone },
    });

    const genericError = new Error('Invalid delivery partner credentials');
    genericError.statusCode = 401;

    if (!user || user.role !== 'DELIVERY_PARTNER') {
      await logAuthEvent({ action: 'PARTNER_LOGIN_FAILED', ip, userAgent, details: { phone: normalizedPhone } });
      throw genericError;
    }

    if (!user.isActive || user.deletedAt) {
      const deactError = new Error('Delivery partner account is deactivated. Contact hub operations.');
      deactError.statusCode = 403;
      throw deactError;
    }

    // Check account lockout (5 failed attempts = 15m lock)
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      const remainingMinutes = Math.ceil((user.lockedUntil.getTime() - Date.now()) / (60 * 1000));
      const lockError = new Error(`Account is temporarily locked due to too many failed attempts. Try again in ${remainingMinutes} minutes.`);
      lockError.statusCode = 423;
      throw lockError;
    }

    const partnerProfile = await prisma.deliveryPartner.findFirst({
      where: { phone: normalizedPhone },
    });

    const pinToVerify = pin || password;

    if (pinToVerify) {
      const isMatch =
        (partnerProfile?.pinHash && (await comparePassword(pinToVerify, partnerProfile.pinHash))) ||
        (user.passwordHash && (await comparePassword(pinToVerify, user.passwordHash)));

      if (!isMatch) {
        const nextFailed = (user.failedLoginAttempts || 0) + 1;
        const willLock = nextFailed >= 5;

        await prisma.user.update({
          where: { id: user.id },
          data: {
            failedLoginAttempts: nextFailed,
            lockedUntil: willLock ? new Date(Date.now() + 15 * 60 * 1000) : null,
          },
        });

        if (partnerProfile) {
          await prisma.deliveryPartner.update({
            where: { id: partnerProfile.id },
            data: {
              failedPinAttempts: nextFailed,
              lockedUntil: willLock ? new Date(Date.now() + 15 * 60 * 1000) : null,
            },
          });
        }

        await logAuthEvent({
          action: 'PARTNER_LOGIN_FAILED',
          userId: user.id,
          ip,
          userAgent,
          details: { failedAttempts: nextFailed, locked: willLock },
        });

        if (willLock) {
          const lockErr = new Error('Account is temporarily locked due to too many failed attempts. Try again in 15 minutes.');
          lockErr.statusCode = 423;
          throw lockErr;
        }

        throw genericError;
      }
    } else if (otp) {
      const otpRecord = await prisma.otpCode.findFirst({
        where: {
          target: normalizedPhone,
          purpose: 'LOGIN',
          consumedAt: null,
          expiresAt: { gt: new Date() },
        },
        orderBy: { createdAt: 'desc' },
      });

      if (!otpRecord || !verifyOtp(otp.trim(), otpRecord.hashedCode)) {
        throw genericError;
      }

      await prisma.otpCode.update({
        where: { id: otpRecord.id },
        data: { consumedAt: new Date() },
      });
    } else {
      const badReq = new Error('Either 4-digit PIN or OTP must be provided');
      badReq.statusCode = 400;
      throw badReq;
    }

    // Reset failed login attempts on successful login
    if (user.failedLoginAttempts > 0 || user.lockedUntil) {
      await prisma.user.update({
        where: { id: user.id },
        data: { failedLoginAttempts: 0, lockedUntil: null },
      });
      if (partnerProfile) {
        await prisma.deliveryPartner.update({
          where: { id: partnerProfile.id },
          data: { failedPinAttempts: 0, lockedUntil: null },
        });
      }
    }

    const accessToken = generateAccessToken(user);
    const refreshData = generateRefreshToken();

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        hashedToken: refreshData.hashedToken,
        familyId: refreshData.familyId,
        deviceInfo: deviceInfo || 'Rider Mobile App',
        expiresAt: refreshData.expiresAt,
      },
    });

    await logAuthEvent({
      action: 'PARTNER_LOGIN_SUCCESS',
      userId: user.id,
      ip,
      userAgent,
      details: { partnerCode: partnerProfile?.code },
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
   * Refresh Token Rotation with Family Reuse Detection
   */
  static async refreshTokens({ refreshToken, deviceInfo, ip, userAgent }) {
    if (!refreshToken) {
      const err = new Error('Refresh token is required');
      err.statusCode = 400;
      throw err;
    }

    const tokenHash = hashToken(refreshToken.trim());

    // Look up token by hash
    const tokenRecord = await prisma.refreshToken.findUnique({
      where: { hashedToken: tokenHash },
      include: { user: true },
    });

    if (!tokenRecord) {
      const err = new Error('Invalid refresh token');
      err.statusCode = 401;
      throw err;
    }

    // TOKEN REUSE DETECTION: If token was already revoked, revoke entire family
    // Include 60-second grace window for concurrent in-flight requests during automatic rotation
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

      const reuseErr = new Error('Refresh token reuse detected. All sessions have been revoked for your security.');
      reuseErr.statusCode = 403;
      throw reuseErr;
    }

    // Check expiry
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

    // Revoke old token
    await prisma.refreshToken.update({
      where: { id: tokenRecord.id },
      data: { revokedAt: new Date() },
    });

    // Generate new rotated refresh token in the same family
    const nextRefresh = generateRefreshToken(tokenRecord.familyId);
    const nextAccessToken = generateAccessToken(user);

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        hashedToken: nextRefresh.hashedToken,
        familyId: tokenRecord.familyId,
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
      where: {
        userId,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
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
  static async requestEmailVerification({ email, ip }) {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

    if (!user) {
      // Don't leak user existence
      return { message: 'If this email is registered, a verification code has been sent.' };
    }

    // Check 30s cooldown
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
        expiresAt: new Date(now + 5 * 60 * 1000), // 5 mins
        resendAvailableAt: new Date(now + 30 * 1000), // 30s cooldown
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
   * Forgot Password Request (by phone or email)
   */
  static async forgotPassword({ target, method = 'sms', ip }) {
    const normalized = target.trim();
    const isEmail = method === 'email' || normalized.includes('@');

    const user = await prisma.user.findFirst({
      where: isEmail
        ? { email: normalized.toLowerCase() }
        : { phone: normalized },
    });

    // Always respond with success to prevent user enumeration
    if (!user) {
      return { message: 'If an account exists, a password reset code has been dispatched.' };
    }

    const otp = generateOtp();
    const hashed = hashOtp(otp);
    const now = Date.now();

    await prisma.otpCode.updateMany({
      where: { target: normalized, purpose: 'PASSWORD_RESET', consumedAt: null },
      data: { consumedAt: new Date() },
    });

    await prisma.otpCode.create({
      data: {
        target: normalized,
        purpose: 'PASSWORD_RESET',
        hashedCode: hashed,
        expiresAt: new Date(now + 10 * 60 * 1000), // 10 mins
        attempts: 0,
        maxAttempts: 5,
      },
    });

    if (isEmail) {
      await getEmailProvider().sendEmail(
        user.email,
        'Reset Your BharatEcommerce Password',
        `Your password reset code is: ${otp}`
      );
    } else {
      await getSmsProvider().sendOtp(user.phone, otp, 'PASSWORD_RESET');
    }

    return { message: 'If an account exists, a password reset code has been dispatched.' };
  }

  /**
   * Reset Password (via OTP code, invalidates all sessions)
   */
  static async resetPassword({ target, code, newPassword, ip, userAgent }) {
    passwordSchema.parse(newPassword);

    const normalized = target.trim();
    const otpRecord = await prisma.otpCode.findFirst({
      where: {
        target: normalized,
        purpose: 'PASSWORD_RESET',
        consumedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!otpRecord || !verifyOtp(code.trim(), otpRecord.hashedCode)) {
      const err = new Error('Invalid or expired password reset code');
      err.statusCode = 400;
      throw err;
    }

    const user = await prisma.user.findFirst({
      where: normalized.includes('@')
        ? { email: normalized.toLowerCase() }
        : { phone: normalized },
    });

    if (!user) {
      const err = new Error('User not found');
      err.statusCode = 404;
      throw err;
    }

    const passwordHashed = await hashPassword(newPassword);
    const now = new Date();

    // Update password, reset lockout, set passwordChangedAt
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash: passwordHashed,
        passwordChangedAt: now,
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
    });

    // Mark OTP consumed
    await prisma.otpCode.update({
      where: { id: otpRecord.id },
      data: { consumedAt: now },
    });

    // Invalidate ALL sessions for this user
    await prisma.refreshToken.updateMany({
      where: { userId: user.id, revokedAt: null },
      data: { revokedAt: now },
    });

    await logAuthEvent({
      action: 'PASSWORD_RESET',
      userId: user.id,
      ip,
      userAgent,
    });

    return { message: 'Password has been reset successfully. Please log in with your new password.' };
  }

  /**
   * Change Password (logged-in user)
   */
  static async changePassword({ userId, currentPassword, newPassword, ip, userAgent }) {
    passwordSchema.parse(newPassword);

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      const err = new Error('User not found');
      err.statusCode = 404;
      throw err;
    }

    const isMatch = await comparePassword(currentPassword, user.passwordHash || '');
    if (!isMatch) {
      const err = new Error('Current password does not match');
      err.statusCode = 400;
      throw err;
    }

    const passwordHashed = await hashPassword(newPassword);
    const now = new Date();

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash: passwordHashed,
        passwordChangedAt: now,
      },
    });

    // Revoke all existing sessions
    await prisma.refreshToken.updateMany({
      where: { userId: user.id, revokedAt: null },
      data: { revokedAt: now },
    });

    await logAuthEvent({
      action: 'PASSWORD_CHANGED',
      userId: user.id,
      ip,
      userAgent,
    });

    return { message: 'Password changed successfully. Please log in again.' };
  }

  /**
   * Get Current Authenticated User Profile & Permissions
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

    const permissions = user.role === 'STORE_OWNER'
      ? ['*']
      : user.assignedRole?.permissions.map((p) => p.permission.slug) || [];

    return {
      user: sanitizeUser(user),
      permissions,
    };
  }
}
