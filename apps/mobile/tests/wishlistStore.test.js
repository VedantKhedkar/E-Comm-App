import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { useWishlistStore } from '../src/store/wishlistStore.js';
import { useAuthStore } from '../src/store/authStore.js';

describe('Mobile wishlistStore Unit & Contract Tests', () => {
  let originalFetch;

  beforeEach(() => {
    originalFetch = globalThis.fetch;
    useAuthStore.setState({
      user: null,
      role: 'customer',
      isAuthenticated: false,
      isGuest: true,
    });
    useWishlistStore.setState({
      items: [],
      wishlist: [],
      isLoading: false,
      error: null,
    });
  });

  describe('Guest Mode (Local Only)', () => {
    it('toggles wishlist item locally for guests', async () => {
      const mockProduct = {
        id: 'p_101',
        title: 'Kashmiri Saffron',
        brand: 'Bharat Spices',
        price: 999,
        mrp: 1200,
        image: 'https://example.com/saffron.jpg',
      };

      // Toggle ON
      await useWishlistStore.getState().toggleWishlist(mockProduct);
      assert.equal(useWishlistStore.getState().items.length, 1);
      assert.equal(useWishlistStore.getState().isInWishlist('p_101'), true);

      // Toggle OFF
      await useWishlistStore.getState().toggleWishlist(mockProduct);
      assert.equal(useWishlistStore.getState().items.length, 0);
      assert.equal(useWishlistStore.getState().isInWishlist('p_101'), false);
    });

    it('removes item directly via removeFromWishlist', async () => {
      const mockProduct = { id: 'p_102', title: 'Cardamom', price: 300 };
      await useWishlistStore.getState().toggleWishlist(mockProduct);
      assert.equal(useWishlistStore.getState().items.length, 1);

      await useWishlistStore.getState().removeFromWishlist('p_102');
      assert.equal(useWishlistStore.getState().items.length, 0);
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

    it('syncFromServer normalizes server wishlist DTO', () => {
      const serverData = [
        {
          productId: 'p_201',
          name: 'Handmade Copper Bottle',
          brand: 'Bharat Artisans',
          pricePaise: 129900,
          mrpPaise: 159900,
          thumbnailUrl: 'https://example.com/bottle.jpg',
          isAvailable: true,
        },
      ];

      useWishlistStore.getState().syncFromServer(serverData);

      const items = useWishlistStore.getState().items;
      assert.equal(items.length, 1);
      assert.equal(items[0].productId, 'p_201');
      assert.equal(items[0].price, 1299);
      assert.equal(items[0].mrp, 1599);
      assert.equal(items[0].isAvailable, true);
    });

    it('rolls back optimistic toggle when API fails', async () => {
      const mockProduct = {
        id: 'p_999',
        title: 'Error Trigger Product',
        price: 500,
      };

      globalThis.fetch = async () => {
        return new Response(
          JSON.stringify({
            success: false,
            message: 'Network request timed out',
          }),
          { status: 500, headers: { 'Content-Type': 'application/json' } }
        );
      };

      await assert.rejects(
        async () => {
          await useWishlistStore.getState().toggleWishlist(mockProduct);
        },
        { message: 'Network request timed out' }
      );

      // Verify rollback: state must remain empty
      assert.equal(useWishlistStore.getState().items.length, 0);
      assert.equal(useWishlistStore.getState().error, 'Network request timed out');
    });

    it('merges guest wishlist on login and syncs server state', async () => {
      useWishlistStore.setState({
        items: [{ id: 'p_1', productId: 'p_1' }, { id: 'p_2', productId: 'p_2' }],
      });

      const serverMerged = [
        { productId: 'p_1', name: 'Item 1', pricePaise: 5000 },
        { productId: 'p_2', name: 'Item 2', pricePaise: 8000 },
      ];

      globalThis.fetch = async (url) => {
        if (url.includes('/wishlist/merge')) {
          return new Response(
            JSON.stringify({
              success: true,
              data: serverMerged,
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          );
        }
        return new Response('{}', { status: 404 });
      };

      await useWishlistStore.getState().mergeOnLogin();

      assert.equal(useWishlistStore.getState().items.length, 2);
      assert.equal(useWishlistStore.getState().items[0].productId, 'p_1');
    });
  });
});
