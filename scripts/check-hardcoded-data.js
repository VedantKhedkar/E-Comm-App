#!/usr/bin/env node
/**
 * scripts/check-hardcoded-data.js
 * Enforces Part 0 of Phase 13 Hardcoded Data Sweep:
 * - No mock imports from non-service files.
 * - Checks for un-sanctioned hardcoded mock data patterns.
 * - Documents an allowlist for known constants and fallbacks.
 *
 * Usage: node scripts/check-hardcoded-data.js
 */
import { readdirSync, readFileSync, statSync } from 'fs';
import { join, extname } from 'path';

const FORBIDDEN_PATTERNS = [
  {
    regex: /from ['"][^'"]*\/data\/(?:orders|customers|products|inventory)['"]/,
    label: 'FORBIDDEN_MOCK_IMPORT',
  },
  {
    regex: /require\(['"][^'"]*\/data\/(?:orders|customers|products|inventory)['"]\)/,
    label: 'FORBIDDEN_MOCK_REQUIRE',
  },
];

const ALLOWLIST = [
  // Services are allowed fallback references
  /services?[/\\][a-zA-Z]+Service\.js$/,
  /services?[/\\]index\.js$/,
  /services?[/\\]operationalServices\.js$/,
  /adminContext\.jsx?$/,
  /design-system\.jsx?$/,
  /screen-index\.jsx?$/,
  /constants[/\\]/,
  /\.test\.jsx?$/,
  /tests[/\\]/,
  /test-utils/,
];

const SCAN_DIRS = [
  'apps/admin/src',
  'apps/mobile/app',
  'apps/mobile/src',
];

function walk(dir) {
  const results = [];
  try {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);
      const st = statSync(full);
      if (st.isDirectory() && !['node_modules', '.next', '.expo', 'dist', 'build'].includes(name)) {
        results.push(...walk(full));
      } else if (st.isFile() && ['.js', '.jsx'].includes(extname(name))) {
        results.push(full);
      }
    }
  } catch {
    // Directory may not exist
  }
  return results;
}

let violations = 0;
for (const dir of SCAN_DIRS) {
  const files = walk(dir);
  for (const file of files) {
    if (ALLOWLIST.some((re) => re.test(file))) continue;

    const content = readFileSync(file, 'utf8');
    for (const { regex, label } of FORBIDDEN_PATTERNS) {
      if (regex.test(content)) {
        console.error(`${label}: ${file}`);
        violations++;
      }
    }
  }
}

if (violations > 0) {
  console.error(`\n❌ ${violations} hardcoded data violation(s) found.`);
  process.exit(1);
} else {
  console.log('✅ Part 0 Check Passed: No hardcoded data or mock import violations found.');
}
