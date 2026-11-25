#!/usr/bin/env node
/**
 * apps/api/scripts/db-test-reset.js
 * Drops and recreates the TEST database only.
 * Guards: DATABASE_URL_TEST must end in "_test".
 *
 * Usage: node apps/api/scripts/db-test-reset.js
 */
import { execSync } from 'child_process';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Load .env
const envPath = join(__dirname, '..', '.env');
let envContent = '';
try { envContent = readFileSync(envPath, 'utf8'); } catch { /* no .env */ }

function parseEnv(content) {
  const env = {};
  for (const line of content.split('\n')) {
    const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)=(.*)$/);
    if (m) env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '');
  }
  return env;
}

const env = { ...parseEnv(envContent), ...process.env };
const testUrl = env.DATABASE_URL_TEST || '';

if (!testUrl) {
  console.error('ERROR: DATABASE_URL_TEST is not set.');
  process.exit(1);
}

// Extract DB name from URL
const dbNameMatch = testUrl.match(/\/([^/?]+)(\?|$)/);
const dbName = dbNameMatch?.[1];

if (!dbName || !dbName.endsWith('_test')) {
  console.error(`SAFETY GUARD: DATABASE_URL_TEST database name must end with "_test". Got: "${dbName}"`);
  console.error('Refusing to drop database.');
  process.exit(1);
}

// Extract connection info (without DB name)
const connBase = testUrl.replace(/\/[^/?]+(\?.*)?$/, '/postgres$1');

console.log(`🗑  Dropping and recreating database: ${dbName}`);

try {
  execSync(
    `node -e "
const { Client } = require('pg');
(async () => {
  const c = new Client({ connectionString: '${connBase}' });
  await c.connect();
  await c.query('DROP DATABASE IF EXISTS ${dbName} WITH (FORCE)');
  await c.query('CREATE DATABASE ${dbName}');
  await c.end();
  console.log('Database recreated.');
})().catch(e => { console.error(e); process.exit(1); });
"`,
    { stdio: 'inherit', cwd: join(__dirname, '..') }
  );

  // Run migrate deploy against test DB
  execSync(`node_modules/.bin/prisma migrate deploy`, {
    stdio: 'inherit',
    cwd: join(__dirname, '..'),
    env: { ...process.env, DATABASE_URL: testUrl, DIRECT_URL: env.DIRECT_URL_TEST || testUrl },
  });

  console.log('✅ Test database reset complete.');
} catch (e) {
  console.error('Reset failed:', e.message);
  process.exit(1);
}
