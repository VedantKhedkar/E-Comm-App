import { apiClient } from '../client.js';
import { mapApiProductToMobile } from '../mappers.js';

export const productService = {
  async getProducts(params = {}) {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));
    if (params.category) query.set('category', params.category);
    if (params.categoryId) query.set('categoryId', params.categoryId);
    if (params.subcategory) query.set('subcategory', params.subcategory);
    if (params.brand) query.set('brand', params.brand);
    if (params.minPrice !== undefined && params.minPrice !== null) query.set('minPrice', String(params.minPrice));
    if (params.maxPrice !== undefined && params.maxPrice !== null) query.set('maxPrice', String(params.maxPrice));
    if (params.rating) query.set('rating', String(params.rating));
    if (params.inStock !== undefined && params.inStock !== null) query.set('inStock', String(params.inStock));
    if (params.sort) query.set('sort', params.sort);
    if (params.search) query.set('search', params.search);

    const queryString = query.toString();
    const res = await apiClient(`/products${queryString ? `?${queryString}` : ''}`);
    const items = res.data?.items || res.data?.products || res.items || res.products || [];
    const pagination = res.data?.pagination || res.pagination || {
      page: Number(params.page) || 1,
      limit: Number(params.limit) || 20,
      total: items.length,
      pages: 1,
    };
    const facets = res.data?.facets || res.facets || null;

    return {
      products: items.map(mapApiProductToMobile).filter(Boolean),
      pagination,
      facets,
    };
  },

  async getProduct(idOrSlug) {
    const res = await apiClient(`/products/${idOrSlug}`);
    const data = res.data?.product || res.data || res.product || res;
    return mapApiProductToMobile(data);
  },

  async getSimilarProducts(id) {
    try {
      const res = await apiClient(`/products/${id}/similar`);
      const items = res.data?.items || res.data?.products || res.items || [];
      return items.map(mapApiProductToMobile).filter(Boolean);
    } catch (e) {
      return [];
    }
  },
};
