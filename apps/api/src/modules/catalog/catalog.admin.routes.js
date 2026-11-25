import { Router } from 'express';
import multer from 'multer';
import { CatalogAdminController } from './catalog.admin.controller.js';
import { authenticate, requirePermission } from '../auth/auth.middleware.js';
import { uploadRateLimiter } from '../../middleware/rateLimiter.js';

export const catalogAdminRouter = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB limit
});

// All admin endpoints require authentication
catalogAdminRouter.use(authenticate);

/* =====================================================================
 * CATEGORIES
 * ===================================================================== */
catalogAdminRouter.get('/categories', requirePermission('products:view'), CatalogAdminController.listCategories);
catalogAdminRouter.post('/categories', requirePermission('products:create'), CatalogAdminController.createCategory);
catalogAdminRouter.get('/categories/:id', requirePermission('products:view'), CatalogAdminController.getCategoryById);
catalogAdminRouter.put('/categories/:id', requirePermission('products:edit'), CatalogAdminController.updateCategory);
catalogAdminRouter.delete('/categories/:id', requirePermission('products:delete'), CatalogAdminController.deleteCategory);
catalogAdminRouter.post('/categories/reorder', requirePermission('products:edit'), CatalogAdminController.reorderCategories);

/* =====================================================================
 * PRODUCTS
 * ===================================================================== */
catalogAdminRouter.get('/products', requirePermission('products:view'), CatalogAdminController.listProducts);
catalogAdminRouter.post('/products', requirePermission('products:create'), CatalogAdminController.createProduct);
catalogAdminRouter.get('/products/export', requirePermission('products:export'), CatalogAdminController.exportProductsCsv);
catalogAdminRouter.get('/products/:id', requirePermission('products:view'), CatalogAdminController.getProductById);
catalogAdminRouter.put('/products/:id', requirePermission('products:edit'), CatalogAdminController.updateProduct);
catalogAdminRouter.delete('/products/:id', requirePermission('products:delete'), CatalogAdminController.deleteProduct);
catalogAdminRouter.post('/products/:id/duplicate', requirePermission('products:create'), CatalogAdminController.duplicateProduct);
catalogAdminRouter.post('/products/bulk-status', requirePermission('products:edit'), CatalogAdminController.bulkStatusUpdate);
catalogAdminRouter.post('/products/bulk-delete', requirePermission('products:delete'), CatalogAdminController.bulkDelete);

/* =====================================================================
 * IMAGE UPLOAD (Swappable Storage)
 * ===================================================================== */
catalogAdminRouter.post(
  '/uploads',
  uploadRateLimiter,
  requirePermission('products:create'),
  upload.single('file'),
  CatalogAdminController.uploadImage
);

/* =====================================================================
 * BANNERS
 * ===================================================================== */
catalogAdminRouter.get('/banners', requirePermission('contentPages:view'), CatalogAdminController.listBanners);
catalogAdminRouter.post('/banners', requirePermission('contentPages:create'), CatalogAdminController.createBanner);
catalogAdminRouter.put('/banners/:id', requirePermission('contentPages:edit'), CatalogAdminController.updateBanner);
catalogAdminRouter.delete('/banners/:id', requirePermission('contentPages:delete'), CatalogAdminController.deleteBanner);
catalogAdminRouter.post('/banners/reorder', requirePermission('contentPages:edit'), CatalogAdminController.reorderBanners);
catalogAdminRouter.patch('/banners/:id/status', requirePermission('contentPages:edit'), CatalogAdminController.toggleBannerStatus);

/* =====================================================================
 * HOMEPAGE SECTIONS
 * ===================================================================== */
catalogAdminRouter.get('/homepage-sections', requirePermission('contentPages:view'), CatalogAdminController.listHomepageSections);
catalogAdminRouter.post('/homepage-sections', requirePermission('contentPages:create'), CatalogAdminController.createHomepageSection);
catalogAdminRouter.put('/homepage-sections/:id', requirePermission('contentPages:edit'), CatalogAdminController.updateHomepageSection);
catalogAdminRouter.delete('/homepage-sections/:id', requirePermission('contentPages:delete'), CatalogAdminController.deleteHomepageSection);
catalogAdminRouter.post('/homepage-sections/reorder', requirePermission('contentPages:edit'), CatalogAdminController.reorderHomepageSections);
catalogAdminRouter.patch('/homepage-sections/:id/visibility', requirePermission('contentPages:edit'), CatalogAdminController.toggleSectionVisibility);

/* =====================================================================
 * CAMPAIGNS & FLASH SALES
 * ===================================================================== */
catalogAdminRouter.get('/campaigns', requirePermission('coupons:view'), CatalogAdminController.listCampaigns);
catalogAdminRouter.post('/campaigns', requirePermission('coupons:create'), CatalogAdminController.createCampaign);
catalogAdminRouter.get('/campaigns/:id', requirePermission('coupons:view'), CatalogAdminController.getCampaignById);
catalogAdminRouter.put('/campaigns/:id', requirePermission('coupons:edit'), CatalogAdminController.updateCampaign);
catalogAdminRouter.patch('/campaigns/:id/status', requirePermission('coupons:edit'), CatalogAdminController.toggleCampaignStatus);

export default catalogAdminRouter;
