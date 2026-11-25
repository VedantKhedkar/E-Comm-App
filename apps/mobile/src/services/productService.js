import { apiClient } from '../lib/api/client';
import { mapApiProductToMobile, paiseToRupees } from '../lib/api/mappers';
import { MOCK_PRODUCTS } from '../data/products';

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
    try {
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

      // Map UI sort keys to API sort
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
    } catch (err) {
      console.warn('Live getProducts failed, falling back to mock products:', err.message);
      return MOCK_PRODUCTS;
    }
  },

  /**
   * Fetch single product by its unique ID.
   */
  async getProductById(id) {
    try {
      const res = await apiClient(`/products/${id}`);
      const item = res.data?.product || res.data || res.product;
      if (item) {
        return mapApiProductToMobile(item);
      }
    } catch (err) {
      console.warn(`Live getProductById failed for ${id}:`, err.message);
    }
    const fallback = MOCK_PRODUCTS.find((p) => p.id === id);
    if (!fallback) {
      throw new Error(`Product not found with id: ${id}`);
    }
    return fallback;
  },

  /**
   * Fetch promotional flash deals.
   */
  async getFlashDeals() {
    try {
      const res = await apiClient('/home');
      const sections = res.data?.sections || res.sections || [];
      const flashSec = sections.find((s) => s.type === 'FLASH_SALE');
      if (flashSec && Array.isArray(flashSec.products) && flashSec.products.length > 0) {
        return flashSec.products.map(mapApiProductToMobile).filter(Boolean);
      }
    } catch (e) {}
    return MOCK_PRODUCTS.filter((p) => p.isFlashDeal);
  },

  /**
   * Fetch Deals of the Day (high discount products).
   */
  async getDealsOfTheDay() {
    try {
      const res = await apiClient('/products?limit=8&sort=discount');
      const items = res.data?.items || res.data?.products || res.items || [];
      if (items.length > 0) {
        return items.map(mapApiProductToMobile).filter(Boolean);
      }
    } catch (e) {}
    return MOCK_PRODUCTS.filter((p) => p.discountPercentage >= 35);
  },

  /**
   * Fetch New Arrivals (sorted by createdAt).
   */
  async getNewArrivals() {
    try {
      const res = await apiClient('/products?sort=newest&limit=6');
      const items = res.data?.items || res.data?.products || res.items || [];
      if (items.length > 0) {
        return items.map(mapApiProductToMobile).filter(Boolean);
      }
    } catch (e) {}
    return [...MOCK_PRODUCTS].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 6);
  },

  /**
   * Fetch Best Sellers (highest review count / ratings).
   */
  async getBestSellers() {
    try {
      const res = await apiClient('/products?sort=popularity&limit=6');
      const items = res.data?.items || res.data?.products || res.items || [];
      if (items.length > 0) {
        return items.map(mapApiProductToMobile).filter(Boolean);
      }
    } catch (e) {}
    return [...MOCK_PRODUCTS].sort((a, b) => b.reviewsCount - a.reviewsCount).slice(0, 6);
  },

  /**
   * Get distinct brands list for filter options.
   */
  async getAvailableBrands(categorySlug) {
    try {
      const res = await apiClient(`/products?${categorySlug ? `category=${categorySlug}` : ''}&limit=100`);
      const items = res.data?.items || res.data?.products || res.items || [];
      if (items.length > 0) {
        return Array.from(new Set(items.map((p) => p.brand).filter(Boolean))).sort();
      }
    } catch (e) {}
    let pool = MOCK_PRODUCTS;
    if (categorySlug) {
      pool = pool.filter((p) => p.categorySlug === categorySlug);
    }
    return Array.from(new Set(pool.map((p) => p.brand))).sort();
  },

  /**
   * Autocomplete search suggestions.
   */
  async getSearchSuggestions(query) {
    if (!query || !query.trim()) return [];
    try {
      const res = await apiClient(`/search/suggestions?q=${encodeURIComponent(query.trim())}`);
      const suggestions = res.data?.suggestions || res.suggestions;
      if (Array.isArray(suggestions) && suggestions.length > 0) {
        return suggestions;
      }
    } catch (e) {}

    const q = query.toLowerCase().trim();
    const suggestions = [];
    MOCK_PRODUCTS.forEach((p) => {
      if (p.title.toLowerCase().includes(q) && !suggestions.includes(p.title)) {
        suggestions.push(p.title);
      }
      if (p.brand.toLowerCase().includes(q) && !suggestions.includes(p.brand)) {
        suggestions.push(p.brand);
      }
    });
    return suggestions.slice(0, 6);
  },
};
