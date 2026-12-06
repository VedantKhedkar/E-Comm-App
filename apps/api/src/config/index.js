import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from apps/api/.env
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const envSchema = z.object({
  PORT: z
    .string()
    .default('4000')
    .transform((val) => parseInt(val, 10))
    .refine((val) => !isNaN(val) && val > 0 && val < 65536, {
      message: 'PORT must be a valid port number between 1 and 65535',
    }),
  HOST: z
    .string()
    .default(process.env.HOST || (process.env.NODE_ENV === 'production' ? '127.0.0.1' : '0.0.0.0')),
  PUBLIC_BASE_URL: z
    .string()
    .default(process.env.PUBLIC_BASE_URL || 'http://localhost:4000'),
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  DATABASE_URL: z
    .string({
      required_error: 'DATABASE_URL is required',
    })
    .refine(
      (val) => /^postgres(ql)?:\/\//i.test(val),
      {
        message: 'DATABASE_URL must be a valid PostgreSQL connection string starting with postgres:// or postgresql://',
      }
    ),
  DIRECT_URL: z
    .string({
      required_error: 'DIRECT_URL is required',
    })
    .refine(
      (val) => /^postgres(ql)?:\/\//i.test(val),
      {
        message: 'DIRECT_URL must be a valid PostgreSQL connection string starting with postgres:// or postgresql://',
      }
    ),
  DATABASE_URL_TEST: z
    .string()
    .optional()
    .refine(
      (val) => !val || /^postgres(ql)?:\/\//i.test(val),
      {
        message: 'DATABASE_URL_TEST must be a valid PostgreSQL connection string starting with postgres:// or postgresql://',
      }
    ),
  CORS_ORIGIN: z
    .string()
    .default('http://localhost:3000,http://127.0.0.1:3000,http://localhost:3002,http://127.0.0.1:3002,http://localhost:3005,http://127.0.0.1:3005,http://localhost:8081')
    .transform((val) => val.split(',').map((origin) => origin.trim()).filter(Boolean)),
  ADMIN_ORIGIN: z
    .string()
    .optional()
    .default('http://localhost:3000,http://127.0.0.1:3000,http://localhost:3005,http://127.0.0.1:3005')
    .transform((val) => val.split(',').map((origin) => origin.trim()).filter(Boolean)),
  ALLOW_SEED: z
    .string()
    .optional()
    .default('false')
    .transform((val) => val === 'true'),
  DEFAULT_DEV_PASSWORD: z
    .string()
    .optional(),
  JWT_ACCESS_SECRET: z
    .string()
    .min(32, 'JWT_ACCESS_SECRET must be at least 32 characters')
    .default('dev_jwt_access_secret_bharatecommerce_min32chars_key_2026!'),
  JWT_REFRESH_SECRET: z
    .string()
    .min(32, 'JWT_REFRESH_SECRET must be at least 32 characters')
    .default('dev_jwt_refresh_secret_bharatecommerce_min32chars_key_2026!'),
  COOKIE_SECRET: z
    .string()
    .min(16)
    .default('dev_cookie_secret_bharatecommerce_2026_key'),
  JWT_ACCESS_EXPIRY: z
    .string()
    .default('15m'),
  JWT_REFRESH_EXPIRY: z
    .string()
    .default('30d'),
});

let parsedConfig;

try {
  parsedConfig = envSchema.parse(process.env);
} catch (error) {
  if (error instanceof z.ZodError) {
    const errorMessages = error.errors.map((err) => {
      const field = err.path.join('.');
      return `  - ${field}: ${err.message}`;
    });

    console.error('====================================================');
    console.error('FATAL: Environment Configuration Validation Failed');
    console.error('====================================================');
    console.error(errorMessages.join('\n'));
    console.error('\nPlease verify your apps/api/.env file and restart.');
    console.error('(Note: Actual variable values are hidden for security)');
    console.error('====================================================');
    process.exit(1);
  }
  throw error;
}

if (parsedConfig.NODE_ENV === 'test') {
  const testUrl = parsedConfig.DATABASE_URL_TEST || parsedConfig.DATABASE_URL;
  const dbNameMatch = testUrl.match(/\/([^/?]+)(\?|$)/);
  const dbName = dbNameMatch?.[1] || '';
  if (!dbName.endsWith('_test')) {
    console.error('====================================================');
    console.error('FATAL: Test Database Safety Guard');
    console.error(`NODE_ENV=test requires a database name ending with "_test". Got: "${dbName || '(unknown)'}"`);
    console.error('Set DATABASE_URL_TEST to a dedicated *_test database.');
    console.error('====================================================');
    process.exit(1);
  }
  parsedConfig.DATABASE_URL = testUrl;
}

export const config = parsedConfig;
export default config;
