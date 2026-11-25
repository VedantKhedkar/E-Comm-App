import { client } from '../client.js';
import {
  mapHomepageSectionFromApi,
  mapHomepageSectionToApi,
} from '../mappers.js';

export const homepageSectionService = {
  /**
   * List all homepage sections
   */
  async getSections() {
    const res = await client.get('/admin/homepage-sections');
    const items = res?.data || res || [];
    return items.map(mapHomepageSectionFromApi);
  },

  /**
   * Create homepage section
   */
  async createSection(data) {
    const payload = mapHomepageSectionToApi(data);
    const res = await client.post('/admin/homepage-sections', payload);
    const item = res?.data || res;
    return mapHomepageSectionFromApi(item);
  },

  /**
   * Update homepage section
   */
  async updateSection(id, data) {
    const payload = mapHomepageSectionToApi(data);
    const res = await client.put(`/admin/homepage-sections/${id}`, payload);
    const item = res?.data || res;
    return mapHomepageSectionFromApi(item);
  },

  /**
   * Toggle homepage section visibility
   */
  async toggleSectionVisibility(id, isVisible) {
    const res = await client.patch(`/admin/homepage-sections/${id}/visibility`, {
      isVisible: Boolean(isVisible),
    });
    const item = res?.data || res;
    return mapHomepageSectionFromApi(item);
  },

  /**
   * Reorder homepage sections
   * @param {string[]} orderedIds - Array of section IDs in display order
   */
  async reorderSections(orderedIds) {
    const res = await client.post('/admin/homepage-sections/reorder', { orderedIds });
    return res?.data || res;
  },

  /**
   * Delete homepage section
   */
  async deleteSection(id) {
    const res = await client.delete(`/admin/homepage-sections/${id}`);
    return res?.data || res;
  },
};

export default homepageSectionService;
