import { client } from '../client.js';
import {
  mapBannerFromApi,
  mapBannerToApi,
} from '../mappers.js';

export const bannerService = {
  /**
   * List all banners
   */
  async getBanners() {
    const res = await client.get('/admin/banners');
    const items = res?.data || res || [];
    return items.map(mapBannerFromApi);
  },

  /**
   * Create banner
   */
  async createBanner(data) {
    const payload = mapBannerToApi(data);
    const res = await client.post('/admin/banners', payload);
    const item = res?.data || res;
    return mapBannerFromApi(item);
  },

  /**
   * Update banner
   */
  async updateBanner(id, data) {
    const payload = mapBannerToApi(data);
    const res = await client.put(`/admin/banners/${id}`, payload);
    const item = res?.data || res;
    return mapBannerFromApi(item);
  },

  /**
   * Toggle banner status (ACTIVE / INACTIVE)
   */
  async toggleBannerStatus(id, isActiveOrStatus) {
    let status;
    if (typeof isActiveOrStatus === 'boolean') {
      status = isActiveOrStatus ? 'ACTIVE' : 'PAUSED';
    } else {
      const s = String(isActiveOrStatus).toUpperCase();
      status = s === 'ACTIVE' ? 'ACTIVE' : 'PAUSED';
    }
    const res = await client.patch(`/admin/banners/${id}/status`, { status });
    const item = res?.data || res;
    return mapBannerFromApi(item);
  },

  /**
   * Reorder banners
   * @param {string[]} orderedIds - Array of banner IDs in priority order
   */
  async reorderBanners(orderedIds) {
    const res = await client.post('/admin/banners/reorder', { orderedIds });
    return res?.data || res;
  },

  /**
   * Delete banner
   */
  async deleteBanner(id) {
    const res = await client.delete(`/admin/banners/${id}`);
    return res?.data || res;
  },
};

export default bannerService;
