import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { z } from 'zod';

describe('Environment Configuration & Secrets Safety', () => {
  const envSchema = z.object({
    PORT: z
      .string()
      .default('4000')
      .transform((val) => parseInt(val, 10))
      .refine((val) => !isNaN(val) && val > 0 && val < 65536, {
        message: 'PORT must be a valid port number between 1 and 65535',
      }),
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
    CORS_ORIGIN: z
      .string()
      .default('http://localhost:3000,http://localhost:3002')
      .transform((val) => val.split(',').map((origin) => origin.trim()).filter(Boolean)),
  });

  it('validates correct PostgreSQL connection strings', () => {
    const valid = envSchema.safeParse({
      DATABASE_URL: 'postgresql://postgres:secretpassword@ep-sample-123.ap-southeast-1.neon.tech/bharat_db?sslmode=require',
      DIRECT_URL: 'postgres://postgres:secretpassword@ep-sample-123.ap-southeast-1.neon.tech/bharat_db?sslmode=require',
      PORT: '5000',
      NODE_ENV: 'development',
    });

    assert.strictEqual(valid.success, true);
    if (valid.success) {
      assert.strictEqual(valid.data.PORT, 5000);
      assert.strictEqual(valid.data.NODE_ENV, 'development');
      assert.strictEqual(valid.data.CORS_ORIGIN.length, 2);
    }
  });

  it('fails fast when required DATABASE_URL is missing', () => {
    const invalid = envSchema.safeParse({
      DIRECT_URL: 'postgresql://user:pass@localhost:5432/db',
    });

    assert.strictEqual(invalid.success, false);
    if (!invalid.success) {
      const issues = invalid.error.issues;
      assert.ok(issues.some((i) => i.path.includes('DATABASE_URL')));
    }
  });

  it('fails fast when connection string does not start with postgres:// or postgresql://', () => {
    const invalid = envSchema.safeParse({
      DATABASE_URL: 'mysql://root:secret@localhost:3306/db',
      DIRECT_URL: 'mongodb://localhost:27017/db',
    });

    assert.strictEqual(invalid.success, false);
    if (!invalid.success) {
      const messages = invalid.error.errors.map((e) => e.message).join(' ');
      assert.ok(messages.includes('must be a valid PostgreSQL connection string'));
    }
  });

  it('sanitizes errors so secret passwords are never echoed in error messages', () => {
    const superSecretPass = 'ultra_secret_pw_9921_never_echo';
    const invalid = envSchema.safeParse({
      DATABASE_URL: `http://user:${superSecretPass}@localhost/db`,
      DIRECT_URL: `http://user:${superSecretPass}@localhost/db`,
    });

    assert.strictEqual(invalid.success, false);
    if (!invalid.success) {
      const errorJson = JSON.stringify(invalid.error);
      assert.strictEqual(errorJson.includes(superSecretPass), false, 'Secret password was leaked in Zod error output!');
    }
  });
});
