import { prisma } from '../../src/db/prisma.js';
import {
  generateAccessToken,
  generateRefreshToken,
} from '../../src/modules/auth/auth.security.js';

/**
 * Test-Only Session Helper
 * Strictly impossible to enable outside NODE_ENV=test.
 */
export async function createTestSession(user, clientType = 'customer') {
  if (process.env.NODE_ENV !== 'test') {
    throw new Error('createTestSession is strictly forbidden outside NODE_ENV=test');
  }

  const accessToken = generateAccessToken(user);
  const refreshData = generateRefreshToken();

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      hashedToken: refreshData.hashedToken,
      familyId: refreshData.familyId,
      clientType,
      deviceInfo: 'Node Test Runner',
      expiresAt: refreshData.expiresAt,
    },
  });

  return {
    accessToken,
    refreshToken: refreshData.token,
  };
}
