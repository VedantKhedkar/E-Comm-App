import { apiClient } from '../client.js';
import { mapApiCategoryToMobile } from '../mappers.js';

export const categoryService = {
  async getCategories() {
    const res = await apiClient('/categories');
    const items = res.data?.categories || res.data?.items || res.data || res.categories || res;
    if (!Array.isArray(items)) return [];
    return items.map(mapApiCategoryToMobile).filter(Boolean);
  },

  async getCategoryBySlug(slug) {
    const res = await apiClient(`/categories/${slug}`);
    const data = res.data?.category || res.data || res.category || res;
    return mapApiCategoryToMobile(data);
  },
};
