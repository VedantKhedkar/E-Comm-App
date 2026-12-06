import { apiClient } from '../lib/api/client';
import { mapApiProductToMobile } from '../lib/api/mappers';

export const productService = {
  /**
   * Fetch all products with multi-dimensional filtering, search, and sorting.
   */
  async getProducts({
    categorySlug,
    subCategorySlug,
    sortBy = 'relevance',
    search,
    minPrice,
    maxPrice,
    minRating,
    inStockOnly,
    brands = [],
    page = 1,
    limit = 50,
  } = {}) {
    const query = new URLSearchParams();
    if (categorySlug) query.set('category', categorySlug);
    if (subCategorySlug) query.set('subcategory', subCategorySlug);
    if (search) query.set('search', search);
    if (minPrice !== undefined && minPrice !== null) query.set('minPrice', String(minPrice * 100));
    if (maxPrice !== undefined && maxPrice !== null) query.set('maxPrice', String(maxPrice * 100));
    if (minRating) query.set('rating', String(minRating));
    if (inStockOnly) query.set('inStock', 'true');
    if (page) query.set('page', String(page));
    if (limit) query.set('limit', String(limit));

    if (sortBy === 'price_asc') query.set('sort', 'price_asc');
    else if (sortBy === 'price_desc') query.set('sort', 'price_desc');
    else if (sortBy === 'newest') query.set('sort', 'newest');
    else if (sortBy === 'rating') query.set('sort', 'rating');

    const res = await apiClient(`/products?${query.toString()}`);
    const items = res.data?.items || res.data?.products || res.items || res.products || [];
    const mapped = items.map(mapApiProductToMobile).filter(Boolean);

    if (brands && brands.length > 0) {
      return mapped.filter((p) => brands.includes(p.brand));
    }
    return mapped;
  },

  /**
   * Fetch single product by its unique ID or slug.
   */
  async getProductById(id) {
    const res = await apiClient(`/products/${id}`);
    const item = res.data?.product || res.data || res.product;
    if (!item) {
      throw new Error(`Product not found with id: ${id}`);
    }
    return mapApiProductToMobile(item);
  },

  /**
   * Fetch promotional flash deals.
   */
  async getFlashDeals() {
    try {
      const res = await apiClient('/home');
      const sections = res.data?.sections || res.sections || [];
      const flashSec = sections.find((s) => s.type === 'FLASH_SALE');
      if (flashSec && Array.isArray(flashSec.products)) {
        return flashSec.products.map(mapApiProductToMobile).filter(Boolean);
      }
    } catch {
      return [];
    }
    return [];
  },

  /**
   * Fetch Deals of the Day (high discount products).
   */
  async getDealsOfTheDay() {
    try {
      const res = await apiClient('/products?limit=8&sort=discount');
      const items = res.data?.items || res.data?.products || res.items || [];
      return items.map(mapApiProductToMobile).filter(Boolean);
    } catch {
      return [];
    }
  },

  /**
   * Fetch New Arrivals (sorted by createdAt).
   */
  async getNewArrivals() {
    try {
      const res = await apiClient('/products?sort=newest&limit=6');
      const items = res.data?.items || res.data?.products || res.items || [];
      return items.map(mapApiProductToMobile).filter(Boolean);
    } catch {
      return [];
    }
  },

  /**
   * Fetch Best Sellers (highest review count / ratings).
   */
  async getBestSellers() {
    try {
      const res = await apiClient('/products?sort=popularity&limit=6');
      const items = res.data?.items || res.data?.products || res.items || [];
      return items.map(mapApiProductToMobile).filter(Boolean);
    } catch {
      return [];
    }
  },

  /**
   * Get distinct brands list for filter options.
   */
  async getAvailableBrands(categorySlug) {
    try {
      const res = await apiClient(`/products?${categorySlug ? `category=${categorySlug}` : ''}&limit=100`);
      const items = res.data?.items || res.data?.products || res.items || [];
      return Array.from(new Set(items.map((p) => p.brand).filter(Boolean))).sort();
    } catch {
      return [];
    }
  },

  /**
   * Autocomplete search suggestions.
   */
  async getSearchSuggestions(query) {
    if (!query || !query.trim()) return [];
    try {
      const res = await apiClient(`/search/suggestions?q=${encodeURIComponent(query.trim())}`);
      const suggestions = res.data?.suggestions || res.suggestions;
      return Array.isArray(suggestions) ? suggestions : [];
    } catch {
      return [];
    }
  },
};
