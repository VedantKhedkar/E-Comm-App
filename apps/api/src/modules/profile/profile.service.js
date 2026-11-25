import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { prisma } from '../../db/prisma.js';

export const UNDELIVERED_ORDER_STATUSES = [
  'PLACED',
  'CONFIRMED',
  'PROCESSING',
  'PACKED',
  'SHIPPED',
  'DISPATCHED',
  'OUT_FOR_DELIVERY',
];

/**
 * Retrieves the authenticated customer's profile.
 */
export async function getProfile(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      phone: true,
      email: true,
      gender: true,
      dateOfBirth: true,
      avatarUrl: true,
      membershipTier: true,
      rewardCoins: true,
      phoneVerifiedAt: true,
      emailVerifiedAt: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) {
    throw { status: 404, message: 'User not found' };
  }

  return {
    ...user,
    phoneVerified: Boolean(user.phoneVerifiedAt),
    emailVerified: Boolean(user.emailVerifiedAt),
  };
}

/**
 * Updates the authenticated customer's profile.
 * - Changing email resets email verification.
 * - Changing phone requires an OTP sent to the new phone number.
 */
export async function updateProfile(userId, { name, gender, dateOfBirth, email, phone, phoneOtp }) {
  const currentUser = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!currentUser) {
    throw { status: 404, message: 'User not found' };
  }

  const updateData = {};

  if (name !== undefined) {
    const trimmed = String(name).trim();
    if (!trimmed) {
      throw { status: 400, message: 'Name cannot be empty' };
    }
    updateData.name = trimmed;
  }

  if (gender !== undefined) {
    updateData.gender = gender ? String(gender).trim() : null;
  }

  if (dateOfBirth !== undefined) {
    if (!dateOfBirth) {
      updateData.dateOfBirth = null;
    } else {
      const parsedDate = new Date(dateOfBirth);
      if (isNaN(parsedDate.getTime())) {
        throw { status: 400, message: 'Invalid date of birth' };
      }
      updateData.dateOfBirth = parsedDate;
    }
  }

  // Email update
  if (email !== undefined) {
    const trimmedEmail = email ? String(email).trim().toLowerCase() : null;
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      throw { status: 400, message: 'Invalid email address format' };
    }

    if (trimmedEmail !== currentUser.email) {
      if (trimmedEmail) {
        // Check uniqueness
        const existing = await prisma.user.findFirst({
          where: { email: trimmedEmail, id: { not: userId } },
        });
        if (existing) {
          throw { status: 409, message: 'Email address is already in use by another account' };
        }
      }
      updateData.email = trimmedEmail;
      // Resets email verification
      updateData.emailVerifiedAt = null;
    }
  }

  // Phone update requires OTP
  if (phone !== undefined) {
    const cleanPhone = String(phone).replace(/\D/g, '');
    const normalizedPhone = cleanPhone.length === 10 ? `+91${cleanPhone}` : `+${cleanPhone}`;

    if (!/^\+91[6-9]\d{9}$/.test(normalizedPhone)) {
      throw { status: 400, message: 'Valid 10-digit Indian mobile number is required' };
    }

    if (normalizedPhone !== currentUser.phone) {
      if (!phoneOtp) {
        throw {
          status: 400,
          message: 'Changing phone number requires OTP verification sent to the new number',
          errors: { requiresOtp: true, targetPhone: normalizedPhone },
        };
      }

      // Verify OTP
      const otpRecord = await prisma.otpCode.findFirst({
        where: {
          target: normalizedPhone,
          purpose: 'PHONE_CHANGE',
          expiresAt: { gt: new Date() },
        },
        orderBy: { createdAt: 'desc' },
      });

      if (!otpRecord) {
        throw { status: 400, message: 'Invalid or expired OTP for phone change' };
      }

      const isValidOtp = await bcrypt.compare(String(phoneOtp), otpRecord.hashedCode);
      if (!isValidOtp) {
        throw { status: 400, message: 'Incorrect OTP' };
      }

      // Check phone uniqueness
      const existingPhone = await prisma.user.findFirst({
        where: { phone: normalizedPhone, id: { not: userId } },
      });
      if (existingPhone) {
        throw { status: 409, message: 'Phone number is already associated with another account' };
      }

      updateData.phone = normalizedPhone;
      updateData.phoneVerifiedAt = new Date();

      // Invalidate used OTP
      await prisma.otpCode.delete({ where: { id: otpRecord.id } }).catch(() => {});
    }
  }

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: updateData,
    select: {
      id: true,
      name: true,
      phone: true,
      email: true,
      gender: true,
      dateOfBirth: true,
      avatarUrl: true,
      membershipTier: true,
      rewardCoins: true,
      phoneVerifiedAt: true,
      emailVerifiedAt: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return {
    ...updatedUser,
    phoneVerified: Boolean(updatedUser.phoneVerifiedAt),
    emailVerified: Boolean(updatedUser.emailVerifiedAt),
  };
}

/**
 * Sends an OTP for phone number change.
 */
export async function sendPhoneChangeOtp(userId, newPhone) {
  const cleanPhone = String(newPhone).replace(/\D/g, '');
  const normalizedPhone = cleanPhone.length === 10 ? `+91${cleanPhone}` : `+${cleanPhone}`;

  if (!/^\+91[6-9]\d{9}$/.test(normalizedPhone)) {
    throw { status: 400, message: 'Valid 10-digit Indian mobile number is required' };
  }

  // Check if phone already in use
  const existing = await prisma.user.findFirst({
    where: { phone: normalizedPhone, id: { not: userId } },
  });
  if (existing) {
    throw { status: 409, message: 'Phone number is already in use by another account' };
  }

  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const hashedCode = await bcrypt.hash(code, 10);
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  await prisma.otpCode.create({
    data: {
      target: normalizedPhone,
      purpose: 'PHONE_CHANGE',
      hashedCode,
      expiresAt,
    },
  });

  return {
    message: 'OTP sent to new phone number',
    target: normalizedPhone,
    expiresInSeconds: 600,
    devCode: process.env.NODE_ENV !== 'production' ? code : undefined,
  };
}

/**
 * Soft deletes and anonymizes user account.
 * Blocked if customer has active undelivered orders.
 */
export async function deleteAccount(userId, { password, otp }) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw { status: 404, message: 'User not found' };
  }

  // Confirm password or OTP
  if (user.passwordHash) {
    if (!password) {
      throw { status: 400, message: 'Account password is required to confirm deletion' };
    }
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw { status: 400, message: 'Incorrect password' };
    }
  } else if (otp) {
    const otpRecord = await prisma.otpCode.findFirst({
      where: {
        target: user.phone,
        purpose: 'ACCOUNT_DELETION',
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });
    if (!otpRecord) {
      throw { status: 400, message: 'Invalid or expired OTP for account deletion' };
    }
    const isValidOtp = await bcrypt.compare(String(otp), otpRecord.hashedCode);
    if (!isValidOtp) {
      throw { status: 400, message: 'Incorrect OTP' };
    }
    await prisma.otpCode.delete({ where: { id: otpRecord.id } }).catch(() => {});
  } else {
    throw { status: 400, message: 'Confirmation required: provide password or OTP' };
  }

  // Block deletion if user has active undelivered orders
  const activeOrders = await prisma.order.findMany({
    where: {
      customerId: userId,
      status: { in: UNDELIVERED_ORDER_STATUSES },
    },
    select: { id: true, orderNumber: true, status: true },
  });

  if (activeOrders.length > 0) {
    const orderNumbers = activeOrders.map((o) => o.orderNumber).join(', ');
    throw {
      status: 400,
      message: `Account cannot be deleted while you have active undelivered orders (${orderNumbers}). Please wait for delivery or cancel your active orders.`,
      activeOrdersCount: activeOrders.length,
    };
  }

  // Anonymize personal data in transaction
  const anonymizedPhone = `+910000000000_${user.id.slice(0, 8)}`;
  const anonymizedEmail = user.email ? `deleted_${user.id.slice(0, 8)}@anonymized.local` : null;

  await prisma.$transaction([
    // Anonymize user
    prisma.user.update({
      where: { id: userId },
      data: {
        name: 'Deleted User',
        phone: anonymizedPhone,
        email: anonymizedEmail,
        gender: null,
        dateOfBirth: null,
        avatarUrl: null,
        passwordHash: null,
        isActive: false,
        isAnonymized: true,
        anonymizedAt: new Date(),
        deletedAt: new Date(),
      },
    }),
    // Soft delete addresses
    prisma.address.updateMany({
      where: { userId, deletedAt: null },
      data: { deletedAt: new Date(), isDefault: false },
    }),
    // Revoke all sessions / refresh tokens
    prisma.refreshToken.deleteMany({
      where: { userId },
    }),
    // Clear cart
    prisma.cartItem.deleteMany({
      where: { userId },
    }),
    prisma.cart.deleteMany({
      where: { userId },
    }),
  ]);

  return {
    success: true,
    message: 'Your account and personal data have been soft-deleted and anonymized. Order history is retained for statutory tax record compliance.',
  };
}
