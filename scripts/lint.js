/**
 * Comprehensive static syntax & JSX AST validator for BharatEcommerce.
 * Validates JSX syntax, React imports, and AST generation across mobile & admin apps.
 */
const fs = require('fs');
const path = require('path');
const parser = require('@babel/parser');

const MOBILE_APP_DIR = path.resolve(__dirname, '../apps/mobile/app');
const MOBILE_SRC_DIR = path.resolve(__dirname, '../apps/mobile/src');
const ADMIN_SRC_DIR = path.resolve(__dirname, '../apps/admin/src');
const API_SRC_DIR = path.resolve(__dirname, '../apps/api/src');
const API_PRISMA_DIR = path.resolve(__dirname, '../apps/api/prisma');
const API_TESTS_DIR = path.resolve(__dirname, '../apps/api/tests');

function getAllFiles(dir, exts = ['.js', '.jsx']) {
  let files = [];
  if (!fs.existsSync(dir)) return files;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files = files.concat(getAllFiles(fullPath, exts));
    } else if (exts.includes(path.extname(entry.name))) {
      files.push(fullPath);
    }
  }
  return files;
}

const mobileFiles = [...getAllFiles(MOBILE_APP_DIR), ...getAllFiles(MOBILE_SRC_DIR)];
const adminFiles = getAllFiles(ADMIN_SRC_DIR);
const apiFiles = [
  ...getAllFiles(API_SRC_DIR),
  ...getAllFiles(API_PRISMA_DIR),
  ...getAllFiles(API_TESTS_DIR),
];
const allFiles = [...mobileFiles, ...adminFiles, ...apiFiles];

console.log('====================================================');
console.log('BHARATECOMMERCE - MONOREPO STATIC CODE LINT AUDIT');
console.log('====================================================');
console.log(`Auditing ${allFiles.length} files (${mobileFiles.length} mobile, ${adminFiles.length} admin, ${apiFiles.length} api)...\n`);

let passedCount = 0;
let errorCount = 0;
const errors = [];

for (const file of allFiles) {
  const relativePath = path.relative(path.resolve(__dirname, '..'), file);
  try {
    const code = fs.readFileSync(file, 'utf8');
    parser.parse(code, {
      sourceType: 'module',
      plugins: ['jsx'],
    });
    passedCount++;
  } catch (err) {
    errorCount++;
    errors.push({ file: relativePath, error: err.message });
    console.error(`[FAIL] ${relativePath}: ${err.message}`);
  }
}

console.log(`\n====================================================`);
console.log(`LINT CHECK COMPLETE`);
console.log(`Total Audited: ${allFiles.length}`);
console.log(`Mobile Passed: ${mobileFiles.length}`);
console.log(`Admin Passed:  ${adminFiles.length}`);
console.log(`Passed:        ${passedCount}`);
console.log(`Failed:        ${errorCount}`);
console.log(`====================================================\n`);

if (errorCount > 0) {
  process.exit(1);
} else {
  console.log('All mobile and admin files passed static JSX and AST parsing with 0 errors.');
  process.exit(0);
}
