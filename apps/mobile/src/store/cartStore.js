import { create } from 'zustand';
import { cartService } from '../lib/api/services/cartService.js';
import { useAuthStore } from './authStore.js';
import { resolveMediaUrl } from '../lib/api/mappers.js';

const lineQueues = new Map();
const lineSeqs = new Map();

function enqueueLineMutation(lineKey, fn) {
  const prev = lineQueues.get(lineKey) || Promise.resolve();
  const nextSeq = (lineSeqs.get(lineKey) || 0) + 1;
  lineSeqs.set(lineKey, nextSeq);

  const run = prev.then(
    () => fn(nextSeq, () => lineSeqs.get(lineKey) === nextSeq),
    () => fn(nextSeq, () => lineSeqs.get(lineKey) === nextSeq)
  );
  lineQueues.set(lineKey, run.catch(() => {}));
  return run;
}

export const useCartStore = create((set, get) => ({
  items: [],
  savedForLater: [],
  appliedCoupon: null,
  serverSummary: null,
  warnings: [],
  pendingItemIds: {},
  isLoading: false,
  error: null,

  /**
   * Normalizes server cart DTO into mobile UI schema
   */
  syncFromServer: (serverData) => {
    if (!serverData) return;

    const normalizedItems = (serverData.items || []).map((item) => ({
      id: item.id,
      itemId: item.id,
      productId: item.productId,
      variantId: item.variantId,
      variantSku: item.variantSku,
      title: item.productName,
      brand: item.brand,
      price: item.pricePaise / 100,
      mrp: item.mrpPaise / 100,
      image: resolveMediaUrl(item.thumbnailUrl || ''),
      variantLabel: item.variantName || 'Standard',
      quantity: item.quantity,
      stock: item.stock,
      isOutOfStock: item.isOutOfStock,
    }));

    const normalizedSaved = (serverData.savedForLaterItems || []).map((item) => ({
      id: item.id,
      itemId: item.id,
      productId: item.productId,
      variantId: item.variantId,
      variantSku: item.variantSku,
      title: item.productName,
      brand: item.brand,
      price: item.pricePaise / 100,
      mrp: item.mrpPaise / 100,
      image: resolveMediaUrl(item.thumbnailUrl || ''),
      variantLabel: item.variantName || 'Standard',
      quantity: item.quantity,
      stock: item.stock,
      isOutOfStock: item.isOutOfStock,
    }));

    set({
      items: normalizedItems,
      savedForLater: normalizedSaved,
      appliedCoupon: serverData.appliedCoupon || null,
      serverSummary: serverData.summary || null,
      warnings: serverData.warnings || [],
      error: null,
    });
  },

  /**
   * Loads cart from API when user is authenticated
   */
  fetchServerCart: async () => {
    const isAuth = useAuthStore.getState().isAuthenticated;
    if (!isAuth) return;

    set({ isLoading: true, error: null });
    try {
      const data = await cartService.getCart();
      get().syncFromServer(data);
    } catch (err) {
      set({ error: err.message });
    } finally {
      set({ isLoading: false });
    }
  },

  addToCart: async (product, variant, quantity = 1) => {
    const isAuth = useAuthStore.getState().isAuthenticated;
    const variantId = variant?.id || product?.variants?.[0]?.id;
    const variantSku = variant ? variant.sku : product.sku;

    // Optimistic client-side update
    const previousItems = [...get().items];
    const existingIndex = previousItems.findIndex(
      (i) => (variantId && i.variantId === variantId) || (i.productId === product.id && i.variantSku === variantSku)
    );

    if (existingIndex > -1) {
      const updated = [...previousItems];
      updated[existingIndex].quantity += quantity;
      set({ items: updated, ...(isAuth ? {} : { serverSummary: null }) });
    } else {
      const newItem = {
        id: `temp_${Date.now()}`,
        productId: product.id,
        variantId: variantId || null,
        title: product.title || product.name,
        brand: product.brand,
        price: variant?.pricePaise
          ? variant.pricePaise / 100
          : variant?.price ?? (product.pricePaise ? product.pricePaise / 100 : product.price),
        mrp: variant?.mrpPaise
          ? variant.mrpPaise / 100
          : variant?.mrp ?? (product.mrpPaise ? product.mrpPaise / 100 : product.mrp),
        image: resolveMediaUrl(
          (variant && variant.image) ||
            product.image ||
            (product.images && product.images[0]?.url) ||
            (product.images && product.images[0]) ||
            ''
        ),
        variantSku: variantSku,
        variantLabel: variant ? `${variant.color || ''} ${variant.size ? '• ' + variant.size : ''}`.trim() : 'Standard',
        quantity,
        stock: (variant && variant.stock) || product.stock || 10,
      };
      set({ items: [...previousItems, newItem], ...(isAuth ? {} : { serverSummary: null }) });
    }

    if (isAuth && variantId) {
      try {
        const serverData = await cartService.addItem({ variantId, quantity });
        get().syncFromServer(serverData);
      } catch (err) {
        // Rollback on error
        set({ items: previousItems, error: err.message });
        throw err;
      }
    }
  },

  removeFromCart: async (itemId, variantSku) => {
    const isAuth = useAuthStore.getState().isAuthenticated;
    const matched = get().items.find(
      (i) => i.id === itemId || i.productId === itemId || (variantSku && i.variantSku === variantSku)
    );
    const resolvedId = matched?.id || itemId;
    const lineKey = String(resolvedId || variantSku || 'unknown');

    return enqueueLineMutation(lineKey, async (_seq, isLatest) => {
      const previousItems = [...get().items];
      set((state) => ({
        items: previousItems.filter((i) => i.id !== resolvedId && !(variantSku && i.variantSku === variantSku)),
        ...(isAuth ? {} : { serverSummary: null }),
        pendingItemIds: { ...state.pendingItemIds, [lineKey]: true },
      }));

      try {
        if (isAuth && resolvedId && !String(resolvedId).startsWith('temp_')) {
          const serverData = await cartService.removeItem(resolvedId);
          if (isLatest()) {
            get().syncFromServer(serverData);
          }
        }
      } catch (err) {
        if (isLatest()) {
          set({ items: previousItems, error: err.message });
        }
      } finally {
        set((state) => {
          const next = { ...state.pendingItemIds };
          delete next[lineKey];
          return { pendingItemIds: next };
        });
      }
    });
  },

  updateQuantity: async (itemId, variantSku, quantity) => {
    let targetQuantity = quantity;
    let targetSku = variantSku;
    if (typeof variantSku === 'number' && quantity === undefined) {
      targetQuantity = variantSku;
      targetSku = null;
    }

    if (targetQuantity <= 0) {
      return get().removeFromCart(itemId, targetSku);
    }

    const isAuth = useAuthStore.getState().isAuthenticated;
    const matched = get().items.find(
      (item) =>
        item.id === itemId ||
        item.productId === itemId ||
        (item.variantId && item.variantId === itemId) ||
        (targetSku && item.variantSku === targetSku)
    );
    const resolvedId = matched?.id || itemId;
    const lineKey = String(resolvedId || targetSku || 'unknown');

    return enqueueLineMutation(lineKey, async (_seq, isLatest) => {
      const previousItems = [...get().items];
      set((state) => ({
        items: get().items.map((item) => {
          if (
            item.id === resolvedId ||
            item.productId === itemId ||
            (item.variantId && item.variantId === itemId) ||
            (targetSku && item.variantSku === targetSku)
          ) {
            return { ...item, quantity: targetQuantity };
          }
          return item;
        }),
        ...(isAuth ? {} : { serverSummary: null }),
        pendingItemIds: { ...state.pendingItemIds, [lineKey]: true },
      }));

      try {
        if (isAuth && resolvedId && !String(resolvedId).startsWith('temp_')) {
          const serverData = await cartService.updateItem(resolvedId, { quantity: targetQuantity });
          if (isLatest()) {
            get().syncFromServer(serverData);
          }
        }
      } catch (err) {
        if (isLatest()) {
          set({ items: previousItems, error: err.message });
        }
      } finally {
        set((state) => {
          const next = { ...state.pendingItemIds };
          delete next[lineKey];
          return { pendingItemIds: next };
        });
      }
    });
  },

  saveForLater: async (itemId, variantSku) => {
    const isAuth = useAuthStore.getState().isAuthenticated;
    const item = get().items.find((i) => i.id === itemId || (variantSku && i.variantSku === variantSku));
    if (!item) return;

    const previousItems = [...get().items];
    const previousSaved = [...get().savedForLater];

    set({
      items: previousItems.filter((i) => i.id !== itemId && i.variantSku !== variantSku),
      savedForLater: [item, ...previousSaved],
    });

    if (isAuth && itemId && !itemId.startsWith('temp_')) {
      try {
        const serverData = await cartService.saveForLater(itemId);
        get().syncFromServer(serverData);
      } catch (err) {
        set({ items: previousItems, savedForLater: previousSaved, error: err.message });
      }
    }
  },

  moveToCartFromSaved: async (item) => {
    const isAuth = useAuthStore.getState().isAuthenticated;
    const previousItems = [...get().items];
    const previousSaved = [...get().savedForLater];

    set({
      savedForLater: previousSaved.filter((i) => i.id !== item.id),
      items: [...previousItems, item],
    });

    if (isAuth && item.id && !item.id.startsWith('temp_')) {
      try {
        const serverData = await cartService.moveToCart(item.id);
        get().syncFromServer(serverData);
      } catch (err) {
        set({ items: previousItems, savedForLater: previousSaved, error: err.message });
      }
    }
  },

  moveToCart: async (itemId) => {
    const item = get().savedForLater.find((i) => i.id === itemId);
    if (item) {
      return get().moveToCartFromSaved(item);
    }
  },

  removeSavedForLater: async (itemId) => {
    const isAuth = useAuthStore.getState().isAuthenticated;
    const previousSaved = [...get().savedForLater];

    set({
      savedForLater: previousSaved.filter((i) => i.id !== itemId),
    });

    if (isAuth && itemId && !itemId.startsWith('temp_')) {
      try {
        const serverData = await cartService.removeItem(itemId);
        get().syncFromServer(serverData);
      } catch (err) {
        set({ savedForLater: previousSaved, error: err.message });
      }
    }
  },

  applyCoupon: async (couponOrCode) => {
    const isAuth = useAuthStore.getState().isAuthenticated;
    const code = typeof couponOrCode === 'string' ? couponOrCode : couponOrCode?.code;

    if (!code) throw new Error('Coupon code is required');

    if (isAuth) {
      const serverData = await cartService.applyCoupon(code);
      get().syncFromServer(serverData);
      return serverData;
    } else {
      // Guest local evaluation
      const subtotal = get().getSubtotal();
      if (couponOrCode.minOrderValue && subtotal < couponOrCode.minOrderValue) {
        throw new Error(`Minimum order of ₹${couponOrCode.minOrderValue} required for this coupon`);
      }
      set({ appliedCoupon: couponOrCode });
    }
  },

  removeCoupon: async () => {
    const isAuth = useAuthStore.getState().isAuthenticated;
    if (isAuth) {
      const serverData = await cartService.removeCoupon();
      get().syncFromServer(serverData);
    } else {
      set({ appliedCoupon: null });
    }
  },

  resetLocal: () => {
    set({
      items: [],
      savedForLater: [],
      appliedCoupon: null,
      serverSummary: null,
      warnings: [],
      isLoading: false,
      error: null,
    });
  },

  clearCart: async () => {
    const isAuth = useAuthStore.getState().isAuthenticated;
    set({ items: [], appliedCoupon: null, serverSummary: null, warnings: [] });

    if (isAuth) {
      try {
        await cartService.clearCart();
      } catch (err) {
        console.warn('Failed to clear cart on server:', err.message);
      }
    }
  },

  /**
   * Merges guest items into server cart on login/registration
   */
  mergeOnLogin: async () => {
    const guestItems = get().items.filter((i) => i.variantId);
    try {
      if (guestItems.length > 0) {
        const payload = guestItems.map((i) => ({
          variantId: i.variantId,
          quantity: i.quantity,
        }));
        const serverData = await cartService.mergeCart(payload);
        get().syncFromServer(serverData);
      } else {
        await get().fetchServerCart();
      }
    } catch (err) {
      console.warn('Cart merge on login failed:', err.message);
    }
  },

  // Price calculations (prefer server source of truth when present)
  getTotalCount: () => {
    return get().items.reduce((acc, item) => acc + item.quantity, 0);
  },

  getSubtotal: () => {
    const isAuth = useAuthStore.getState().isAuthenticated;
    const summary = get().serverSummary;
    if (isAuth && summary && summary.subtotalPaise !== undefined) {
      return summary.subtotalPaise / 100;
    }
    return get().items.reduce((acc, item) => acc + (Number(item.price) || 0) * item.quantity, 0);
  },

  getTotalMrp: () => {
    const isAuth = useAuthStore.getState().isAuthenticated;
    const summary = get().serverSummary;
    if (isAuth && summary && summary.totalMrpPaise !== undefined) {
      return summary.totalMrpPaise / 100;
    }
    return get().items.reduce((acc, item) => acc + (Number(item.mrp || item.price) || 0) * item.quantity, 0);
  },

  getTotalSavings: () => {
    const isAuth = useAuthStore.getState().isAuthenticated;
    const summary = get().serverSummary;
    if (isAuth && summary && summary.totalSavingsPaise !== undefined) {
      return summary.totalSavingsPaise / 100;
    }
    const subtotal = get().getSubtotal();
    const totalMrp = get().getTotalMrp();
    return Math.max(0, totalMrp - subtotal);
  },

  getCouponDiscount: () => {
    const isAuth = useAuthStore.getState().isAuthenticated;
    const summary = get().serverSummary;
    if (isAuth && summary && summary.couponDiscountPaise !== undefined) {
      return summary.couponDiscountPaise / 100;
    }
    const coupon = get().appliedCoupon;
    if (!coupon) return 0;
    const subtotal = get().getSubtotal();

    if (coupon.discountType === 'percentage' || coupon.discountType === 'PERCENTAGE') {
      const calculated = Math.round((subtotal * (coupon.discountValue || coupon.value)) / 100);
      return coupon.maxDiscount ? Math.min(calculated, coupon.maxDiscount) : calculated;
    } else if (coupon.discountType === 'fixed' || coupon.discountType === 'FLAT') {
      return Math.min(coupon.discountValue || coupon.value, subtotal);
    }
    return 0;
  },

  getDeliveryFee: () => {
    const isAuth = useAuthStore.getState().isAuthenticated;
    const summary = get().serverSummary;
    if (isAuth && summary && summary.deliveryFeePaise !== undefined) {
      return summary.deliveryFeePaise / 100;
    }
    const subtotal = get().getSubtotal();
    if (subtotal === 0) return 0;
    return subtotal >= 499 ? 0 : 49;
  },

  getGrandTotal: () => {
    const isAuth = useAuthStore.getState().isAuthenticated;
    const summary = get().serverSummary;
    if (isAuth && summary && summary.grandTotalPaise !== undefined) {
      return summary.grandTotalPaise / 100;
    }
    const subtotal = get().getSubtotal();
    const delivery = get().getDeliveryFee();
    const coupon = get().getCouponDiscount();
    return Math.max(0, subtotal + delivery - coupon);
  },
}));
