import { apiClient } from '../client.js';

const AUTH = { requiresAuth: true };

export const cartService = {
  async getCart() {
    const res = await apiClient('/cart', AUTH);
    return res.data || res;
  },

  async addItem({ variantId, quantity = 1 }) {
    const res = await apiClient('/cart/items', { ...AUTH, method: 'POST', body: { variantId, quantity } });
    return res.data || res;
  },

  async updateItem(itemId, { quantity }) {
    const res = await apiClient(`/cart/items/${itemId}`, { ...AUTH, method: 'PATCH', body: { quantity } });
    return res.data || res;
  },

  async removeItem(itemId) {
    const res = await apiClient(`/cart/items/${itemId}`, { ...AUTH, method: 'DELETE' });
    return res.data || res;
  },

  async saveForLater(itemId) {
    const res = await apiClient(`/cart/items/${itemId}/save-for-later`, { ...AUTH, method: 'POST' });
    return res.data || res;
  },

  async moveToCart(itemId) {
    const res = await apiClient(`/cart/items/${itemId}/move-to-cart`, { ...AUTH, method: 'POST' });
    return res.data || res;
  },

  async clearCart() {
    const res = await apiClient('/cart', { ...AUTH, method: 'DELETE' });
    return res.data || res;
  },

  async mergeCart(items = []) {
    const res = await apiClient('/cart/merge', { ...AUTH, method: 'POST', body: { items } });
    return res.data || res;
  },

  async applyCoupon(code) {
    const res = await apiClient('/cart/coupon', { ...AUTH, method: 'POST', body: { code } });
    return res.data || res;
  },

  async removeCoupon() {
    const res = await apiClient('/cart/coupon', { ...AUTH, method: 'DELETE' });
    return res.data || res;
  },

  async getAvailableCoupons() {
    const res = await apiClient('/coupons/available', AUTH);
    return res.data || res;
  },
};
