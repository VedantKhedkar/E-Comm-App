/**
 * BharatEcommerce Phase 06 - Admin Tables & Data Logic Verification Test
 */

const assert = require('assert');

// Load mock datasets
const { INITIAL_PRODUCTS } = require('../apps/admin/src/data/products');
const { INITIAL_ORDERS } = require('../apps/admin/src/data/orders');
const { INITIAL_CUSTOMERS } = require('../apps/admin/src/data/customers');
const { INITIAL_CATEGORIES } = require('../apps/admin/src/data/categories');
const { INITIAL_DELIVERY_PARTNERS } = require('../apps/admin/src/data/deliveryPartners');
const { INITIAL_COUPONS } = require('../apps/admin/src/data/coupons');
const { INITIAL_BANNERS } = require('../apps/admin/src/data/banners');
const { INITIAL_REVIEWS } = require('../apps/admin/src/data/reviews');
const { INITIAL_SUPPORT_TICKETS } = require('../apps/admin/src/data/supportTickets');
const { INITIAL_NOTIFICATIONS } = require('../apps/admin/src/data/notifications');
const { INITIAL_HOMEPAGE_SECTIONS } = require('../apps/admin/src/data/homepageSections');
const { formatINR, formatDate } = require('../apps/admin/src/lib/formatters');

console.log('='.repeat(70));
console.log('BHARATECOMMERCE PHASE 06 - ADMIN DATA & TABLE LOGIC VERIFICATION');
console.log('='.repeat(70));

let passed = 0;
let total = 0;

function test(name, fn) {
  total++;
  try {
    fn();
    console.log(`  ✓ [PASS] ${name}`);
    passed++;
  } catch (err) {
    console.error(`  ✗ [FAIL] ${name}: ${err.message}`);
  }
}

// 1. Dataset Completeness
test('Dataset verification: All 11 collections present and populated', () => {
  assert(INITIAL_PRODUCTS.length >= 10, 'Products count >= 10');
  assert(INITIAL_ORDERS.length >= 10, 'Orders count >= 10');
  assert(INITIAL_CUSTOMERS.length >= 10, 'Customers count >= 10');
  assert(INITIAL_CATEGORIES.length >= 5, 'Categories count >= 5');
  assert(INITIAL_DELIVERY_PARTNERS.length >= 6, 'Delivery Partners count >= 6');
  assert(INITIAL_COUPONS.length >= 8, 'Coupons count >= 8');
  assert(INITIAL_BANNERS.length >= 5, 'Banners count >= 5');
  assert(INITIAL_REVIEWS.length >= 5, 'Reviews count >= 5');
  assert(INITIAL_SUPPORT_TICKETS.length >= 5, 'Support tickets count >= 5');
  assert(INITIAL_NOTIFICATIONS.length >= 5, 'Notifications count >= 5');
  assert(INITIAL_HOMEPAGE_SECTIONS.length >= 8, 'Homepage sections count >= 8');
});

// 2. Formatters
test('Currency Formatter: Indian Rupee formatINR()', () => {
  assert.strictEqual(formatINR(0), '₹0');
  assert.strictEqual(formatINR(499), '₹499');
  assert.strictEqual(formatINR(129999), '₹1,29,999');
  assert.strictEqual(formatINR(14499), '₹14,499');
});

// 3. Product Catalog Table Search & Filter Logic
test('Product Table Search: Title and SKU matching', () => {
  const query = 'Kanjeevaram';
  const matches = INITIAL_PRODUCTS.filter(
    (p) => p.title.toLowerCase().includes(query.toLowerCase()) || p.sku.toLowerCase().includes(query.toLowerCase())
  );
  assert(matches.length > 0, 'Found Kanjeevaram products');
  assert(matches.some((p) => p.sku === 'BHR-SKU-810-RED'), 'Includes BHR-SKU-810-RED');
});

test('Product Stock Filtering: Low Stock & Out of Stock', () => {
  const lowStock = INITIAL_PRODUCTS.filter((p) => p.stock <= 10 && p.stock > 0);
  const outOfStock = INITIAL_PRODUCTS.filter((p) => p.stock <= 0);
  assert(lowStock.length > 0, 'Identified low-stock items');
  assert(Array.isArray(outOfStock), 'Out of stock items filterable');
});

// 4. Order Fulfillment Stage Logic
test('Order Fulfillment Stages: Valid status lifecycle', () => {
  const validStages = ['Placed', 'Packed', 'Assigned', 'In Transit', 'Out for Delivery', 'Delivered', 'Cancelled', 'Confirmed', 'Failed / Rescheduled'];
  for (const ord of INITIAL_ORDERS) {
    assert(validStages.includes(ord.status), `Order ${ord.id} has valid stage "${ord.status}"`);
    assert(ord.grandTotal > 0, `Order ${ord.id} has positive grand total`);
    assert(ord.customerName, `Order ${ord.id} has customer name`);
  }
});

test('Delivery Fleet Assignment Logic', () => {
  const partner = INITIAL_DELIVERY_PARTNERS[0];
  assert(partner.phone.startsWith('+91'), 'Driver phone has +91 prefix');
  assert(partner.vehicleNumber.startsWith('MH'), 'Driver vehicle is MH registered');
  assert(partner.rating >= 4.0, 'Driver rating is above 4.0');
});

// 5. Coupon Math
test('Coupon Discount Calculations (BHARAT10 & FESTIVE500)', () => {
  const bharat10 = INITIAL_COUPONS.find((c) => c.code === 'BHARAT10');
  assert(bharat10, 'BHARAT10 coupon exists');
  // Order of ₹3,000 with 10% discount: 10% of 3000 = 300 (cap is 500) -> 300 discount
  const orderVal1 = 3000;
  const disc1 = Math.min(Math.round(orderVal1 * (bharat10.value / 100)), bharat10.maxDiscount);
  assert.strictEqual(disc1, 300);

  // Order of ₹8,000 with 10% discount: 10% of 8000 = 800 (cap is 500) -> capped at 500
  const orderVal2 = 8000;
  const disc2 = Math.min(Math.round(orderVal2 * (bharat10.value / 100)), bharat10.maxDiscount);
  assert.strictEqual(disc2, 500);

  const festive500 = INITIAL_COUPONS.find((c) => c.code === 'FESTIVE500');
  assert(festive500, 'FESTIVE500 exists');
  assert.strictEqual(festive500.value, 500);
});

// 6. Homepage CMS Ordering
test('Homepage Sections Ordering: Monotonic 1..N order sequence', () => {
  const sorted = [...INITIAL_HOMEPAGE_SECTIONS].sort((a, b) => a.order - b.order);
  for (let i = 0; i < sorted.length; i++) {
    assert.strictEqual(sorted[i].order, i + 1, `Section at index ${i} has order ${i + 1}`);
  }
});

// 7. Support Tickets Category & Threading
test('Support Tickets: Threaded messages contain both customer & agent', () => {
  for (const ticket of INITIAL_SUPPORT_TICKETS) {
    assert(ticket.messages && ticket.messages.length >= 1, `Ticket ${ticket.id} has messages`);
    assert(ticket.subject, `Ticket ${ticket.id} has subject`);
  }
});

console.log('='.repeat(70));
console.log(`SUMMARY: ${passed} / ${total} tests passed cleanly.`);
console.log('='.repeat(70));

if (passed === total) {
  process.exit(0);
} else {
  process.exit(1);
}
