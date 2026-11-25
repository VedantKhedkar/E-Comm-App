import { CatalogAdminService } from './catalog.admin.service.js';
import { getStorageProvider } from '../storage/storage.provider.js';
import { successResponse } from '../../lib/response.js';

export class CatalogAdminController {
  /* Categories */
  static async listCategories(req, res, next) {
    try {
      const data = await CatalogAdminService.listCategories();
      return successResponse(res, data);
    } catch (err) {
      next(err);
    }
  }

  static async createCategory(req, res, next) {
    try {
      const category = await CatalogAdminService.createCategory(
        req.body,
        req.user,
        req.ip,
        req.headers['user-agent']
      );
      return successResponse(res, category, 'Category created successfully', 201);
    } catch (err) {
      next(err);
    }
  }

  static async getCategoryById(req, res, next) {
    try {
      const category = await CatalogAdminService.getCategoryById(req.params.id);
      return successResponse(res, category);
    } catch (err) {
      next(err);
    }
  }

  static async updateCategory(req, res, next) {
    try {
      const updated = await CatalogAdminService.updateCategory(
        req.params.id,
        req.body,
        req.user,
        req.ip,
        req.headers['user-agent']
      );
      return successResponse(res, updated, 'Category updated successfully');
    } catch (err) {
      next(err);
    }
  }

  static async deleteCategory(req, res, next) {
    try {
      const result = await CatalogAdminService.deleteCategory(
        req.params.id,
        req.user,
        req.ip,
        req.headers['user-agent']
      );
      return successResponse(res, result, 'Category deleted successfully');
    } catch (err) {
      next(err);
    }
  }

  static async reorderCategories(req, res, next) {
    try {
      const result = await CatalogAdminService.reorderCategories(
        req.body.orderedIds,
        req.user,
        req.ip,
        req.headers['user-agent']
      );
      return successResponse(res, result, 'Categories reordered successfully');
    } catch (err) {
      next(err);
    }
  }

  /* Products */
  static async listProducts(req, res, next) {
    try {
      const data = await CatalogAdminService.listProducts(req.query);
      return successResponse(res, data);
    } catch (err) {
      next(err);
    }
  }

  static async createProduct(req, res, next) {
    try {
      const product = await CatalogAdminService.createProduct(
        req.body,
        req.user,
        req.ip,
        req.headers['user-agent']
      );
      return successResponse(res, product, 'Product created successfully', 201);
    } catch (err) {
      next(err);
    }
  }

  static async getProductById(req, res, next) {
    try {
      const product = await CatalogAdminService.getProductById(req.params.id);
      return successResponse(res, product);
    } catch (err) {
      next(err);
    }
  }

  static async updateProduct(req, res, next) {
    try {
      const updated = await CatalogAdminService.updateProduct(
        req.params.id,
        req.body,
        req.user,
        req.ip,
        req.headers['user-agent']
      );
      return successResponse(res, updated, 'Product updated successfully');
    } catch (err) {
      next(err);
    }
  }

  static async deleteProduct(req, res, next) {
    try {
      const result = await CatalogAdminService.deleteProduct(
        req.params.id,
        req.user,
        req.ip,
        req.headers['user-agent']
      );
      return successResponse(res, result, 'Product deleted successfully');
    } catch (err) {
      next(err);
    }
  }

  static async duplicateProduct(req, res, next) {
    try {
      const duplicated = await CatalogAdminService.duplicateProduct(
        req.params.id,
        req.user,
        req.ip,
        req.headers['user-agent']
      );
      return successResponse(res, duplicated, 'Product duplicated successfully', 201);
    } catch (err) {
      next(err);
    }
  }

  static async bulkStatusUpdate(req, res, next) {
    try {
      const result = await CatalogAdminService.bulkStatusUpdate(
        req.body,
        req.user,
        req.ip,
        req.headers['user-agent']
      );
      return successResponse(res, result, 'Bulk status updated successfully');
    } catch (err) {
      next(err);
    }
  }

  static async bulkDelete(req, res, next) {
    try {
      const result = await CatalogAdminService.bulkDelete(
        req.body,
        req.user,
        req.ip,
        req.headers['user-agent']
      );
      return successResponse(res, result, 'Bulk delete completed successfully');
    } catch (err) {
      next(err);
    }
  }

  static async exportProductsCsv(req, res, next) {
    try {
      const csvContent = await CatalogAdminService.exportProductsCsv(req.query);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="products-export.csv"');
      return res.status(200).send(csvContent);
    } catch (err) {
      next(err);
    }
  }

  /* Image Upload */
  static async uploadImage(req, res, next) {
    try {
      if (!req.file) {
        const err = new Error('No image file provided in request (field: file or image)');
        err.statusCode = 400;
        throw err;
      }

      const storage = getStorageProvider();
      const saved = await storage.save({
        buffer: req.file.buffer,
        originalname: req.file.originalname,
        mimeType: req.file.mimetype,
      });

      return successResponse(res, saved, 'Image uploaded successfully', 201);
    } catch (err) {
      next(err);
    }
  }

  /* Banners */
  static async listBanners(req, res, next) {
    try {
      const banners = await CatalogAdminService.listBanners();
      return successResponse(res, banners);
    } catch (err) {
      next(err);
    }
  }

  static async createBanner(req, res, next) {
    try {
      const banner = await CatalogAdminService.createBanner(
        req.body,
        req.user,
        req.ip,
        req.headers['user-agent']
      );
      return successResponse(res, banner, 'Banner created successfully', 201);
    } catch (err) {
      next(err);
    }
  }

  static async updateBanner(req, res, next) {
    try {
      const updated = await CatalogAdminService.updateBanner(
        req.params.id,
        req.body,
        req.user,
        req.ip,
        req.headers['user-agent']
      );
      return successResponse(res, updated, 'Banner updated successfully');
    } catch (err) {
      next(err);
    }
  }

  static async deleteBanner(req, res, next) {
    try {
      const result = await CatalogAdminService.deleteBanner(
        req.params.id,
        req.user,
        req.ip,
        req.headers['user-agent']
      );
      return successResponse(res, result, 'Banner deleted successfully');
    } catch (err) {
      next(err);
    }
  }

  static async reorderBanners(req, res, next) {
    try {
      const result = await CatalogAdminService.reorderBanners(
        req.body.orderedIds,
        req.user,
        req.ip,
        req.headers['user-agent']
      );
      return successResponse(res, result, 'Banners reordered successfully');
    } catch (err) {
      next(err);
    }
  }

  static async toggleBannerStatus(req, res, next) {
    try {
      const updated = await CatalogAdminService.toggleBannerStatus(
        req.params.id,
        req.body.status,
        req.user,
        req.ip,
        req.headers['user-agent']
      );
      return successResponse(res, updated, 'Banner status updated successfully');
    } catch (err) {
      next(err);
    }
  }

  /* Homepage Sections */
  static async listHomepageSections(req, res, next) {
    try {
      const sections = await CatalogAdminService.listHomepageSections();
      return successResponse(res, sections);
    } catch (err) {
      next(err);
    }
  }

  static async createHomepageSection(req, res, next) {
    try {
      const section = await CatalogAdminService.createHomepageSection(
        req.body,
        req.user,
        req.ip,
        req.headers['user-agent']
      );
      return successResponse(res, section, 'Homepage section created successfully', 201);
    } catch (err) {
      next(err);
    }
  }

  static async updateHomepageSection(req, res, next) {
    try {
      const updated = await CatalogAdminService.updateHomepageSection(
        req.params.id,
        req.body,
        req.user,
        req.ip,
        req.headers['user-agent']
      );
      return successResponse(res, updated, 'Homepage section updated successfully');
    } catch (err) {
      next(err);
    }
  }

  static async deleteHomepageSection(req, res, next) {
    try {
      const result = await CatalogAdminService.deleteHomepageSection(
        req.params.id,
        req.user,
        req.ip,
        req.headers['user-agent']
      );
      return successResponse(res, result, 'Homepage section deleted successfully');
    } catch (err) {
      next(err);
    }
  }

  static async reorderHomepageSections(req, res, next) {
    try {
      const result = await CatalogAdminService.reorderHomepageSections(
        req.body.orderedIds,
        req.user,
        req.ip,
        req.headers['user-agent']
      );
      return successResponse(res, result, 'Homepage sections reordered successfully');
    } catch (err) {
      next(err);
    }
  }

  static async toggleSectionVisibility(req, res, next) {
    try {
      const updated = await CatalogAdminService.toggleSectionVisibility(
        req.params.id,
        req.body.isVisible,
        req.user,
        req.ip,
        req.headers['user-agent']
      );
      return successResponse(res, updated, 'Section visibility updated successfully');
    } catch (err) {
      next(err);
    }
  }

  /* Campaigns */
  static async listCampaigns(req, res, next) {
    try {
      const campaigns = await CatalogAdminService.listCampaigns();
      return successResponse(res, campaigns);
    } catch (err) {
      next(err);
    }
  }

  static async createCampaign(req, res, next) {
    try {
      const campaign = await CatalogAdminService.createCampaign(
        req.body,
        req.user,
        req.ip,
        req.headers['user-agent']
      );
      return successResponse(res, campaign, 'Campaign created successfully', 201);
    } catch (err) {
      next(err);
    }
  }

  static async getCampaignById(req, res, next) {
    try {
      const campaign = await CatalogAdminService.getCampaignById(req.params.id);
      return successResponse(res, campaign);
    } catch (err) {
      next(err);
    }
  }

  static async updateCampaign(req, res, next) {
    try {
      const updated = await CatalogAdminService.updateCampaign(
        req.params.id,
        req.body,
        req.user,
        req.ip,
        req.headers['user-agent']
      );
      return successResponse(res, updated, 'Campaign updated successfully');
    } catch (err) {
      next(err);
    }
  }

  static async toggleCampaignStatus(req, res, next) {
    try {
      const updated = await CatalogAdminService.toggleCampaignStatus(
        req.params.id,
        req.body.isActive,
        req.user,
        req.ip,
        req.headers['user-agent']
      );
      return successResponse(res, updated, 'Campaign status updated successfully');
    } catch (err) {
      next(err);
    }
  }
}
