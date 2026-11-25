import { prisma } from '../../db/prisma.js';

/**
 * Audit Logger for Authentication & Security Events
 * Strictly ensures no passwords, hashes, tokens, or plaintext OTPs are ever logged.
 */
export async function logAuthEvent({
  action,
  userId = null,
  userName = null,
  userEmail = null,
  ip = null,
  userAgent = null,
  details = {},
}) {
  try {
    // Sanitize any potential secret keys if passed accidentally
    const sanitizedDetails = { ...details };
    delete sanitizedDetails.password;
    delete sanitizedDetails.newPassword;
    delete sanitizedDetails.currentPassword;
    delete sanitizedDetails.token;
    delete sanitizedDetails.refreshToken;
    delete sanitizedDetails.accessToken;
    delete sanitizedDetails.code;
    delete sanitizedDetails.otp;
    delete sanitizedDetails.passwordHash;

    await prisma.auditLog.create({
      data: {
        actorId: userId,
        actorName: userName || 'Guest / Visitor',
        actorEmail: userEmail || 'auth-events@bharatecommerce.in',
        module: 'auth',
        action,
        ipAddress: ip || '127.0.0.1',
        userAgent: userAgent || 'Unknown',
        details: sanitizedDetails,
      },
    });
  } catch (err) {
    console.error('Failed to write auth audit log:', err.message);
  }
}
