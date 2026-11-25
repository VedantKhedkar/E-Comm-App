import { client } from '../client.js';
import {
  mapProductFromApi,
  mapProductToApi,
} from '../mappers.js';

export const productService = {
  /**
   * List products with pagination, search, category filter, and sorting
   */
  async getProducts(params = {}) {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));
    if (params.search) query.set('search', params.search);
    if (params.categoryId && params.categoryId !== 'all') query.set('categoryId', params.categoryId);
    if (params.status && params.status !== 'all') query.set('status', params.status.toUpperCase());
    if (params.sortBy) query.set('sortBy', params.sortBy);
    if (params.sortOrder) query.set('sortOrder', params.sortOrder);
    const qs = query.toString() ? `?${query.toString()}` : '';

    const res = await client.get(`/admin/products${qs}`);
    const data = res?.data || res || {};
    const items = Array.isArray(data.items)
      ? data.items
      : Array.isArray(data.products)
      ? data.products
      : (Array.isArray(data) ? data : []);

    const total = data.pagination?.totalItems ?? data.pagination?.total ?? items.length;
    const pages = data.pagination?.totalPages ?? data.pagination?.pages ?? Math.max(1, Math.ceil(total / (Number(params.limit) || 20)));

    return {
      products: items.map(mapProductFromApi),
      pagination: {
        page: data.pagination?.page || Number(params.page) || 1,
        limit: data.pagination?.limit || Number(params.limit) || 20,
        total,
        pages,
      },
    };
  },

  /**
   * Get single product by ID
   */
  async getProduct(id) {
    const res = await client.get(`/admin/products/${id}`);
    const item = res?.data || res;
    return mapProductFromApi(item);
  },

  /**
   * Create a new product
   */
  async createProduct(data) {
    const payload = mapProductToApi(data);
    const res = await client.post('/admin/products', payload);
    const item = res?.data || res;
    return mapProductFromApi(item);
  },

  /**
   * Update product
   */
  async updateProduct(id, data) {
    const payload = mapProductToApi(data);
    const res = await client.put(`/admin/products/${id}`, payload);
    const item = res?.data || res;
    return mapProductFromApi(item);
  },

  /**
   * Duplicate product
   */
  async duplicateProduct(id) {
    const res = await client.post(`/admin/products/${id}/duplicate`);
    const item = res?.data || res;
    return mapProductFromApi(item);
  },

  /**
   * Bulk update status for multiple products
   */
  async bulkUpdateStatus(productIds, status) {
    const apiStatus = typeof status === 'string' ? status.toUpperCase() : 'ACTIVE';
    const res = await client.post('/admin/products/bulk-status', {
      productIds,
      status: apiStatus,
    });
    return res?.data || res;
  },

  /**
   * Bulk delete products
   */
  async bulkDelete(productIds) {
    const res = await client.post('/admin/products/bulk-delete', {
      productIds,
    });
    return res?.data || res;
  },

  /**
   * Delete single product
   */
  async deleteProduct(id) {
    const res = await client.delete(`/admin/products/${id}`);
    return res?.data || res;
  },

  /**
   * Build CSV export URL with active filters
   */
  getExportCsvUrl(params = {}) {
    const query = new URLSearchParams();
    if (params.search) query.set('search', params.search);
    if (params.categoryId && params.categoryId !== 'all') query.set('categoryId', params.categoryId);
    if (params.status && params.status !== 'all') query.set('status', params.status.toUpperCase());
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
    return `${baseUrl}/admin/products/export${query.toString() ? `?${query.toString()}` : ''}`;
  },

  /**
   * Download CSV export
   */
  async exportCsv(params = {}) {
    const query = new URLSearchParams();
    if (params.search) query.set('search', params.search);
    if (params.categoryId && params.categoryId !== 'all') query.set('categoryId', params.categoryId);
    if (params.status && params.status !== 'all') query.set('status', params.status.toUpperCase());
    const qs = query.toString() ? `?${query.toString()}` : '';
    return client.get(`/admin/products/export${qs}`);
  },
};

export default productService;
