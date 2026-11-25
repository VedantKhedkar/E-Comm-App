import { create } from 'zustand';
import { wishlistService } from '../lib/api/services/wishlistService.js';
import { useAuthStore } from './authStore.js';

export const useWishlistStore = create((set, get) => ({
  items: [],
  wishlist: [],
  isLoading: false,
  error: null,

  syncFromServer: (serverData) => {
    const rawItems = Array.isArray(serverData?.items) ? serverData.items : Array.isArray(serverData) ? serverData : [];
    const normalized = rawItems.map((item) => ({
      id: item.productId || item.id,
      productId: item.productId || item.id,
      title: item.name || item.title,
      name: item.name || item.title,
      brand: item.brand,
      price: item.pricePaise ? item.pricePaise / 100 : item.price,
      mrp: item.mrpPaise ? item.mrpPaise / 100 : item.mrp,
      image: item.thumbnailUrl || item.image || '',
      isAvailable: item.isAvailable !== false,
      stock: item.stock || 10,
      variants: item.variants || [],
    }));

    set({ items: normalized, wishlist: normalized, error: null });
  },

  fetchServerWishlist: async () => {
    const isAuth = useAuthStore.getState().isAuthenticated;
    if (!isAuth) return;

    set({ isLoading: true, error: null });
    try {
      const data = await wishlistService.getWishlist();
      get().syncFromServer(data);
    } catch (err) {
      set({ error: err.message });
    } finally {
      set({ isLoading: false });
    }
  },

  isInWishlist: (productId) => {
    return (get().items || []).some((item) => (item.productId || item.id) === productId);
  },

  toggleWishlist: async (product) => {
    const isAuth = useAuthStore.getState().isAuthenticated;
    const prodId = product.productId || product.id;
    const isPresent = get().isInWishlist(prodId);

    const previousItems = [...(get().items || [])];

    if (isPresent) {
      const next = previousItems.filter((item) => (item.productId || item.id) !== prodId);
      set({ items: next, wishlist: next });

      if (isAuth) {
        try {
          const serverData = await wishlistService.removeFromWishlist(prodId);
          get().syncFromServer(serverData);
        } catch (err) {
          // Rollback on error
          set({ items: previousItems, wishlist: previousItems, error: err.message });
          throw err;
        }
      }
    } else {
      const normalizedProd = {
        id: prodId,
        productId: prodId,
        title: product.title || product.name,
        name: product.name || product.title,
        brand: product.brand,
        price: product.price,
        mrp: product.mrp,
        image: (product.images && product.images[0]) || product.image || '',
        isAvailable: product.stock !== 0,
      };
      const next = [...previousItems, normalizedProd];
      set({ items: next, wishlist: next });

      if (isAuth) {
        try {
          const serverData = await wishlistService.addToWishlist(prodId);
          get().syncFromServer(serverData);
        } catch (err) {
          set({ items: previousItems, wishlist: previousItems, error: err.message });
          throw err;
        }
      }
    }
  },

  removeFromWishlist: async (productId) => {
    const isAuth = useAuthStore.getState().isAuthenticated;
    const previousItems = [...(get().items || [])];

    const next = previousItems.filter((item) => (item.productId || item.id) !== productId);
    set({ items: next, wishlist: next });

    if (isAuth) {
      try {
        const serverData = await wishlistService.removeFromWishlist(productId);
        get().syncFromServer(serverData);
      } catch (err) {
        set({ items: previousItems, wishlist: previousItems, error: err.message });
      }
    }
  },

  clearWishlist: () => set({ items: [], wishlist: [] }),

  mergeOnLogin: async () => {
    const guestItems = get().items || [];
    try {
      if (guestItems.length > 0) {
        const productIds = guestItems.map((i) => i.productId || i.id);
        const serverData = await wishlistService.mergeWishlist(productIds);
        get().syncFromServer(serverData);
      } else {
        await get().fetchServerWishlist();
      }
    } catch (err) {
      console.warn('Wishlist merge on login failed:', err.message);
    }
  },
}));
