import { create } from 'zustand';
import { authService } from '../lib/api/services/authService.js';
import { addressService } from '../lib/api/services/addressService.js';
import { profileService } from '../lib/api/services/profileService.js';
import { getRefreshToken, refreshSession, clearTokens } from '../lib/api/client.js';
import { queryClient } from '../lib/queryClient.js';

async function clearPerUserClientState({ preserveGuestCart = false } = {}) {
  try {
    const { useCartStore } = await import('./cartStore.js');
    const { useWishlistStore } = await import('./wishlistStore.js');
    const { useOrderStore } = await import('./orderStore.js');
    const { useTicketStore } = await import('./ticketStore.js');
    if (!preserveGuestCart) {
      useCartStore.getState().resetLocal();
      useWishlistStore.getState().clearWishlist();
    }
    useOrderStore.getState().clearOrders();
    useTicketStore.getState().clearTickets();
  } catch (e) {}
  try {
    queryClient.clear();
  } catch (e) {}
}

const normalizeAddress = (addr) => {
  if (!addr) return addr;
  return {
    ...addr,
    name: addr.name || addr.fullName || '',
    fullName: addr.fullName || addr.name || '',
    addressLine1: addr.addressLine1 || addr.line1 || '',
    line1: addr.line1 || addr.addressLine1 || '',
    addressLine2: addr.addressLine2 || addr.line2 || '',
    line2: addr.line2 || addr.addressLine2 || '',
  };
};

export const useAuthStore = create((set, get) => ({
  user: null,
  role: 'customer', // 'customer' | 'delivery'
  isAuthenticated: false,
  isGuest: false,
  isRestoringSession: true,
  hasSeenOnboarding: false,
  pendingPhone: '',
  pendingEmail: '',
  guestAddresses: [],
  guestLocation: null, // { pincode, city, state, serviceable }

  setPendingPhone: (phone) => set({ pendingPhone: phone }),
  setPendingEmail: (email) => set({ pendingEmail: email }),
  setHasSeenOnboarding: (hasSeen) => set({ hasSeenOnboarding: hasSeen }),
  setGuestLocation: (loc) => set({ guestLocation: loc }),

  /**
   * Restores existing session from SecureStore on app launch
   */
  restoreSession: async () => {
    try {
      const storedRefreshToken = await getRefreshToken();
      if (!storedRefreshToken) {
        set({ isRestoringSession: false });
        return null;
      }

      await refreshSession();
      const me = await authService.getMe();
      if (me) {
        const role = me.role === 'DELIVERY_PARTNER' ? 'delivery' : 'customer';
        set({
          user: me,
          role,
          isAuthenticated: true,
          isGuest: false,
          isRestoringSession: false,
        });

        // Background load server cart, wishlist, and addresses
        try {
          const { useCartStore } = await import('./cartStore.js');
          const { useWishlistStore } = await import('./wishlistStore.js');
          useCartStore.getState().fetchServerCart().catch(() => {});
          useWishlistStore.getState().fetchServerWishlist().catch(() => {});
          get().fetchAddresses().catch(() => {});
        } catch (e) {}

        return me;
      }
    } catch (err) {
      console.warn('Session restoration skipped or token expired:', err.message);
      await clearTokens();
    } finally {
      set({ isRestoringSession: false });
    }
    return null;
  },

  /**
   * Customer Mobile OTP Verification (routed by /me role)
   */
  loginWithOtp: async (phone, otp) => {
    if (!otp || otp.trim().length !== 6) {
      throw new Error('Please enter a valid 6-digit OTP');
    }

    const resolvedPhone = phone || get().pendingPhone;
    await authService.verifyPhoneOtp({
      phone: resolvedPhone,
      phoneNumber: resolvedPhone,
      otp: otp.trim(),
      code: otp.trim(),
      purpose: 'LOGIN',
    });

    const prevUserId = get().user?.id;
    const wasGuest = get().isGuest && !prevUserId;

    const me = await authService.getMe();
    const role = me?.role === 'DELIVERY_PARTNER' ? 'delivery' : 'customer';

    await clearPerUserClientState({ preserveGuestCart: wasGuest });

    set({
      user: me,
      role,
      isAuthenticated: true,
      isGuest: false,
      pendingPhone: '',
      pendingEmail: '',
      guestAddresses: [],
    });

    if (role === 'customer') {
      try {
        const { useCartStore } = await import('./cartStore.js');
        const { useWishlistStore } = await import('./wishlistStore.js');
        if (wasGuest) {
          useCartStore.getState().mergeOnLogin().catch(() => {});
          useWishlistStore.getState().mergeOnLogin().catch(() => {});
        } else {
          useCartStore.getState().fetchServerCart().catch(() => {});
          useWishlistStore.getState().fetchServerWishlist().catch(() => {});
        }
        get().fetchAddresses().catch(() => {});
      } catch (e) {}
    }

    return me;
  },

  /**
   * Delivery Partner OTP Verification (routed by /me role)
   */
  loginPartnerWithOtp: async (phone, otp) => {
    if (!otp || otp.trim().length !== 6) {
      throw new Error('Please enter a valid 6-digit OTP');
    }

    await authService.verifyPartnerOtp({
      phone,
      code: otp.trim(),
      otp: otp.trim(),
    });

    const me = await authService.getMe();
    const role = me?.role === 'DELIVERY_PARTNER' ? 'delivery' : 'customer';
    await clearPerUserClientState();
    set({
      user: me,
      role,
      isAuthenticated: true,
      isGuest: false,
      pendingPhone: '',
      pendingEmail: '',
      guestAddresses: [],
    });

    return me;
  },

  /**
   * Real Customer Registration (name, phone, optional email; no password)
   */
  register: async ({ name, fullName, phone, email }) => {
    const resolvedName = name || fullName;
    const { user } = await authService.register({
      name: resolvedName,
      fullName: resolvedName,
      phone,
      email,
    });

    set({
      user: user || null,
      role: 'customer',
      isAuthenticated: false,
      isGuest: false,
      pendingPhone: phone || '',
      pendingEmail: email || '',
    });

    return user;
  },

  continueAsGuest: () => {
    set({
      user: null,
      isAuthenticated: false,
      isGuest: true,
    });
  },

  logout: async () => {
    try {
      await authService.logout();
    } catch (err) {
      // Ignore
    } finally {
      await clearTokens();
      await clearPerUserClientState();
      set({
        user: null,
        role: 'customer',
        isAuthenticated: false,
        isGuest: false,
        pendingPhone: '',
        pendingEmail: '',
        guestAddresses: [],
      });
    }
  },

  updateUser: (updates) => {
    set((state) => ({
      user: state.user ? { ...state.user, ...updates } : null,
    }));
  },

  fetchAddresses: async () => {
    if (!get().isAuthenticated) return (get().guestAddresses || []).map(normalizeAddress);
    try {
      const addresses = await addressService.listAddresses();
      const normalized = (addresses || []).map(normalizeAddress);
      set((state) => ({
        user: state.user ? { ...state.user, addresses: normalized } : null,
      }));
      return normalized;
    } catch (err) {
      console.warn('Failed to fetch addresses:', err.message);
      return (get().user?.addresses || []).map(normalizeAddress);
    }
  },

  getAddresses: () => {
    const user = get().user;
    const list = user?.addresses || get().guestAddresses || [];
    return list.map(normalizeAddress);
  },

  addAddress: async (newAddr) => {
    if (!get().isAuthenticated) {
      const addrWithId = {
        ...newAddr,
        id: `addr_${Date.now()}`,
        isDefault: get().guestAddresses.length === 0,
      };
      set({ guestAddresses: [addrWithId, ...get().guestAddresses] });
      return addrWithId;
    }

    const payload = {
      fullName: newAddr.fullName || newAddr.name,
      phone: newAddr.phone,
      line1: newAddr.line1 || newAddr.addressLine1,
      line2: newAddr.line2 || newAddr.addressLine2,
      landmark: newAddr.landmark,
      city: newAddr.city,
      state: newAddr.state,
      pincode: newAddr.pincode,
      type: newAddr.type || 'HOME',
      isDefault: Boolean(newAddr.isDefault),
    };

    const created = await addressService.createAddress(payload);
    await get().fetchAddresses();
    return created;
  },

  updateAddress: async (id, updates) => {
    if (!get().isAuthenticated) {
      const updateList = (list) => list.map((a) => (a.id === id ? { ...a, ...updates } : a));
      set({ guestAddresses: updateList(get().guestAddresses) });
      return;
    }
    await addressService.updateAddress(id, updates);
    await get().fetchAddresses();
  },

  removeAddress: async (id) => {
    if (!get().isAuthenticated) {
      const filterList = (list) => list.filter((a) => a.id !== id);
      set({ guestAddresses: filterList(get().guestAddresses) });
      return;
    }
    await addressService.deleteAddress(id);
    await get().fetchAddresses();
  },

  setDefaultAddress: async (id) => {
    if (!get().isAuthenticated) {
      const mapList = (list) => list.map((a) => ({ ...a, isDefault: a.id === id }));
      set({ guestAddresses: mapList(get().guestAddresses) });
      return;
    }
    await addressService.setDefaultAddress(id);
    await get().fetchAddresses();
  },

  fetchProfile: async () => {
    if (!get().isAuthenticated) return null;
    try {
      const profile = await profileService.getProfile();
      set((state) => ({
        user: state.user ? { ...state.user, ...profile } : null,
      }));
      return profile;
    } catch (err) {
      console.warn('Failed to fetch profile:', err.message);
      return get().user;
    }
  },

  updateProfile: async (data) => {
    const updated = await profileService.updateProfile(data);
    set((state) => ({
      user: state.user ? { ...state.user, ...updated } : null,
    }));
    return updated;
  },

  deleteAccount: async (confirmation) => {
    await profileService.deleteAccount(confirmation);
    await clearTokens();
    await clearPerUserClientState();
    set({
      user: null,
      isAuthenticated: false,
      isGuest: false,
      role: 'customer',
      pendingPhone: '',
      pendingEmail: '',
      guestAddresses: [],
    });
  },
}));
