// Rewrites all authenticated mobile services to use requiresAuth: true
import { readFileSync, writeFileSync } from 'fs';

// cartService.js - rewrite cleanly
const cartService = `import { apiClient } from '../client.js';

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
    const res = await apiClient(\`/cart/items/\${itemId}\`, { ...AUTH, method: 'PATCH', body: { quantity } });
    return res.data || res;
  },

  async removeItem(itemId) {
    const res = await apiClient(\`/cart/items/\${itemId}\`, { ...AUTH, method: 'DELETE' });
    return res.data || res;
  },

  async saveForLater(itemId) {
    const res = await apiClient(\`/cart/items/\${itemId}/save-for-later\`, { ...AUTH, method: 'POST' });
    return res.data || res;
  },

  async moveToCart(itemId) {
    const res = await apiClient(\`/cart/items/\${itemId}/move-to-cart\`, { ...AUTH, method: 'POST' });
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
`;

const wishlistService = `import { apiClient } from '../client.js';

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
    const res = await apiClient(\`/wishlist/\${productId}\`, { ...AUTH, method: 'DELETE' });
    return res.data || res;
  },

  async moveToCart(productId, variantId) {
    const res = await apiClient(\`/wishlist/\${productId}/move-to-cart\`, { ...AUTH, method: 'POST', body: { variantId } });
    return res.data || res;
  },

  async mergeWishlist(productIds = []) {
    const res = await apiClient('/wishlist/merge', { ...AUTH, method: 'POST', body: { productIds } });
    return res.data || res;
  },
};
`;

const addressService = `import { apiClient } from '../client.js';

const AUTH = { requiresAuth: true };

export const addressService = {
  listAddresses: async () => {
    const res = await apiClient('/addresses', AUTH);
    return res.data || [];
  },

  createAddress: async (data) => {
    const res = await apiClient('/addresses', { ...AUTH, method: 'POST', body: data });
    return res.data;
  },

  updateAddress: async (id, data) => {
    const res = await apiClient(\`/addresses/\${id}\`, { ...AUTH, method: 'PUT', body: data });
    return res.data;
  },

  deleteAddress: async (id) => {
    const res = await apiClient(\`/addresses/\${id}\`, { ...AUTH, method: 'DELETE' });
    return res.data;
  },

  setDefaultAddress: async (id) => {
    const res = await apiClient(\`/addresses/\${id}/default\`, { ...AUTH, method: 'PATCH' });
    return res.data;
  },
};
`;

const orderService = `import { apiClient } from '../client.js';

const AUTH = { requiresAuth: true };

export const orderService = {
  getQuote: async ({ addressId, isExpress = false }) => {
    const res = await apiClient('/checkout/quote', { ...AUTH, method: 'POST', body: { addressId, isExpress } });
    return res.data;
  },

  createOrder: async ({ addressId, paymentMethod = 'COD', customerNotes }, idempotencyKey) => {
    const headers = {};
    if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey;
    const res = await apiClient('/orders', { ...AUTH, method: 'POST', body: { addressId, paymentMethod, customerNotes }, headers });
    return res.data;
  },

  listOrders: async (params = {}) => {
    const res = await apiClient('/orders', { ...AUTH, params });
    return res.data || [];
  },

  getOrderById: async (id) => {
    const res = await apiClient(\`/orders/\${id}\`, AUTH);
    return res.data;
  },

  cancelOrder: async (id, reason) => {
    const res = await apiClient(\`/orders/\${id}/cancel\`, { ...AUTH, method: 'POST', body: { reason } });
    return res.data;
  },

  getInvoice: async (id) => {
    const res = await apiClient(\`/orders/\${id}/invoice\`, AUTH);
    return res.data;
  },
};
`;

const profileService = `import { apiClient } from '../client.js';

const AUTH = { requiresAuth: true };

export const profileService = {
  getProfile: async () => {
    const res = await apiClient('/me/profile', AUTH);
    return res.data;
  },

  updateProfile: async (data) => {
    const res = await apiClient('/me/profile', { ...AUTH, method: 'PATCH', body: data });
    return res.data;
  },

  sendPhoneChangeOtp: async (newPhone) => {
    const res = await apiClient('/me/profile/phone-otp', { ...AUTH, method: 'POST', body: { newPhone } });
    return res.data;
  },

  deleteAccount: async (confirmation) => {
    const res = await apiClient('/me/delete-account', { ...AUTH, method: 'POST', body: confirmation });
    return res.data;
  },
};
`;

const base = 'apps/mobile/src/lib/api/services';
writeFileSync(`${base}/cartService.js`, cartService);
writeFileSync(`${base}/wishlistService.js`, wishlistService);
writeFileSync(`${base}/addressService.js`, addressService);
writeFileSync(`${base}/orderService.js`, orderService);
writeFileSync(`${base}/profileService.js`, profileService);
console.log('All 5 mobile services updated with requiresAuth: true');
