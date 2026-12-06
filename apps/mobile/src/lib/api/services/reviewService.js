import { apiClient } from '../client.js';

const AUTH = { requiresAuth: true };

export const reviewService = {
  getProductReviews: async (productId, params = {}) => {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));
    const qs = query.toString() ? `?${query.toString()}` : '';
    const res = await apiClient(`/products/${productId}/reviews${qs}`);
    return res.data;
  },

  checkEligibility: async (productId) => {
    const res = await apiClient(`/reviews/eligibility?productId=${encodeURIComponent(productId)}`, AUTH);
    return res.data;
  },

  createReview: async (payload) => {
    const res = await apiClient('/reviews', { ...AUTH, method: 'POST', body: payload });
    return res.data;
  },
};
