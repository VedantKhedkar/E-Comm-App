import { apiClient } from '../client.js';
import { mapApiProductToMobile } from '../mappers.js';

export const searchService = {
  async getSuggestions(query) {
    if (!query || query.trim().length === 0) return [];
    try {
      const res = await apiClient(`/search/suggestions?q=${encodeURIComponent(query.trim())}`);
      return res.data?.suggestions || res.suggestions || [];
    } catch (e) {
      return [];
    }
  },

  async search(query, params = {}) {
    const searchParams = {
      ...params,
      search: query,
    };
    const res = await apiClient(`/products?${new URLSearchParams(searchParams).toString()}`);
    const items = res.data?.items || res.data?.products || res.items || [];
    return {
      products: items.map(mapApiProductToMobile).filter(Boolean),
      pagination: res.data?.pagination || res.pagination || { page: 1, limit: items.length, total: items.length, pages: 1 },
      facets: res.data?.facets || res.facets || null,
    };
  },
};
