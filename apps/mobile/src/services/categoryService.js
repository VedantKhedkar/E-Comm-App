import { apiClient } from '../lib/api/client';
import { mapApiCategoryToMobile } from '../lib/api/mappers';

export const categoryService = {
  async getCategories() {
    const res = await apiClient('/categories');
    const items = res.data?.categories || res.data?.items || res.data || res.categories || res;
    if (Array.isArray(items)) {
      return items.map(mapApiCategoryToMobile).filter(Boolean);
    }
    return [];
  },

  async getCategoryBySlug(slug) {
    const res = await apiClient(`/categories/${slug}`);
    const data = res.data?.category || res.data || res.category || res;
    if (!data) {
      throw new Error(`Category not found with slug: ${slug}`);
    }
    return mapApiCategoryToMobile(data);
  },
};
