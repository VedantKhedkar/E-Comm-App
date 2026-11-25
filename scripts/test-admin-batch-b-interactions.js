/**
 * Batch B Interaction Verification Script
 * Validates:
 * 1. Banner schedule/order sequence logic & status toggling
 * 2. Payments net payout and TDR deduction math (UPI Zero MDR, Card MDR + GST, COD handling fee)
 * 3. Customer review moderation state transitions (Pending -> Approved / Rejected)
 * 4. Support ticket state transitions & conversation reply appending
 * 5. Notification audience filtering & token interpolation math
 */

const assert = require('assert');

console.log('=== BATCH B INTERACTION LOGIC VERIFICATION ===\n');

let passedTests = 0;
let totalTests = 0;

function test(name, fn) {
  totalTests++;
  try {
    fn();
    console.log(`[PASS] ${name}`);
    passedTests++;
  } catch (err) {
    console.error(`[FAIL] ${name}: ${err.message}`);
  }
}

// -------------------------------------------------------------
// 1. BANNER SCHEDULE & ORDER LOGIC
// -------------------------------------------------------------
test('Banner priority ordering and schedule duration calculation', () => {
  const banners = [
    { id: 'B1', title: 'Banner 1', order: 3, status: 'Active', start: '2024-10-20', end: '2024-11-05' },
    { id: 'B2', title: 'Banner 2', order: 1, status: 'Active', start: '2024-10-24', end: '2024-11-10' },
    { id: 'B3', title: 'Banner 3', order: 2, status: 'Inactive', start: '2024-10-10', end: '2024-10-20' },
  ];

  // Sort by display order
  const sorted = [...banners].sort((a, b) => a.order - b.order);
  assert.strictEqual(sorted[0].id, 'B2', 'Priority 1 banner should appear first');
  assert.strictEqual(sorted[1].id, 'B3', 'Priority 2 banner should appear second');
  assert.strictEqual(sorted[2].id, 'B1', 'Priority 3 banner should appear third');

  // Toggle status
  const toggleStatus = (id) =>
    banners.map((b) => (b.id === id ? { ...b, status: b.status === 'Active' ? 'Inactive' : 'Active' } : b));

  const toggled = toggleStatus('B3');
  assert.strictEqual(toggled.find((b) => b.id === 'B3').status, 'Active', 'Toggling inactive banner makes it active');

  // Schedule validity
  const isValidSchedule = (start, end) => new Date(start) < new Date(end);
  assert.ok(isValidSchedule(banners[0].start, banners[0].end), 'Start date must be before end date');
});

// -------------------------------------------------------------
// 2. PAYMENTS NET PAYOUT & TDR MATH
// -------------------------------------------------------------
test('Payment Gateway TDR, GST (18%), and COD Remittance deductions', () => {
  // Case A: UPI Zero MDR (RuPay / UPI statutory zero surcharge)
  const upiGross = 17499.00;
  const upiMdrRate = 0.0;
  const upiMdr = upiGross * upiMdrRate;
  const upiNet = upiGross - upiMdr;
  assert.strictEqual(upiMdr, 0, 'UPI MDR is ₹0.00');
  assert.strictEqual(upiNet, 17499.00, 'UPI Net credit is 100% of gross charge');

  // Case B: Credit Card MDR (1.8%) + GST (18% on MDR)
  const cardGross = 24800.00;
  const mdrRate = 0.018;
  const cardMdr = Math.round(cardGross * mdrRate * 100) / 100; // 446.40
  const gstOnMdr = Math.round(cardMdr * 0.18 * 100) / 100; // 80.35
  const totalDeduction = cardMdr + gstOnMdr; // 526.75
  const cardNet = Math.round((cardGross - totalDeduction) * 100) / 100; // 24273.25
  assert.strictEqual(cardMdr, 446.40, '1.8% MDR on ₹24,800 is ₹446.40');
  assert.strictEqual(gstOnMdr, 80.35, '18% GST on MDR is ₹80.35');
  assert.strictEqual(cardNet, 24273.25, 'Net realized credit is ₹24,273.25');

  // Case C: COD Courier Handling Fee (2%)
  const codGross = 3490.00;
  const codFeeRate = 0.02;
  const codHandlingFee = Math.round(codGross * codFeeRate * 100) / 100; // 69.80
  const codNet = Math.round((codGross - codHandlingFee) * 100) / 100; // 3420.20
  assert.strictEqual(codHandlingFee, 69.80, '2% COD convenience fee is ₹69.80');
  assert.strictEqual(codNet, 3420.20, 'Net pending courier remittance is ₹3,420.20');

  // Case D: Courier Manifest Batch Reconciliation
  const delhiveryParcelsGross = 98240.00;
  const delhiveryFee = 1965.00;
  const delhiveryBankRemitted = 96275.00;
  assert.strictEqual(delhiveryParcelsGross - delhiveryFee, delhiveryBankRemitted, 'Net bank remittance matches reconciliation formula');
});

// -------------------------------------------------------------
// 3. CUSTOMER REVIEW MODERATION STATE
// -------------------------------------------------------------
test('Customer review moderation state transitions and audit reasons', () => {
  const reviews = [
    { id: 'REV-1', rating: 5, status: 'Pending', headline: 'Great product' },
    { id: 'REV-2', rating: 1, status: 'Pending', headline: 'Box crushed' },
    { id: 'REV-3', rating: 5, status: 'Approved', headline: 'Awesome' },
  ];

  const updateReview = (list, id, newStatus, reason = null) =>
    list.map((r) => (r.id === id ? { ...r, status: newStatus, rejectionReason: reason } : r));

  // Approve review
  const approved = updateReview(reviews, 'REV-1', 'Approved');
  assert.strictEqual(approved.find((r) => r.id === 'REV-1').status, 'Approved', 'Review marked as Approved');

  // Reject review with reason
  const rejected = updateReview(approved, 'REV-2', 'Rejected', 'Transit damage logistics claim opened');
  const r2 = rejected.find((r) => r.id === 'REV-2');
  assert.strictEqual(r2.status, 'Rejected', 'Review marked as Rejected');
  assert.strictEqual(r2.rejectionReason, 'Transit damage logistics claim opened', 'Rejection reason persisted');

  // Rating distribution count
  const counts = reviews.reduce((acc, r) => {
    acc[r.rating] = (acc[r.rating] || 0) + 1;
    return acc;
  }, {});
  assert.strictEqual(counts[5], 2, 'Two 5-star reviews exist');
  assert.strictEqual(counts[1], 1, 'One 1-star review exists');
});

// -------------------------------------------------------------
// 4. SUPPORT TICKET STATE & REPLY THREADING
// -------------------------------------------------------------
test('Support ticket status resolution and threaded agent reply appending', () => {
  const ticket = {
    id: 'TKT-4892',
    customerName: 'Pooja Sundaram',
    status: 'Open',
    priority: 'Urgent',
    messages: [
      { id: 'M1', sender: 'customer', text: 'Payment debited on GPay' }
    ]
  };

  const addReply = (t, text) => ({
    ...t,
    status: 'In Progress',
    messages: [
      ...t.messages,
      { id: `M${t.messages.length + 1}`, sender: 'agent', senderName: 'Rahul Verma', text, timestamp: new Date().toISOString() }
    ]
  });

  const replied = addReply(ticket, 'Settlement UTR 431988291045 confirmed.');
  assert.strictEqual(replied.messages.length, 2, 'Message appended to thread');
  assert.strictEqual(replied.messages[1].sender, 'agent', 'Sender is agent');
  assert.strictEqual(replied.status, 'In Progress', 'Ticket status updated to In Progress');

  // Resolution
  const resolved = { ...replied, status: 'Resolved' };
  assert.strictEqual(resolved.status, 'Resolved', 'Ticket can be resolved');
});

// -------------------------------------------------------------
// 5. NOTIFICATION AUDIENCE FILTERING & TOKEN INTERPOLATION
// -------------------------------------------------------------
test('Notification cohort calculations and token template interpolation', () => {
  const cohortSizes = {
    cart_abandon: 342,
    festive_shoppers: 1280,
    blr_pincodes: 4890,
    all: 28450
  };

  const getEstimatedCost = (cohort, channel) => {
    const count = cohortSizes[cohort];
    const rate = channel === 'whatsapp' ? 0.55 : channel === 'sms' ? 0.12 : 0.00;
    return Math.round(count * rate * 100) / 100;
  };

  assert.strictEqual(getEstimatedCost('cart_abandon', 'whatsapp'), 188.10, '342 WhatsApp msgs @ ₹0.55 = ₹188.10');
  assert.strictEqual(getEstimatedCost('cart_abandon', 'push'), 0.00, 'Web push is ₹0.00');

  // Token interpolation
  const template = 'Namaste {{customer_name}}, items in your cart (including {{cart_item_name}}) are reserved for {{pincode}}.';
  const customer = { customer_name: 'Ananya', cart_item_name: 'Kanchipuram Silk Saree', pincode: '560001' };

  const interpolated = template
    .replace('{{customer_name}}', customer.customer_name)
    .replace('{{cart_item_name}}', customer.cart_item_name)
    .replace('{{pincode}}', customer.pincode);

  assert.strictEqual(
    interpolated,
    'Namaste Ananya, items in your cart (including Kanchipuram Silk Saree) are reserved for 560001.',
    'Personalization tokens hydrate correctly'
  );
});

console.log(`\n=== RESULTS: ${passedTests} / ${totalTests} TESTS PASSED ===\n`);
if (passedTests !== totalTests) {
  process.exit(1);
}
