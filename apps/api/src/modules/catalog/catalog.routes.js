import { Router } from 'express';
import { CatalogPublicController } from './catalog.public.controller.js';

export const catalogPublicRouter = Router();

// Public Discovery & CMS Endpoints (ETag & Cache-Control enabled)
catalogPublicRouter.get('/home', CatalogPublicController.getHome);
catalogPublicRouter.get('/categories', CatalogPublicController.getCategories);
catalogPublicRouter.get('/categories/:slug', CatalogPublicController.getCategoryBySlug);
catalogPublicRouter.get('/products', CatalogPublicController.getProducts);
catalogPublicRouter.get('/products/:idOrSlug', CatalogPublicController.getProductByIdOrSlug);
catalogPublicRouter.get('/products/:id/similar', CatalogPublicController.getSimilarProducts);
catalogPublicRouter.get('/search/suggestions', CatalogPublicController.getSearchSuggestions);
catalogPublicRouter.get('/brands', CatalogPublicController.getBrands);

export default catalogPublicRouter;
