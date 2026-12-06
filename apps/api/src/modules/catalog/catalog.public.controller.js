import crypto from 'crypto';
import { CatalogPublicService, setRequestBaseUrl } from './catalog.public.service.js';
import { successResponse } from '../../lib/response.js';

function applyRequestBaseUrl(req) {
  if (!process.env.PUBLIC_BASE_URL && req?.get?.('host')) {
    setRequestBaseUrl(`${req.protocol}://${req.get('host')}`);
  }
}

function sendCachedResponse(req, res, data, statusCode = 200) {
  // Exclude volatile timestamps like serverTime from ETag hash calculation
  // so content-based caching and 304 Not Modified function properly
  const jsonStr = JSON.stringify(data, (key, value) => {
    if (key === 'serverTime') return undefined;
    return value;
  });
  const etag = crypto.createHash('md5').update(jsonStr).digest('hex');

  res.setHeader('ETag', `"${etag}"`);
  res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=120');

  const clientEtag = req.headers['if-none-match'];
  if (clientEtag && (clientEtag === `"${etag}"` || clientEtag === etag)) {
    return res.status(304).end();
  }

  return successResponse(res, data, 'Success', statusCode);
}

export class CatalogPublicController {
  static async getHome(req, res, next) {
    try {
      applyRequestBaseUrl(req);
      const data = await CatalogPublicService.getHome();
      return sendCachedResponse(req, res, data);
    } catch (err) {
      next(err);
    }
  }

  static async getCategories(req, res, next) {
    try {
      applyRequestBaseUrl(req);
      const data = await CatalogPublicService.getCategoriesTree();
      return sendCachedResponse(req, res, data);
    } catch (err) {
      next(err);
    }
  }

  static async getCategoryBySlug(req, res, next) {
    try {
      applyRequestBaseUrl(req);
      const { slug } = req.params;
      const data = await CatalogPublicService.getCategoryBySlug(slug);
      return sendCachedResponse(req, res, data);
    } catch (err) {
      next(err);
    }
  }

  static async getProducts(req, res, next) {
    try {
      applyRequestBaseUrl(req);
      const data = await CatalogPublicService.getProducts(req.query);
      return sendCachedResponse(req, res, data);
    } catch (err) {
      next(err);
    }
  }

  static async getProductByIdOrSlug(req, res, next) {
    try {
      applyRequestBaseUrl(req);
      const { idOrSlug } = req.params;
      const data = await CatalogPublicService.getProductByIdOrSlug(idOrSlug);
      return sendCachedResponse(req, res, data);
    } catch (err) {
      next(err);
    }
  }

  static async getSimilarProducts(req, res, next) {
    try {
      applyRequestBaseUrl(req);
      const { id } = req.params;
      const data = await CatalogPublicService.getSimilarProducts(id);
      return sendCachedResponse(req, res, data);
    } catch (err) {
      next(err);
    }
  }

  static async getSearchSuggestions(req, res, next) {
    try {
      const { q } = req.query;
      const data = await CatalogPublicService.getSearchSuggestions(q);
      return sendCachedResponse(req, res, data);
    } catch (err) {
      next(err);
    }
  }

  static async getBrands(req, res, next) {
    try {
      const data = await CatalogPublicService.getBrands();
      return sendCachedResponse(req, res, data);
    } catch (err) {
      next(err);
    }
  }
}
