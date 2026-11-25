import { client } from '../client.js';
import {
  mapCategoryFromApi,
  mapCategoryToApi,
} from '../mappers.js';

export const categoryService = {
  /**
   * List all categories (hierarchy or flat)
   */
  async getCategories(params = {}) {
    const query = new URLSearchParams();
    if (params.search) query.set('search', params.search);
    if (params.includeInactive) query.set('includeInactive', 'true');
    const qs = query.toString() ? `?${query.toString()}` : '';

    const res = await client.get(`/admin/categories${qs}`);
    const items = res?.data || res || [];
    return items.map(mapCategoryFromApi);
  },

  /**
   * Get single category by ID
   */
  async getCategory(id) {
    const res = await client.get(`/admin/categories/${id}`);
    const item = res?.data || res;
    return mapCategoryFromApi(item);
  },

  /**
   * Create a new category
   */
  async createCategory(data) {
    const payload = mapCategoryToApi(data);
    const res = await client.post('/admin/categories', payload);
    const item = res?.data || res;
    return mapCategoryFromApi(item);
  },

  /**
   * Update category
   */
  async updateCategory(id, data) {
    const payload = mapCategoryToApi(data);
    const res = await client.put(`/admin/categories/${id}`, payload);
    const item = res?.data || res;
    return mapCategoryFromApi(item);
  },

  /**
   * Soft delete category
   */
  async deleteCategory(id) {
    const res = await client.delete(`/admin/categories/${id}`);
    return res?.data || res;
  },

  /**
   * Reorder categories
   * @param {Array<{ id: string, displayOrder: number }>} orders
   */
  async reorderCategories(orders) {
    const res = await client.post('/admin/categories/reorder', { orders });
    return res?.data || res;
  },
};

export default categoryService;
