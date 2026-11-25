import { apiClient } from '../client.js';

export const serviceabilityService = {
  checkPincode: async (pincode) => {
    if (!pincode || String(pincode).trim().length !== 6) {
      return { serviceable: false, message: 'Please enter a valid 6-digit pincode' };
    }
    const res = await apiClient.get(`/serviceability?pincode=${encodeURIComponent(pincode)}`);
    return res.data;
  },
};
