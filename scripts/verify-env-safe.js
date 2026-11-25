const fs = require('fs');
const path = require('path');

const envPath = path.resolve('apps/api/.env');

if (!fs.existsSync(envPath)) {
  console.log('STATUS: MISSING_ENV_FILE');
  process.exit(1);
}

const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
const env = {};
for (const line of lines) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('#')) continue;
  const eqIdx = trimmed.indexOf('=');
  if (eqIdx !== -1) {
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    env[key] = val;
  }
}

const required = ['DATABASE_URL', 'DIRECT_URL', 'PORT', 'NODE_ENV', 'CORS_ORIGIN'];
const missing = required.filter(k => !env[k]);

if (missing.length > 0) {
  console.log('STATUS: MISSING_VARS:', missing.join(', '));
  process.exit(1);
}

const isValidDbUrl = (u) => /^postgres(ql)?:\/\//i.test(u || '');

if (!isValidDbUrl(env.DATABASE_URL)) {
  console.log('STATUS: INVALID_DATABASE_URL_SCHEME');
  process.exit(1);
}

if (!isValidDbUrl(env.DIRECT_URL)) {
  console.log('STATUS: INVALID_DIRECT_URL_SCHEME');
  process.exit(1);
}

console.log('STATUS: ALL_REQUIRED_VARIABLES_PRESENT_AND_VALID');
