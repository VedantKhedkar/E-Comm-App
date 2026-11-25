import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { useCartStore } from '../src/store/cartStore.js';
import { useAuthStore } from '../src/store/authStore.js';
import { cartService } from '../src/lib/api/services/cartService.js';

describe('Mobile cartStore Unit & Contract Tests', () => {
  let originalFetch;

  beforeEach(() => {
    originalFetch = globalThis.fetch;
    // Reset Zustand stores
    useAuthStore.setState({
      user: null,
      role: 'customer',
      isAuthenticated: false,
      isGuest: true,
    });
    useCartStore.setState({
      items: [],
      savedForLater: [],
      appliedCoupon: null,
      serverSummary: null,
      warnings: [],
      isLoading: false,
      error: null,
    });
  });

  describe('Guest Mode (Local Only)', () => {
    it('adds item to local cart for guest user', async () => {
      const mockProduct = {
        id: 'prod_1',
        name: 'Organic Mustard Oil',
        price: 249,
        mrp: 299,
        brand: 'Bharat Organics',
        images: ['https://example.com/oil.jpg'],
        variants: [{ id: 'var_1', sku: 'OIL-1L', name: '1 Litre' }],
      };

      await useCartStore.getState().addToCart(mockProduct, mockProduct.variants[0], 2);

      const items = useCartStore.getState().items;
      assert.equal(items.length, 1);
      assert.equal(items[0].productId, 'prod_1');
      assert.equal(items[0].variantId, 'var_1');
      assert.equal(items[0].quantity, 2);
      assert.equal(items[0].price, 249);
    });

    it('increments quantity when existing item is added', async () => {
      const mockProduct = {
        id: 'prod_1',
        name: 'Organic Mustard Oil',
        price: 249,
        mrp: 299,
        variants: [{ id: 'var_1', sku: 'OIL-1L' }],
      };

      await useCartStore.getState().addToCart(mockProduct, mockProduct.variants[0], 1);
      await useCartStore.getState().addToCart(mockProduct, mockProduct.variants[0], 2);

      const items = useCartStore.getState().items;
      assert.equal(items.length, 1);
      assert.equal(items[0].quantity, 3);
    });

    it('updates quantity and removes item when quantity reaches 0', async () => {
      const mockProduct = {
        id: 'prod_1',
        name: 'Rice',
        price: 150,
        mrp: 180,
        variants: [{ id: 'var_1', sku: 'RICE-5K' }],
      };

      await useCartStore.getState().addToCart(mockProduct, mockProduct.variants[0], 3);
      await useCartStore.getState().updateQuantity('var_1', 5);
      assert.equal(useCartStore.getState().items[0].quantity, 5);

      await useCartStore.getState().updateQuantity('var_1', 0);
      assert.equal(useCartStore.getState().items.length, 0);
    });

    it('handles save-for-later and move-to-cart locally for guests', async () => {
      const mockProduct = {
        id: 'prod_1',
        name: 'Ghee',
        price: 550,
        mrp: 650,
        variants: [{ id: 'var_1', sku: 'GHEE-500G' }],
      };

      await useCartStore.getState().addToCart(mockProduct, mockProduct.variants[0], 1);
      const itemId = useCartStore.getState().items[0].id;

      await useCartStore.getState().saveForLater(itemId);
      assert.equal(useCartStore.getState().items.length, 0);
      assert.equal(useCartStore.getState().savedForLater.length, 1);
      assert.equal(useCartStore.getState().savedForLater[0].id, itemId);

      await useCartStore.getState().moveToCart(itemId);
      assert.equal(useCartStore.getState().items.length, 1);
      assert.equal(useCartStore.getState().savedForLater.length, 0);
    });
  });

  describe('Authenticated Mode (Server Driven & Optimistic Updates)', () => {
    beforeEach(() => {
      useAuthStore.setState({
        user: { id: 'usr_c_01', name: 'Test Customer' },
        isAuthenticated: true,
        isGuest: false,
      });
    });

    it('syncFromServer correctly normalizes server DTO and prices in paise to rupees', () => {
      const serverResponse = {
        items: [
          {
            id: 'ci_1',
            productId: 'p_101',
            variantId: 'v_101',
            productName: 'Atta 10kg',
            brand: 'Bharat Harvest',
            pricePaise: 42000,
            mrpPaise: 48000,
            quantity: 2,
            stock: 25,
            isOutOfStock: false,
          },
        ],
        savedForLaterItems: [],
        appliedCoupon: {
          code: 'FESTIVE20',
          discountPaise: 8400,
        },
        summary: {
          subtotalPaise: 84000,
          discountPaise: 8400,
          deliveryFeePaise: 0,
          grandTotalPaise: 75600,
          totalSavingsPaise: 20400,
        },
        warnings: [],
      };

      useCartStore.getState().syncFromServer(serverResponse);

      const state = useCartStore.getState();
      assert.equal(state.items.length, 1);
      assert.equal(state.items[0].price, 420);
      assert.equal(state.items[0].mrp, 480);
      assert.equal(state.appliedCoupon.code, 'FESTIVE20');
      assert.equal(state.serverSummary.grandTotalPaise, 75600);
      assert.equal(state.serverSummary.subtotalPaise, 84000);
    });

    it('rolls back optimistic add to cart when server call fails', async () => {
      const mockProduct = {
        id: 'prod_99',
        name: 'Organic Honey',
        price: 350,
        mrp: 400,
        variants: [{ id: 'var_99', sku: 'HONEY-500' }],
      };

      globalThis.fetch = async () => {
        return new Response(
          JSON.stringify({
            success: false,
            message: 'Insufficient inventory for variant',
          }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      };

      await assert.rejects(
        async () => {
          await useCartStore.getState().addToCart(mockProduct, mockProduct.variants[0], 1);
        },
        { message: 'Insufficient inventory for variant' }
      );

      // Verify rollback: cart items must be empty
      const state = useCartStore.getState();
      assert.equal(state.items.length, 0);
      assert.equal(state.error, 'Insufficient inventory for variant');
    });

    it('merges guest cart on login and clears local state upon server sync', async () => {
      // Simulate guest having 2 items in store
      useCartStore.setState({
        items: [
          { variantId: 'var_1', quantity: 2 },
          { variantId: 'var_2', quantity: 1 },
        ],
      });

      const mergedServerData = {
        items: [
          {
            id: 'ci_m1',
            productId: 'p_1',
            variantId: 'var_1',
            productName: 'Item 1',
            pricePaise: 20000,
            mrpPaise: 25000,
            quantity: 2,
            stock: 10,
          },
          {
            id: 'ci_m2',
            productId: 'p_2',
            variantId: 'var_2',
            productName: 'Item 2',
            pricePaise: 15000,
            mrpPaise: 20000,
            quantity: 1,
            stock: 5,
          },
        ],
        savedForLaterItems: [],
        appliedCoupon: null,
        summary: {
          subtotalPaise: 55000,
          discountPaise: 0,
          deliveryFeePaise: 0,
          grandTotalPaise: 55000,
        },
        warnings: [],
      };

      globalThis.fetch = async (url) => {
        if (url.includes('/cart/merge')) {
          return new Response(
            JSON.stringify({
              success: true,
              data: mergedServerData,
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          );
        }
        return new Response('{}', { status: 404 });
      };

      await useCartStore.getState().mergeOnLogin();

      const state = useCartStore.getState();
      assert.equal(state.items.length, 2);
      assert.equal(state.items[0].id, 'ci_m1');
      assert.equal(state.serverSummary.grandTotalPaise, 55000);
    });
  });
});
