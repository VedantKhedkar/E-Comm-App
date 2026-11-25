import { apiClient } from '../client.js';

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
    const res = await apiClient(`/addresses/${id}`, { ...AUTH, method: 'PUT', body: data });
    return res.data;
  },

  deleteAddress: async (id) => {
    const res = await apiClient(`/addresses/${id}`, { ...AUTH, method: 'DELETE' });
    return res.data;
  },

  setDefaultAddress: async (id) => {
    const res = await apiClient(`/addresses/${id}/default`, { ...AUTH, method: 'PATCH' });
    return res.data;
  },
};
