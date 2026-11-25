/**
 * BharatEcommerce — Expired Tokens and OTPs Cleanup Script
 * 
 * Safety Rules:
 * 1. Strictly touches ONLY `otp_codes` and `refresh_tokens`.
 * 2. Deletes expired OtpCode records (expiresAt < now OR consumedAt IS NOT NULL).
 * 3. Deletes expired or revoked RefreshToken records older than 30 days.
 * 4. NEVER touches users, products, orders, or any business data.
 */

import { prisma } from '../src/db/prisma.js';

async function cleanupExpired() {
  console.log('====================================================');
  console.log('🧹 BharatEcommerce Database Cleanup: Expired Auth Data');
  console.log('====================================================\n');

  try {
    const now = new Date();
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    // 1. Delete expired or consumed OTP codes
    const otpResult = await prisma.otpCode.deleteMany({
      where: {
        OR: [
          { expiresAt: { lt: now } },
          { consumedAt: { not: null } },
        ],
      },
    });
    console.log(`✓ Deleted ${otpResult.count} expired/consumed OTP codes.`);

    // 2. Delete revoked or expired refresh tokens older than 30 days
    const tokenResult = await prisma.refreshToken.deleteMany({
      where: {
        OR: [
          { expiresAt: { lt: thirtyDaysAgo } },
          { revokedAt: { lt: thirtyDaysAgo } },
        ],
      },
    });
    console.log(`✓ Deleted ${tokenResult.count} stale refresh tokens older than 30 days.`);

    console.log('\n====================================================');
    console.log('✅ Cleanup Finished Successfully');
    console.log('====================================================');
  } catch (error) {
    console.error('❌ Cleanup failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

cleanupExpired();
