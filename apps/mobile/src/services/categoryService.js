import { apiClient } from '../lib/api/client';
import { mapApiCategoryToMobile } from '../lib/api/mappers';
import { MOCK_CATEGORIES } from '../data/categories';

export const categoryService = {
  async getCategories() {
    try {
      const res = await apiClient('/categories');
      const items = res.data?.categories || res.data?.items || res.data || res.categories || res;
      if (Array.isArray(items) && items.length > 0) {
        return items.map(mapApiCategoryToMobile).filter(Boolean);
      }
    } catch (err) {
      console.warn('Live getCategories failed, falling back to mock:', err.message);
    }
    return [...MOCK_CATEGORIES];
  },

  async getCategoryBySlug(slug) {
    try {
      const res = await apiClient(`/categories/${slug}`);
      const data = res.data?.category || res.data || res.category || res;
      if (data) {
        return mapApiCategoryToMobile(data);
      }
    } catch (err) {}
    const cat = MOCK_CATEGORIES.find((c) => c.slug === slug);
    if (!cat) {
      throw new Error(`Category not found with slug: ${slug}`);
    }
    return cat;
  },
};
