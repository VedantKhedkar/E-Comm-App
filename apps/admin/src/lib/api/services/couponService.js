import { client } from '../client.js';
import {
  mapCouponFromApi,
  mapCouponToApi,
} from '../mappers.js';

export const couponService = {
  /**
   * List coupons with optional search, status, type and pagination
   */
  async getCoupons(params = {}) {
    const res = await client.get('/admin/coupons', { params });
    const rawItems = res?.data?.items || res?.items || res?.data || res || [];
    const items = Array.isArray(rawItems) ? rawItems : [];
    const meta = res?.data?.pagination || res?.pagination || res?.meta || { total: items.length, page: 1, limit: 50 };
    return {
      items: items.map(mapCouponFromApi),
      meta,
    };
  },

  /**
   * Get single coupon by ID
   */
  async getCoupon(id) {
    const res = await client.get(`/admin/coupons/${id}`);
    const item = res?.data?.coupon || res?.data || res;
    return mapCouponFromApi(item);
  },

  /**
   * Create a new coupon
   */
  async createCoupon(data) {
    const payload = mapCouponToApi(data);
    const res = await client.post('/admin/coupons', payload);
    const item = res?.data?.coupon || res?.data || res;
    return mapCouponFromApi(item);
  },

  /**
   * Update existing coupon
   */
  async updateCoupon(id, data) {
    const payload = mapCouponToApi(data);
    const res = await client.put(`/admin/coupons/${id}`, payload);
    const item = res?.data?.coupon || res?.data || res;
    return mapCouponFromApi(item);
  },

  /**
   * Toggle coupon active state
   */
  async toggleCouponStatus(id, isActive) {
    const res = await client.patch(`/admin/coupons/${id}/toggle`, { isActive });
    const item = res?.data?.coupon || res?.data || res;
    return mapCouponFromApi(item);
  },

  /**
   * Duplicate a coupon
   */
  async duplicateCoupon(id, newCode) {
    const res = await client.post(`/admin/coupons/${id}/duplicate`, { code: newCode });
    const item = res?.data?.coupon || res?.data || res;
    return mapCouponFromApi(item);
  },

  /**
   * Delete coupon (soft deletes if redemptions exist, hard deletes otherwise)
   */
  async deleteCoupon(id) {
    const res = await client.delete(`/admin/coupons/${id}`);
    return res?.data || res;
  },

  /**
   * Get coupon redemption usage statistics
   */
  async getCouponStats() {
    const res = await client.get('/admin/coupons/stats');
    return res?.data || res;
  },
};
