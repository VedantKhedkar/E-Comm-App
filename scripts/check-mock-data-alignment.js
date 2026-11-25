const adminProducts = require('../apps/admin/src/data/products.js').INITIAL_PRODUCTS;
const mobileProducts = require('../apps/mobile/src/data/products.js').MOCK_PRODUCTS;

const REQUIRED_FIELDS = [
  'id',
  'sku',
  'mrp',
  'price',
  'stock',
  'categoryId',
  'brand',
  'rating',
  'createdAt'
];

console.log('=== PRODUCT MOCK DATA ALIGNMENT AUDIT ===');
console.log(`Admin products count: ${adminProducts.length}`);
console.log(`Mobile products count: ${mobileProducts.length}`);

let mismatches = [];

// Check Admin products
adminProducts.forEach((p, idx) => {
  REQUIRED_FIELDS.forEach(f => {
    if (p[f] === undefined || p[f] === null) {
      mismatches.push(`Admin product [${idx}] (${p.id || 'no-id'}): missing required field "${f}"`);
    }
  });
});

// Check Mobile products
mobileProducts.forEach((p, idx) => {
  REQUIRED_FIELDS.forEach(f => {
    if (p[f] === undefined || p[f] === null) {
      mismatches.push(`Mobile product [${idx}] (${p.id || 'no-id'}): missing required field "${f}"`);
    }
  });
});

if (mismatches.length === 0) {
  console.log('✓ PERFECT ALIGNMENT: All products in both admin and mobile datasets define all 9 required fields:');
  console.log(`  Fields verified: ${REQUIRED_FIELDS.join(', ')}`);
} else {
  console.log(`✗ Found ${mismatches.length} mismatches:`);
  mismatches.forEach(m => console.log('  -', m));
}
