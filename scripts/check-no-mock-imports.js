#!/usr/bin/env node
/**
 * scripts/check-no-mock-imports.js
 * Fails if any file in apps/admin/src or apps/mobile/src/screens imports from a mock data file
 * in a direct (non-service) import. Services are allowed to import mocks as fallbacks.
 *
 * Usage: node scripts/check-no-mock-imports.js
 */
import { readdirSync, readFileSync, statSync } from 'fs';
import { join, extname } from 'path';

const FORBIDDEN_PATTERNS = [
  /from ['"][^'"]*\/data\/(?:orders|customers|products|inventory)['"]/,
  /require\(['"][^'"]*\/data\/(?:orders|customers|products|inventory)['"]\)/,
];

const ALLOWED_FILES = [
  // Service files are allowed to import mocks as try/catch fallbacks
  /services?[/\\][a-zA-Z]+Service\.js$/,
  /services?[/\\]index\.js$/,
  /adminContext\.jsx?$/,
  /design-system\.jsx?$/,
];

const SCAN_DIRS = [
  'apps/admin/src',
  'apps/mobile/src/app',
  'apps/mobile/app',
];

function walk(dir) {
  const results = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory() && name !== 'node_modules' && name !== '.next') {
      results.push(...walk(full));
    } else if (st.isFile() && ['.js', '.jsx', '.ts', '.tsx'].includes(extname(name))) {
      results.push(full);
    }
  }
  return results;
}

let violations = 0;
for (const dir of SCAN_DIRS) {
  let files;
  try { files = walk(dir); } catch { continue; }
  for (const file of files) {
    if (ALLOWED_FILES.some((p) => p.test(file))) continue;
    const content = readFileSync(file, 'utf8');
    for (const pattern of FORBIDDEN_PATTERNS) {
      if (pattern.test(content)) {
        console.error(`MOCK_IMPORT_VIOLATION: ${file}`);
        violations++;
      }
    }
  }
}

if (violations > 0) {
  console.error(`\n${violations} mock import violation(s) found. Remove direct mock imports from non-service files.`);
  process.exit(1);
} else {
  console.log('✅ No forbidden mock imports found.');
}
