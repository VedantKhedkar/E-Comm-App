import { apiClient } from '../client.js';

const AUTH = { requiresAuth: true };

export const wishlistService = {
  async getWishlist() {
    const res = await apiClient('/wishlist', AUTH);
    return res.data || res;
  },

  async addToWishlist(productId) {
    const res = await apiClient('/wishlist', { ...AUTH, method: 'POST', body: { productId } });
    return res.data || res;
  },

  async removeFromWishlist(productId) {
    const res = await apiClient(`/wishlist/${productId}`, { ...AUTH, method: 'DELETE' });
    return res.data || res;
  },

  async moveToCart(productId, variantId) {
    const res = await apiClient(`/wishlist/${productId}/move-to-cart`, { ...AUTH, method: 'POST', body: { variantId } });
    return res.data || res;
  },

  async mergeWishlist(productIds = []) {
    const res = await apiClient('/wishlist/merge', { ...AUTH, method: 'POST', body: { productIds } });
    return res.data || res;
  },
};
