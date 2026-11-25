import { create } from 'zustand';
import { authService } from '../lib/api/services/authService.js';
import { addressService } from '../lib/api/services/addressService.js';
import { profileService } from '../lib/api/services/profileService.js';
import { getRefreshToken, refreshSession, clearTokens } from '../lib/api/client.js';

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

  setPendingPhone: (phone) => set({ pendingPhone: phone }),
  setPendingEmail: (email) => set({ pendingEmail: email }),
  setHasSeenOnboarding: (hasSeen) => set({ hasSeenOnboarding: hasSeen }),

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
   * Real Mobile OTP Verification
   */
  loginWithOtp: async (phone, otp) => {
    if (!otp || otp.trim().length !== 6) {
      throw new Error('Please enter a valid 6-digit OTP');
    }

    const resolvedPhone = phone || get().pendingPhone;
    const { user } = await authService.verifyPhoneOtp({
      phone: resolvedPhone,
      phoneNumber: resolvedPhone,
      otp: otp.trim(),
      code: otp.trim(),
      purpose: 'LOGIN',
      clientType: 'mobile',
    });

    const role = user?.role === 'DELIVERY_PARTNER' ? 'delivery' : 'customer';
    set({
      user,
      role,
      isAuthenticated: true,
      isGuest: false,
      pendingPhone: '',
    });

    if (role === 'customer') {
      try {
        const { useCartStore } = await import('./cartStore.js');
        const { useWishlistStore } = await import('./wishlistStore.js');
        useCartStore.getState().mergeOnLogin().catch(() => {});
        useWishlistStore.getState().mergeOnLogin().catch(() => {});
      } catch (e) {}
    }

    return user;
  },

  /**
   * Real Delivery Partner Login (PIN or OTP)
   */
  loginAsPartner: async ({ mobile, pin, otp, hub }) => {
    const { user } = await authService.partnerLogin({
      phone: mobile,
      pin,
      otp,
      clientType: 'mobile',
    });

    set({
      user: {
        ...user,
        hub: hub || 'Mumbai Central Hub - BKC (MH-01)',
      },
      role: 'delivery',
      isAuthenticated: true,
      isGuest: false,
    });

    return user;
  },

  /**
   * Real Customer Registration
   */
  register: async ({ name, fullName, phone, email, password }) => {
    const resolvedName = name || fullName;
    const { user, accessToken } = await authService.register({
      name: resolvedName,
      fullName: resolvedName,
      phone,
      email,
      password,
      clientType: 'mobile',
    });

    const isAlreadyAuthed = Boolean(accessToken);
    set({
      user: user || null,
      role: 'customer',
      isAuthenticated: isAlreadyAuthed,
      isGuest: !isAlreadyAuthed,
      pendingPhone: phone || '',
      pendingEmail: email || '',
    });

    if (isAlreadyAuthed) {
      try {
        const { useCartStore } = await import('./cartStore.js');
        const { useWishlistStore } = await import('./wishlistStore.js');
        useCartStore.getState().mergeOnLogin().catch(() => {});
        useWishlistStore.getState().mergeOnLogin().catch(() => {});
      } catch (e) {}
    }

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
      try {
        const { useCartStore } = await import('./cartStore.js');
        const { useWishlistStore } = await import('./wishlistStore.js');
        useCartStore.getState().clearCart();
        useWishlistStore.getState().clearWishlist();
      } catch (e) {}
      set({
        user: null,
        role: 'customer',
        isAuthenticated: false,
        isGuest: false,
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
    set({ user: null, isAuthenticated: false, role: 'customer' });
  },
}));
