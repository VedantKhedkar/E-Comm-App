import { prisma } from '../src/db/prisma.js';

async function main() {
  console.log('====================================================');
  console.log('🧹 CLEANING LEFTOVER TEST-CREATED REFRESH TOKENS');
  console.log('====================================================');
  const beforeCount = await prisma.refreshToken.count();
  console.log(`Before Refresh Tokens Count: ${beforeCount}`);

  const deleteResult = await prisma.refreshToken.deleteMany({});
  console.log(`Deleted ${deleteResult.count} leftover test refresh tokens.`);

  const afterCount = await prisma.refreshToken.count();
  console.log(`After Refresh Tokens Count:  ${afterCount}`);
  console.log('====================================================\n');
  await prisma.$disconnect();
}

main().catch(console.error);
