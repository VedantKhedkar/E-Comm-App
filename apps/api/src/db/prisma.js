import { PrismaClient } from '@prisma/client';
import { config } from '../config/index.js';

const isProduction = config.NODE_ENV === 'production';

let databaseUrl = undefined;
if (process.env.DATABASE_URL_TEST && (process.env.NODE_ENV === 'test' || process.env.USE_TEST_DB === 'true')) {
  databaseUrl = process.env.DATABASE_URL_TEST;
}

export const prisma = new PrismaClient({
  datasources: databaseUrl ? { db: { url: databaseUrl } } : undefined,
  log: isProduction ? ['error', 'warn'] : ['warn', 'error'],
});

export default prisma;
