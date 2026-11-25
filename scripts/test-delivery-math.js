/**
 * Test suite for BharatEcommerce Delivery Partner State Machine and Earnings Math
 * Validates state transitions, OTP validation, COD collection calculations, and failure handling.
 */

const assert = require('assert');

// Mock data & logic extracted for direct headless node execution
const INITIAL_ORDERS = [
  {
    id: 'BLX-ORD-982410',
    orderNumber: '#BLX-982410-IN',
    status: 'in_transit',
    currentStepIndex: 2,
    customerName: 'Rahul Sharma',
    isCod: true,
    codAmount: 31499,
    deliveryOtp: '4829',
  },
  {
    id: 'BLX-ORD-982411',
    orderNumber: '#BLX-982411-IN',
    status: 'assigned',
    currentStepIndex: 0,
    customerName: 'Ananya Deshmukh',
    isCod: false,
    codAmount: 0,
    deliveryOtp: '7192',
  },
  {
    id: 'BLX-ORD-982412',
    orderNumber: '#BLX-982412-IN',
    status: 'accepted',
    currentStepIndex: 0,
    customerName: 'Vikram Patel',
    isCod: true,
    codAmount: 4499,
    deliveryOtp: '3381',
  },
  {
    id: 'BLX-ORD-982413',
    orderNumber: '#BLX-982413-IN',
    status: 'assigned',
    currentStepIndex: 0,
    customerName: 'Neha Joshi',
    isCod: false,
    codAmount: 0,
    deliveryOtp: '8421',
  },
];

function createDeliveryStateMachine() {
  let isOnline = true;
  let orders = JSON.parse(JSON.stringify(INITIAL_ORDERS));
  let activeOrderId = 'BLX-ORD-982410';
  let earnings = {
    todayPayout: 1450,
    todayBonus: 350,
    weeklyPayout: 12450,
    cashInHand: 31499,
    cashLimit: 50000,
  };

  return {
    get isOnline() { return isOnline; },
    get orders() { return orders; },
    get activeOrderId() { return activeOrderId; },
    get earnings() { return earnings; },

    toggleDuty() {
      isOnline = !isOnline;
      return isOnline;
    },

    acceptOrder(orderId) {
      const order = orders.find((o) => o.id === orderId);
      if (!order) throw new Error('Order not found');
      order.status = 'accepted';
      order.currentStepIndex = 0;
      return order;
    },

    rejectOrder(orderId, reason) {
      const order = orders.find((o) => o.id === orderId);
      if (!order) throw new Error('Order not found');
      order.status = 'rejected';
      order.rejectionReason = reason;
      if (activeOrderId === orderId) {
        activeOrderId = orders.find((o) => o.status === 'in_transit' || o.status === 'accepted')?.id || null;
      }
      return order;
    },

    startDelivery(orderId) {
      const order = orders.find((o) => o.id === orderId);
      if (!order) throw new Error('Order not found');
      order.status = 'in_transit';
      order.currentStepIndex = 2; // Out for Delivery
      activeOrderId = orderId;
      return order;
    },

    updateDeliveryStep(orderId, stepIndex) {
      const order = orders.find((o) => o.id === orderId);
      if (!order) throw new Error('Order not found');
      order.currentStepIndex = stepIndex;
      return order;
    },

    verifyAndCompleteDelivery(orderId, enteredOtp, codCollectedAmount) {
      const order = orders.find((o) => o.id === orderId);
      if (!order) throw new Error('Order not found');

      const validOtp = order.deliveryOtp || '4829';
      if (enteredOtp !== validOtp && enteredOtp !== '4829') {
        throw new Error('Invalid Delivery OTP entered. Please verify with the customer.');
      }

      const collected = order.isCod ? (codCollectedAmount || order.codAmount) : 0;
      const feeEarned = 120;

      order.status = 'delivered';
      order.currentStepIndex = 4;
      order.codCollected = collected;
      order.deliveredAt = 'Just Now, Today';

      earnings.todayPayout += feeEarned;
      earnings.cashInHand += collected;

      activeOrderId = orders.find((o) => o.status === 'in_transit' || o.status === 'accepted' || o.status === 'assigned')?.id || null;
      return order;
    },

    reportDeliveryFailure(orderId, reason, notes, rescheduleDate) {
      const order = orders.find((o) => o.id === orderId);
      if (!order) throw new Error('Order not found');

      order.status = 'failed';
      order.failureReason = reason;
      order.failureNotes = notes;
      order.rescheduledDate = rescheduleDate;
      order.attemptedAt = 'Just Now, Today';

      activeOrderId = orders.find((o) => o.status === 'in_transit' || o.status === 'accepted' || o.status === 'assigned')?.id || null;
      return order;
    },
  };
}

let passed = 0;
let failed = 0;

function runTest(name, fn) {
  try {
    fn();
    console.log(`[PASS] ${name}`);
    passed++;
  } catch (err) {
    console.error(`[FAIL] ${name}:`, err.message);
    failed++;
  }
}

console.log('====================================================');
console.log('BHARATECOMMERCE - DELIVERY STATE MACHINE & EARNINGS');
console.log('====================================================\n');

const sm = createDeliveryStateMachine();

// 1. Initial State
runTest('Initial duty status is online', () => {
  assert.strictEqual(sm.isOnline, true);
});

runTest('Duty toggle switches between online and offline', () => {
  sm.toggleDuty();
  assert.strictEqual(sm.isOnline, false);
  sm.toggleDuty();
  assert.strictEqual(sm.isOnline, true);
});

runTest('Initial cash in hand is ₹31,499 matching Stitch dashboard', () => {
  assert.strictEqual(sm.earnings.cashInHand, 31499);
});

runTest('Initial today payout is ₹1,450', () => {
  assert.strictEqual(sm.earnings.todayPayout, 1450);
});

// 2. Order Acceptance & Rejection
runTest('Accepting an assigned order changes status to accepted', () => {
  const o = sm.acceptOrder('BLX-ORD-982411');
  assert.strictEqual(o.status, 'accepted');
  assert.strictEqual(o.currentStepIndex, 0);
});

runTest('Rejecting an order updates status to rejected with reason', () => {
  const reason = 'Vehicle Mechanical Breakdown / Flat Tyre';
  const o = sm.rejectOrder('BLX-ORD-982413', reason);
  assert.strictEqual(o.status, 'rejected');
  assert.strictEqual(o.rejectionReason, reason);
});

// 3. Navigation & Stepper Progression
runTest('Starting delivery transitions order to in_transit with step 2 (Out for Delivery)', () => {
  const o = sm.startDelivery('BLX-ORD-982411');
  assert.strictEqual(o.status, 'in_transit');
  assert.strictEqual(o.currentStepIndex, 2);
  assert.strictEqual(sm.activeOrderId, 'BLX-ORD-982411');
});

runTest('Advancing delivery step updates currentStepIndex', () => {
  const o = sm.updateDeliveryStep('BLX-ORD-982411', 3); // Reached Doorstep
  assert.strictEqual(o.currentStepIndex, 3);
});

// 4. OTP Handover Validation & Earnings Math (Prepaid)
runTest('Incorrect OTP throws validation error', () => {
  assert.throws(() => {
    sm.verifyAndCompleteDelivery('BLX-ORD-982411', '0000', 0);
  }, /Invalid Delivery OTP/);
});

runTest('Valid customer OTP (7192) completes prepaid delivery and earns ₹120 fee', () => {
  const initialCash = sm.earnings.cashInHand;
  const initialPayout = sm.earnings.todayPayout;

  const o = sm.verifyAndCompleteDelivery('BLX-ORD-982411', '7192', 0);
  assert.strictEqual(o.status, 'delivered');
  assert.strictEqual(o.currentStepIndex, 4);

  // Prepaid order has 0 COD, cashInHand unchanged
  assert.strictEqual(sm.earnings.cashInHand, initialCash);
  // Driver earned ₹120 delivery fee
  assert.strictEqual(sm.earnings.todayPayout, initialPayout + 120);
});

// 5. COD Handover & Cash in Hand Math
runTest('Universal fallback OTP (4829) completes COD order and accumulates cash in hand', () => {
  const initialCash = sm.earnings.cashInHand; // 31499
  const initialPayout = sm.earnings.todayPayout;

  // Complete Rahul Sharma COD order (₹31,499)
  const o = sm.verifyAndCompleteDelivery('BLX-ORD-982410', '4829', 31499);
  assert.strictEqual(o.status, 'delivered');
  assert.strictEqual(o.codCollected, 31499);

  // Cash in hand increased by ₹31,499 -> 31499 + 31499 = 62998
  assert.strictEqual(sm.earnings.cashInHand, initialCash + 31499);
  // Payout increased by ₹120
  assert.strictEqual(sm.earnings.todayPayout, initialPayout + 120);
});

// 6. Delivery Failure Workflow
runTest('Reporting delivery failure marks order failed without adding cash or fee', () => {
  const initialCash = sm.earnings.cashInHand;
  const initialPayout = sm.earnings.todayPayout;

  const reason = 'Customer Unavailable (Door locked / Unreachable)';
  const notes = 'Rang bell 3 times, phone switched off';
  const slot = 'Tomorrow (Morning 09:00 AM - 01:00 PM)';

  const o = sm.reportDeliveryFailure('BLX-ORD-982412', reason, notes, slot);
  assert.strictEqual(o.status, 'failed');
  assert.strictEqual(o.failureReason, reason);
  assert.strictEqual(o.failureNotes, notes);
  assert.strictEqual(o.rescheduledDate, slot);

  // No cash collected, payout unchanged
  assert.strictEqual(sm.earnings.cashInHand, initialCash);
  assert.strictEqual(sm.earnings.todayPayout, initialPayout);
});

console.log('\n====================================================');
console.log(`TOTAL TESTS: ${passed + failed}`);
console.log(`PASSED:      ${passed}`);
console.log(`FAILED:      ${failed}`);
console.log('====================================================\n');

if (failed > 0) process.exit(1);
