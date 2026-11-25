import test, { describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  ORDER_STATUSES,
  ALLOWED_TRANSITIONS,
  canTransition,
  assertTransition,
} from '../src/modules/order/order.state-machine.js';

describe('Order Status State Machine Unit Tests', () => {
  test('allows all valid defined transitions according to the state machine matrix', () => {
    // PLACED -> CONFIRMED, CANCELLED
    assert.equal(canTransition(ORDER_STATUSES.PLACED, ORDER_STATUSES.CONFIRMED), true);
    assert.equal(canTransition(ORDER_STATUSES.PLACED, ORDER_STATUSES.CANCELLED), true);

    // CONFIRMED -> PACKED, CANCELLED
    assert.equal(canTransition(ORDER_STATUSES.CONFIRMED, ORDER_STATUSES.PACKED), true);
    assert.equal(canTransition(ORDER_STATUSES.CONFIRMED, ORDER_STATUSES.CANCELLED), true);

    // PACKED -> DISPATCHED, CANCELLED
    assert.equal(canTransition(ORDER_STATUSES.PACKED, ORDER_STATUSES.DISPATCHED), true);
    assert.equal(canTransition(ORDER_STATUSES.PACKED, ORDER_STATUSES.CANCELLED), true);

    // DISPATCHED -> OUT_FOR_DELIVERY, DELIVERY_FAILED
    assert.equal(canTransition(ORDER_STATUSES.DISPATCHED, ORDER_STATUSES.OUT_FOR_DELIVERY), true);
    assert.equal(canTransition(ORDER_STATUSES.DISPATCHED, ORDER_STATUSES.DELIVERY_FAILED), true);

    // OUT_FOR_DELIVERY -> DELIVERED, DELIVERY_FAILED
    assert.equal(canTransition(ORDER_STATUSES.OUT_FOR_DELIVERY, ORDER_STATUSES.DELIVERED), true);
    assert.equal(canTransition(ORDER_STATUSES.OUT_FOR_DELIVERY, ORDER_STATUSES.DELIVERY_FAILED), true);

    // DELIVERY_FAILED -> OUT_FOR_DELIVERY, CANCELLED
    assert.equal(canTransition(ORDER_STATUSES.DELIVERY_FAILED, ORDER_STATUSES.OUT_FOR_DELIVERY), true);
    assert.equal(canTransition(ORDER_STATUSES.DELIVERY_FAILED, ORDER_STATUSES.CANCELLED), true);
  });

  test('assertTransition passes cleanly on valid transitions', () => {
    assert.doesNotThrow(() => {
      assertTransition(ORDER_STATUSES.PLACED, ORDER_STATUSES.CONFIRMED);
      assertTransition(ORDER_STATUSES.CONFIRMED, ORDER_STATUSES.PACKED);
      assertTransition(ORDER_STATUSES.PACKED, ORDER_STATUSES.DISPATCHED);
      assertTransition(ORDER_STATUSES.DISPATCHED, ORDER_STATUSES.OUT_FOR_DELIVERY);
      assertTransition(ORDER_STATUSES.OUT_FOR_DELIVERY, ORDER_STATUSES.DELIVERED);
    });
  });

  test('rejects forbidden transitions jumping steps or moving backwards', () => {
    // Jump: PLACED directly to DELIVERED or DISPATCHED
    assert.equal(canTransition(ORDER_STATUSES.PLACED, ORDER_STATUSES.DELIVERED), false);
    assert.equal(canTransition(ORDER_STATUSES.PLACED, ORDER_STATUSES.DISPATCHED), false);
    assert.equal(canTransition(ORDER_STATUSES.PLACED, ORDER_STATUSES.OUT_FOR_DELIVERY), false);

    // Backwards: CONFIRMED to PLACED
    assert.equal(canTransition(ORDER_STATUSES.CONFIRMED, ORDER_STATUSES.PLACED), false);

    // Backwards: DISPATCHED to PACKED or CONFIRMED
    assert.equal(canTransition(ORDER_STATUSES.DISPATCHED, ORDER_STATUSES.PACKED), false);
    assert.equal(canTransition(ORDER_STATUSES.DISPATCHED, ORDER_STATUSES.CONFIRMED), false);

    // Disallowed: CANCELLED after DISPATCHED
    assert.equal(canTransition(ORDER_STATUSES.DISPATCHED, ORDER_STATUSES.CANCELLED), false);
    assert.equal(canTransition(ORDER_STATUSES.OUT_FOR_DELIVERY, ORDER_STATUSES.CANCELLED), false);

    // Terminal: DELIVERED cannot transition anywhere
    assert.equal(canTransition(ORDER_STATUSES.DELIVERED, ORDER_STATUSES.CANCELLED), false);
    assert.equal(canTransition(ORDER_STATUSES.DELIVERED, ORDER_STATUSES.PLACED), false);
    assert.equal(canTransition(ORDER_STATUSES.DELIVERED, ORDER_STATUSES.CONFIRMED), false);

    // Terminal: CANCELLED cannot transition anywhere
    assert.equal(canTransition(ORDER_STATUSES.CANCELLED, ORDER_STATUSES.PLACED), false);
    assert.equal(canTransition(ORDER_STATUSES.CANCELLED, ORDER_STATUSES.DELIVERED), false);
  });

  test('assertTransition throws HTTP 400 structured error on forbidden transition', () => {
    assert.throws(
      () => {
        assertTransition(ORDER_STATUSES.DISPATCHED, ORDER_STATUSES.CANCELLED);
      },
      (err) => {
        assert.equal(err.status, 400);
        assert.match(err.message, /Invalid order status transition/);
        assert.equal(err.currentStatus, ORDER_STATUSES.DISPATCHED);
        assert.equal(err.attemptedStatus, ORDER_STATUSES.CANCELLED);
        return true;
      }
    );
  });

  test('handles idempotent same-state transition', () => {
    assert.equal(canTransition(ORDER_STATUSES.CONFIRMED, ORDER_STATUSES.CONFIRMED), true);
    assert.doesNotThrow(() => {
      assertTransition(ORDER_STATUSES.CONFIRMED, ORDER_STATUSES.CONFIRMED);
    });
  });
});
