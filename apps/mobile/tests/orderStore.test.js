import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { useOrderStore, formatOrder, getStatusMeta } from '../src/store/orderStore.js';
import { orderService } from '../src/lib/api/services/orderService.js';

describe('Mobile orderStore Unit & Flow Tests', () => {
  beforeEach(() => {
    useOrderStore.setState({
      orders: [],
      currentOrder: null,
      currentQuote: null,
      activeIdempotencyKey: null,
      isLoading: false,
      error: null,
    });
  });

  describe('formatOrder & Status Metadata', () => {
    it('accurately resolves status metadata for all defined statuses', () => {
      assert.equal(getStatusMeta('PLACED').label, 'Order Placed');
      assert.equal(getStatusMeta('CONFIRMED').label, 'Order Confirmed');
      assert.equal(getStatusMeta('PACKED').label, 'Packed & Ready');
      assert.equal(getStatusMeta('DISPATCHED').label, 'Dispatched');
      assert.equal(getStatusMeta('OUT_FOR_DELIVERY').label, 'Out for Delivery');
      assert.equal(getStatusMeta('DELIVERED').label, 'Delivered');
      assert.equal(getStatusMeta('CANCELLED').label, 'Cancelled');
      assert.equal(getStatusMeta('DELIVERY_FAILED').label, 'Delivery Failed');
    });

    it('transforms raw server order into UI-compatible model with timelines', () => {
      const rawServerOrder = {
        id: 'ord_123',
        orderNumber: 'ORD-20261124-01001',
        status: 'PLACED',
        paymentMethod: 'COD',
        paymentStatus: 'PENDING',
        subtotalPaise: 500000,
        discountPaise: 0,
        couponDiscountPaise: 20000,
        couponCode: 'SAVE200',
        deliveryFeePaise: 4000,
        codFeePaise: 0,
        gstPaise: 25000,
        totalPaise: 484000,
        createdAt: '2026-11-24T05:00:00.000Z',
        shippingAddressSnapshot: {
          fullName: 'Rahul Sharma',
          phone: '9876543210',
          line1: '100 MG Road',
          city: 'Bengaluru',
          state: 'Karnataka',
          pincode: '560001',
        },
        items: [
          {
            id: 'item_1',
            titleSnapshot: 'Katan Silk Saree',
            skuSnapshot: 'KATAN-BLU',
            imageSnapshot: 'https://example.com/saree.jpg',
            quantity: 2,
            unitPricePaise: 250000,
            unitMrpPaise: 400000,
            totalPaise: 500000,
          },
        ],
        statusHistory: [
          { status: 'PLACED', comment: 'Order placed via COD', createdAt: '2026-11-24T05:00:00.000Z' },
        ],
      };

      const formatted = formatOrder(rawServerOrder);
      assert.equal(formatted.id, 'ord_123');
      assert.equal(formatted.statusLabel, 'Order Placed');
      assert.equal(formatted.pricing.subtotal, '5000.00');
      assert.equal(formatted.pricing.total, '4840.00');
      assert.equal(formatted.items.length, 1);
      assert.equal(formatted.items[0].name, 'Katan Silk Saree');
      assert.equal(formatted.shippingAddress.city, 'Bengaluru');
      assert.ok(formatted.timeline.length > 0);
      assert.equal(formatted.timeline[0].title, 'Order Placed');
      assert.equal(formatted.timeline[0].completed, true);
    });
  });

  describe('Idempotency & Order Placement Lifecycle', () => {
    it('generates an idempotency key and reuses the exact key on retry', () => {
      const store = useOrderStore.getState();
      assert.equal(store.activeIdempotencyKey, null);

      const key1 = store.getOrCreateIdempotencyKey();
      assert.ok(key1.startsWith('idem_'));

      const key2 = store.getOrCreateIdempotencyKey();
      assert.equal(key1, key2, 'Must reuse the exact same key across retries');
    });

    it('clears activeIdempotencyKey upon successful order placement', async () => {
      const origCreate = orderService.createOrder;
      try {
        orderService.createOrder = async (_payload, key) => ({
          id: 'ord_success_1',
          orderNumber: 'ORD-999',
          status: 'PLACED',
          totalPaise: 100000,
          createdAt: new Date().toISOString(),
          items: [],
        });

        const store = useOrderStore.getState();
        const initialKey = store.getOrCreateIdempotencyKey();
        assert.ok(initialKey);

        const order = await store.placeOrder({ addressId: 'addr_1' });
        assert.equal(order.id, 'ord_success_1');

        // Verify idempotency key was cleared for next order
        assert.equal(useOrderStore.getState().activeIdempotencyKey, null);
        assert.equal(useOrderStore.getState().orders.length, 1);
      } finally {
        orderService.createOrder = origCreate;
      }
    });

    it('preserves activeIdempotencyKey on network error for safe retry', async () => {
      const origCreate = orderService.createOrder;
      try {
        let attempts = 0;
        let capturedKeys = [];

        orderService.createOrder = async (_payload, key) => {
          attempts++;
          capturedKeys.push(key);
          if (attempts === 1) {
            throw new Error('Network timeout. Please retry.');
          }
          return {
            id: 'ord_retry_success',
            orderNumber: 'ORD-1000',
            status: 'PLACED',
            totalPaise: 200000,
            createdAt: new Date().toISOString(),
            items: [],
          };
        };

        const store = useOrderStore.getState();

        // First attempt fails
        await assert.rejects(
          async () => {
            await store.placeOrder({ addressId: 'addr_1' });
          },
          /Network timeout/
        );

        const retainedKey = useOrderStore.getState().activeIdempotencyKey;
        assert.ok(retainedKey, 'Idempotency key must be retained after failure');

        // Retry attempt succeeds
        const secondOrder = await store.placeOrder({ addressId: 'addr_1' });
        assert.equal(secondOrder.id, 'ord_retry_success');

        // Both attempts used the exact same key
        assert.equal(capturedKeys.length, 2);
        assert.equal(capturedKeys[0], capturedKeys[1]);
        assert.equal(useOrderStore.getState().activeIdempotencyKey, null);
      } finally {
        orderService.createOrder = origCreate;
      }
    });
  });
});
