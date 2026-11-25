/**
 * BharatEcommerce Order Status State Machine
 * 
 * Defined Statuses:
 * - PLACED: Initial state when customer places the order.
 * - CONFIRMED: Verified and confirmed by system or store manager.
 * - PACKED: Order items packed and labeled in warehouse.
 * - DISPATCHED: Handed over to logistics carrier.
 * - OUT_FOR_DELIVERY: In transit on last-mile delivery run.
 * - DELIVERED: Successfully delivered to recipient (terminal).
 * - CANCELLED: Order cancelled before dispatch (terminal).
 * - DELIVERY_FAILED: Unsuccessful delivery attempt; can re-attempt or cancel.
 */

export const ORDER_STATUSES = {
  PLACED: 'PLACED',
  CONFIRMED: 'CONFIRMED',
  PACKED: 'PACKED',
  DISPATCHED: 'DISPATCHED',
  OUT_FOR_DELIVERY: 'OUT_FOR_DELIVERY',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
  DELIVERY_FAILED: 'DELIVERY_FAILED',
};

// Allowed transitions mapping
export const ALLOWED_TRANSITIONS = {
  PLACED: [ORDER_STATUSES.CONFIRMED, ORDER_STATUSES.CANCELLED],
  CONFIRMED: [ORDER_STATUSES.PACKED, ORDER_STATUSES.CANCELLED],
  PACKED: [ORDER_STATUSES.DISPATCHED, ORDER_STATUSES.CANCELLED],
  DISPATCHED: [ORDER_STATUSES.OUT_FOR_DELIVERY, ORDER_STATUSES.DELIVERY_FAILED],
  OUT_FOR_DELIVERY: [ORDER_STATUSES.DELIVERED, ORDER_STATUSES.DELIVERY_FAILED],
  DELIVERY_FAILED: [ORDER_STATUSES.OUT_FOR_DELIVERY, ORDER_STATUSES.CANCELLED],
  DELIVERED: [], // Terminal
  CANCELLED: [], // Terminal
};

// Customer-cancellable statuses (strictly before dispatch)
export const CANCELLABLE_BY_CUSTOMER_STATUSES = new Set([
  ORDER_STATUSES.PLACED,
  ORDER_STATUSES.CONFIRMED,
  ORDER_STATUSES.PACKED,
]);

/**
 * Checks if a transition between two order statuses is valid.
 */
export function canTransition(currentStatus, nextStatus) {
  if (!currentStatus || !nextStatus) return false;
  if (currentStatus === nextStatus) return true; // Idempotent no-op

  const allowed = ALLOWED_TRANSITIONS[currentStatus];
  return Boolean(allowed && allowed.includes(nextStatus));
}

/**
 * Asserts a valid transition, throwing a structured 400 error if forbidden.
 */
export function assertTransition(currentStatus, nextStatus) {
  if (!canTransition(currentStatus, nextStatus)) {
    throw {
      status: 400,
      message: `Invalid order status transition from "${currentStatus}" to "${nextStatus}".`,
      currentStatus,
      attemptedStatus: nextStatus,
      allowedNextStatuses: ALLOWED_TRANSITIONS[currentStatus] || [],
    };
  }
}
