import { apiClient } from '../client.js';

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
