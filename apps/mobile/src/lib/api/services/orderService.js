import { apiClient } from '../client.js';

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
    const res = await apiClient(`/orders/${id}`, AUTH);
    return res.data;
  },

  cancelOrder: async (id, reason) => {
    const res = await apiClient(`/orders/${id}/cancel`, { ...AUTH, method: 'POST', body: { reason } });
    return res.data;
  },

  getInvoice: async (id) => {
    const res = await apiClient(`/orders/${id}/invoice`, AUTH);
    return res.data;
  },
};
