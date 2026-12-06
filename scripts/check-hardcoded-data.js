/**
 * scripts/check-hardcoded-data.js
 * Fails if mobile screens, components, or stores import mock data files
 * or contain hardcoded demo/placeholder values outside an explicit allowlist.
 *
 * Usage: node scripts/check-hardcoded-data.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const TARGET_DIRS = [
  path.join(ROOT, 'apps', 'mobile', 'app'),
  path.join(ROOT, 'apps', 'mobile', 'src'),
];

const FORBIDDEN_MOCK_IMPORT = /import\s+[\s\S]*?from\s+['"][^'"]*\/data\/(products|orders|reviews|user|categories|coupons)[^'"]*['"]/;
const FORBIDDEN_MOCK_REQUIRE = /require\s*\(\s*['"][^'"]*\/data\/(products|orders|reviews|user|categories|coupons)[^'"]*['"]\s*\)/;

const HARDCODED_PATTERNS = [
  {
    code: 'PERSON_NAME',
    regex: /\b(Rahul|Sharma|Ramesh|Verma|Priya|Patel|Aditya|Aarav|Narayanan)\b/,
    message: 'Hardcoded person name found',
  },
  {
    code: 'CITY_AREA_NAME',
    regex: /\b(Mumbai|Bandra|BKC|Andheri|Juhu|Varanasi|Delhi|Bengaluru|Bangalore|Chennai|Kolkata|Hyderabad)\b/,
    message: 'Hardcoded city/area name found',
  },
  {
    code: 'FAKE_SCARCITY',
    regex: /Units Left/i,
    message: 'Hardcoded scarcity string ("Units Left") found',
  },
  {
    code: 'FAKE_DELIVERY_PROMISE',
    regex: /Tomorrow by/i,
    message: 'Hardcoded delivery promise ("Tomorrow by") found',
  },
  {
    code: 'FAKE_MEMBERSHIP',
    regex: /\bMember since\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|\d{4})/i,
    message: 'Hardcoded membership date ("Member since ...") found',
  },
  {
    code: 'FAKE_LOYALTY',
    regex: /Bharat Coins/i,
    message: 'Hardcoded loyalty points ("Bharat Coins") found',
  },
  {
    code: 'FIXED_PINCODE',
    regex: /['"`]\b(400050|400051|400001|110001|560001)\b['"`]/,
    message: 'Hardcoded pincode literal found',
  },
  {
    code: 'JSX_COUNT_OR_RATING',
    regex: />\s*(?:\d+(?:,\d+)*\s+(?:Ratings?|Reviews?|Orders?|Items?|Units?)|\d+\.\d+\s*★)\s*</i,
    message: 'Hardcoded count or star rating in JSX text found',
  },
];

// Explicit, documented allowlist of non-production or static legal/input-hint entries.
const ALLOWLIST = [
  {
    pathPrefix: 'apps/mobile/src/data/',
    reason: 'Legacy unused mock data definitions; importing them is forbidden by FORBIDDEN_MOCK_IMPORT.',
  },
  {
    pathPrefix: 'apps/mobile/app/design-system.jsx',
    reason: 'Dev-only (__DEV__) UI component showcase gallery.',
  },
  {
    pathPrefix: 'apps/mobile/app/account/policies.jsx',
    reason: 'Static legal/shipping policy prose listing Tier-1 metro cities and registered office address.',
  },
  {
    pathPrefix: 'apps/mobile/app/(auth)/register.jsx',
    patternCode: 'PERSON_NAME',
    reason: 'TextInput placeholder example ("e.g. Aarav Sharma").',
  },
  {
    pathPrefix: 'apps/mobile/app/orders/invoice.jsx',
    patternCode: 'CITY_AREA_NAME',
    reason: 'Static GST tax invoice seller registered office footer.',
  },
];

function isAllowlisted(relPath, patternCode, lineText) {
  if (/placeholder\s*=/.test(lineText) && (patternCode === 'PERSON_NAME' || patternCode === 'FIXED_PINCODE')) {
    return true;
  }
  return ALLOWLIST.some((entry) => {
    if (!relPath.startsWith(entry.pathPrefix)) return false;
    if (entry.patternCode && entry.patternCode !== patternCode) return false;
    return true;
  });
}

function walkDir(dir, fileList = []) {
  if (!fs.existsSync(dir)) return fileList;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === '.expo' || entry.name === 'dist') continue;
      walkDir(fullPath, fileList);
    } else if (/\.(js|jsx|ts|tsx)$/.test(entry.name)) {
      fileList.push(fullPath);
    }
  }
  return fileList;
}

const violations = [];

for (const dir of TARGET_DIRS) {
  const files = walkDir(dir);
  for (const file of files) {
    const relPath = path.relative(ROOT, file).replace(/\\/g, '/');
    const content = fs.readFileSync(file, 'utf8');

    if (
      (FORBIDDEN_MOCK_IMPORT.test(content) || FORBIDDEN_MOCK_REQUIRE.test(content)) &&
      !isAllowlisted(relPath, 'FORBIDDEN_MOCK_IMPORT', '')
    ) {
      violations.push({ file: relPath, line: 1, code: 'FORBIDDEN_MOCK_IMPORT', text: 'Imports or requires from src/data/' });
    }

    const lines = content.split(/\r?\n/);
    lines.forEach((lineText, idx) => {
      for (const rule of HARDCODED_PATTERNS) {
        if (rule.regex.test(lineText) && !isAllowlisted(relPath, rule.code, lineText)) {
          violations.push({
            file: relPath,
            line: idx + 1,
            code: rule.code,
            text: `${rule.message}: ${lineText.trim()}`,
          });
        }
      }
    });
  }
}

if (violations.length > 0) {
  console.error('\n❌ HARDCODED DATA VIOLATION(S) DETECTED:');
  for (const v of violations) {
    console.error(`  - ${v.file}:${v.line} [${v.code}] ${v.text}`);
  }
  console.error('\nRemove hardcoded demo data or document an explicit allowlist entry in scripts/check-hardcoded-data.js.\n');
  process.exit(1);
}

console.log('✅ Hardcoded data check passed: 0 violations.');
process.exit(0);
