import crypto from 'crypto';
import { prisma } from '../../db/prisma.js';
import {
  productInputSchema,
  productUpdateInputSchema,
  categoryInputSchema,
  bannerInputSchema,
  homepageSectionInputSchema,
  campaignInputSchema,
} from './catalog.validation.js';

/**
 * Audit log helper for catalog and CMS actions
 */
async function logAdminAction({ actor, action, module = 'catalog', entity, entityId, details, ip, userAgent }) {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: actor?.id || null,
        actorName: actor?.name || 'Staff User',
        actorEmail: actor?.email || 'admin@bharatecommerce.in',
        action,
        module,
        ipAddress: ip || '127.0.0.1',
        userAgent: userAgent || null,
        details: {
          entity,
          entityId,
          ...details,
        },
      },
    });
  } catch (err) {
    console.warn('Failed to record catalog audit log:', err.message);
  }
}

function generateSlug(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

export class CatalogAdminService {
  /* =====================================================================
   * CATEGORIES CRUD & REORDER
   * ===================================================================== */

  static async listCategories() {
    return prisma.category.findMany({
      where: { deletedAt: null },
      include: {
        parent: { select: { id: true, name: true, slug: true } },
        subcategories: {
          where: { deletedAt: null },
          orderBy: { displayOrder: 'asc' },
        },
        _count: { select: { products: true } },
      },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
    });
  }

  static async createCategory(rawInput, actor, ip, userAgent) {
    const data = categoryInputSchema.parse(rawInput);
    const slug = data.slug ? generateSlug(data.slug) : generateSlug(data.name);

    // Check slug uniqueness
    const existing = await prisma.category.findUnique({ where: { slug } });
    if (existing) {
      const err = new Error(`Category with slug '${slug}' already exists`);
      err.statusCode = 409;
      throw err;
    }

    const category = await prisma.category.create({
      data: {
        name: data.name.trim(),
        slug,
        parentId: data.parentId || null,
        description: data.description || null,
        iconName: data.iconName || null,
        imageUrl: data.imageUrl || null,
        displayOrder: data.displayOrder ?? 0,
        isActive: data.isActive ?? true,
      },
    });

    await logAdminAction({
      actor,
      action: 'CATEGORY_CREATE',
      entity: 'category',
      entityId: category.id,
      details: { name: category.name, slug: category.slug },
      ip,
      userAgent,
    });

    return category;
  }

  static async getCategoryById(id) {
    const category = await prisma.category.findUnique({
      where: { id },
      include: {
        parent: true,
        subcategories: { where: { deletedAt: null } },
      },
    });

    if (!category || category.deletedAt) {
      const err = new Error('Category not found');
      err.statusCode = 404;
      throw err;
    }

    return category;
  }

  static async updateCategory(id, rawInput, actor, ip, userAgent) {
    const data = categoryInputSchema.partial().parse(rawInput);

    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing || existing.deletedAt) {
      const err = new Error('Category not found');
      err.statusCode = 404;
      throw err;
    }

    let slug = existing.slug;
    if (data.slug && data.slug !== existing.slug) {
      slug = generateSlug(data.slug);
      const conflict = await prisma.category.findUnique({ where: { slug } });
      if (conflict && conflict.id !== id) {
        const err = new Error(`Slug '${slug}' is already taken`);
        err.statusCode = 409;
        throw err;
      }
    }

    const updated = await prisma.category.update({
      where: { id },
      data: {
        ...(data.name && { name: data.name.trim() }),
        slug,
        ...(data.parentId !== undefined && { parentId: data.parentId }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.iconName !== undefined && { iconName: data.iconName }),
        ...(data.imageUrl !== undefined && { imageUrl: data.imageUrl }),
        ...(data.displayOrder !== undefined && { displayOrder: data.displayOrder }),
        ...(data.isActive !== undefined && { isActive: data.isActive }),
      },
    });

    await logAdminAction({
      actor,
      action: 'CATEGORY_UPDATE',
      entity: 'category',
      entityId: id,
      details: { previous: existing, current: updated },
      ip,
      userAgent,
    });

    return updated;
  }

  static async deleteCategory(id, actor, ip, userAgent) {
    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing || existing.deletedAt) {
      const err = new Error('Category not found');
      err.statusCode = 404;
      throw err;
    }

    // Soft delete category
    await prisma.category.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });

    await logAdminAction({
      actor,
      action: 'CATEGORY_DELETE',
      entity: 'category',
      entityId: id,
      details: { name: existing.name },
      ip,
      userAgent,
    });

    return { message: 'Category deleted successfully' };
  }

  static async reorderCategories(orderedIds, actor, ip, userAgent) {
    if (!Array.isArray(orderedIds)) {
      const err = new Error('orderedIds must be an array of category IDs');
      err.statusCode = 400;
      throw err;
    }

    for (let index = 0; index < orderedIds.length; index++) {
      await prisma.category.update({
        where: { id: orderedIds[index] },
        data: { displayOrder: index + 1 },
      });
    }

    await logAdminAction({
      actor,
      action: 'CATEGORY_REORDER',
      entity: 'category',
      details: { count: orderedIds.length },
      ip,
      userAgent,
    });

    return { message: 'Categories reordered successfully' };
  }

  /* =====================================================================
   * PRODUCTS CRUD & INVENTORY
   * ===================================================================== */

  static async listProducts({
    page = 1,
    limit = 20,
    search,
    categoryId,
    brand,
    status,
    stockFilter,
    sortBy = 'createdAt_desc',
  }) {
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const where = { deletedAt: null };

    if (search && search.trim()) {
      const q = search.trim();
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { sku: { contains: q, mode: 'insensitive' } },
        { brand: { contains: q, mode: 'insensitive' } },
      ];
    }

    if (categoryId) where.categoryId = categoryId;
    if (brand) where.brand = { contains: brand, mode: 'insensitive' };
    if (status) where.status = status;

    if (stockFilter === 'low_stock') {
      where.stock = { gt: 0, lte: 5 };
    } else if (stockFilter === 'out_of_stock') {
      where.stock = { lte: 0 };
    } else if (stockFilter === 'in_stock') {
      where.stock = { gt: 5 };
    }

    let orderBy = { createdAt: 'desc' };
    if (sortBy === 'price_asc') orderBy = { pricePaise: 'asc' };
    else if (sortBy === 'price_desc') orderBy = { pricePaise: 'desc' };
    else if (sortBy === 'stock_asc') orderBy = { stock: 'asc' };
    else if (sortBy === 'stock_desc') orderBy = { stock: 'desc' };
    else if (sortBy === 'name_asc') orderBy = { name: 'asc' };

    const [items, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          images: { orderBy: { displayOrder: 'asc' } },
          variants: true,
          taxSlab: true,
        },
        orderBy,
        skip,
        take: limitNum,
      }),
      prisma.product.count({ where }),
    ]);

    return {
      items: items.map((p) => {
        const mrp = p.mrpPaise || 0;
        const price = p.pricePaise || 0;
        const discountPercent = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
        return {
          ...p,
          discountPercent,
        };
      }),
      pagination: {
        page: pageNum,
        limit: limitNum,
        totalItems: total,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    };
  }

  static async createProduct(rawInput, actor, ip, userAgent) {
    const data = productInputSchema.parse(rawInput);

    // Case-insensitive SKU uniqueness check
    const existingSku = await prisma.product.findFirst({
      where: { sku: { equals: data.sku.trim(), mode: 'insensitive' } },
    });
    if (existingSku) {
      const err = new Error(`Product SKU '${data.sku}' already exists`);
      err.statusCode = 409;
      throw err;
    }

    // Slug generation and uniqueness
    let slug = data.slug ? generateSlug(data.slug) : generateSlug(data.name);
    const existingSlug = await prisma.product.findUnique({ where: { slug } });
    if (existingSlug) {
      slug = `${slug}-${data.sku.toLowerCase()}`;
    }

    // Resolve tax slab if provided, or find default by gstRate
    let taxSlabId = data.taxSlabId || null;
    if (!taxSlabId && data.gstRate !== undefined) {
      const slab = await prisma.taxSlab.findFirst({
        where: { slabRate: data.gstRate },
      });
      if (slab) taxSlabId = slab.id;
    }

    // Calculate total stock across variants
    const totalStock = data.variants.reduce((acc, v) => acc + (v.stock || 0), 0);

    // Create product with nested variants and images in a transaction
    const product = await prisma.$transaction(
      async (tx) => {
      const created = await tx.product.create({
        data: {
          sku: data.sku.trim().toUpperCase(),
          name: data.name.trim(),
          slug,
          categoryId: data.categoryId,
          brand: data.brand.trim(),
          description: data.description,
          mrpPaise: data.mrpPaise,
          pricePaise: data.pricePaise,
          stock: totalStock,
          lowStockThreshold: data.lowStockThreshold || 5,
          gstRate: data.gstRate,
          hsnCode: data.hsnCode,
          taxSlabId,
          specifications: data.specifications || null,
          metaTitle: data.metaTitle || null,
          metaDescription: data.metaDescription || null,
          metaKeywords: data.metaKeywords || null,
          isFeatured: data.isFeatured ?? false,
          isBestSeller: data.isBestSeller ?? false,
          isNewArrival: data.isNewArrival ?? false,
          status: data.status || 'ACTIVE',
          isActive: data.status !== 'ARCHIVED',
          variants: {
            create: data.variants.map((v) => ({
              sku: v.sku.trim().toUpperCase(),
              name: v.name.trim(),
              mrpPaise: v.mrpPaise,
              pricePaise: v.pricePaise,
              stock: v.stock || 0,
              attributes: v.attributes || null,
            })),
          },
          images: {
            create: (data.images || []).map((img, idx) => ({
              url: img.url,
              altText: img.altText || data.name,
              displayOrder: img.displayOrder ?? idx,
              isThumbnail: img.isThumbnail ?? idx === 0,
            })),
          },
        },
        include: {
          variants: true,
          images: true,
          category: true,
        },
      });

      // Write initial stock movement for each variant with stock
      for (const variant of created.variants) {
        if (variant.stock > 0) {
          await tx.stockMovement.create({
            data: {
              productId: created.id,
              variantId: variant.id,
              type: 'INBOUND_RESTOCK',
              quantity: variant.stock,
              previousQuantity: 0,
              newQuantity: variant.stock,
              reason: 'Initial stock on product creation',
              createdById: actor?.id || null,
            },
          });
        }
      }

      return created;
    }, { maxWait: 10000, timeout: 25000 });

    await logAdminAction({
      actor,
      action: 'PRODUCT_CREATE',
      entity: 'product',
      entityId: product.id,
      details: { sku: product.sku, name: product.name, pricePaise: product.pricePaise },
      ip,
      userAgent,
    });

    return product;
  }

  static async getProductById(id) {
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        taxSlab: true,
        variants: true,
        images: { orderBy: { displayOrder: 'asc' } },
        stockMovements: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!product || product.deletedAt) {
      const err = new Error('Product not found');
      err.statusCode = 404;
      throw err;
    }

    const mrp = product.mrpPaise || 0;
    const price = product.pricePaise || 0;
    const discountPercent = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

    return {
      ...product,
      discountPercent,
    };
  }

  static async updateProduct(id, rawInput, actor, ip, userAgent) {
    const data = productUpdateInputSchema.parse(rawInput);

    const existing = await prisma.product.findUnique({
      where: { id },
      include: { variants: true, images: true },
    });

    if (!existing || existing.deletedAt) {
      const err = new Error('Product not found');
      err.statusCode = 404;
      throw err;
    }

    // Validate SKU uniqueness if SKU changed
    if (data.sku && data.sku.trim().toUpperCase() !== existing.sku) {
      const conflict = await prisma.product.findFirst({
        where: {
          sku: { equals: data.sku.trim(), mode: 'insensitive' },
          id: { not: id },
        },
      });
      if (conflict) {
        const err = new Error(`Product SKU '${data.sku}' already exists`);
        err.statusCode = 409;
        throw err;
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      // 1. Update product base fields
      const p = await tx.product.update({
        where: { id },
        data: {
          ...(data.name && { name: data.name.trim() }),
          ...(data.sku && { sku: data.sku.trim().toUpperCase() }),
          ...(data.categoryId && { categoryId: data.categoryId }),
          ...(data.brand && { brand: data.brand.trim() }),
          ...(data.description && { description: data.description }),
          ...(data.mrpPaise !== undefined && { mrpPaise: data.mrpPaise }),
          ...(data.pricePaise !== undefined && { pricePaise: data.pricePaise }),
          ...(data.stock !== undefined && { stock: data.stock }),
          ...(data.lowStockThreshold !== undefined && { lowStockThreshold: data.lowStockThreshold }),
          ...(data.hsnCode && { hsnCode: data.hsnCode }),
          ...(data.taxSlabId !== undefined && { taxSlabId: data.taxSlabId }),
          ...(data.gstRate !== undefined && { gstRate: data.gstRate }),
          ...(data.specifications !== undefined && { specifications: data.specifications }),
          ...(data.metaTitle !== undefined && { metaTitle: data.metaTitle }),
          ...(data.metaDescription !== undefined && { metaDescription: data.metaDescription }),
          ...(data.metaKeywords !== undefined && { metaKeywords: data.metaKeywords }),
          ...(data.isFeatured !== undefined && { isFeatured: data.isFeatured }),
          ...(data.isBestSeller !== undefined && { isBestSeller: data.isBestSeller }),
          ...(data.isNewArrival !== undefined && { isNewArrival: data.isNewArrival }),
          ...(data.status && {
            status: data.status,
            isActive: data.status !== 'ARCHIVED',
          }),
        },
        include: { variants: true, images: true, category: true },
      });

      return p;
    }, { maxWait: 10000, timeout: 25000 });

    await logAdminAction({
      actor,
      action: 'PRODUCT_UPDATE',
      entity: 'product',
      entityId: id,
      details: { previous: { sku: existing.sku }, updated: { sku: updated.sku } },
      ip,
      userAgent,
    });

    return updated;
  }

  static async deleteProduct(id, actor, ip, userAgent) {
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing || existing.deletedAt) {
      const err = new Error('Product not found');
      err.statusCode = 404;
      throw err;
    }

    // Soft delete
    await prisma.product.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        isActive: false,
        status: 'ARCHIVED',
      },
    });

    await logAdminAction({
      actor,
      action: 'PRODUCT_DELETE',
      entity: 'product',
      entityId: id,
      details: { sku: existing.sku, name: existing.name },
      ip,
      userAgent,
    });

    return { message: 'Product soft deleted successfully' };
  }

  static async duplicateProduct(id, actor, ip, userAgent) {
    const original = await prisma.product.findUnique({
      where: { id },
      include: { variants: true, images: true },
    });

    if (!original || original.deletedAt) {
      const err = new Error('Product not found');
      err.statusCode = 404;
      throw err;
    }

    const randomSuffix = crypto.randomBytes(3).toString('hex').toUpperCase();
    const newSku = `${original.sku}-COPY-${randomSuffix}`;
    const newName = `${original.name} (Copy)`;
    const newSlug = `${original.slug}-copy-${randomSuffix.toLowerCase()}`;

    const duplicated = await prisma.product.create({
      data: {
        sku: newSku,
        name: newName,
        slug: newSlug,
        categoryId: original.categoryId,
        brand: original.brand,
        description: original.description,
        mrpPaise: original.mrpPaise,
        pricePaise: original.pricePaise,
        stock: original.stock,
        lowStockThreshold: original.lowStockThreshold,
        gstRate: original.gstRate,
        hsnCode: original.hsnCode,
        taxSlabId: original.taxSlabId,
        specifications: original.specifications || null,
        metaTitle: original.metaTitle,
        metaDescription: original.metaDescription,
        status: 'DRAFT', // Duplicates start as DRAFT
        isActive: false,
        variants: {
          create: original.variants.map((v) => ({
            sku: `${v.sku}-COPY-${randomSuffix}`,
            name: v.name,
            mrpPaise: v.mrpPaise,
            pricePaise: v.pricePaise,
            stock: v.stock,
            attributes: v.attributes || null,
          })),
        },
        images: {
          create: original.images.map((img) => ({
            url: img.url,
            altText: img.altText,
            displayOrder: img.displayOrder,
            isThumbnail: img.isThumbnail,
          })),
        },
      },
      include: { variants: true, images: true },
    });

    await logAdminAction({
      actor,
      action: 'PRODUCT_DUPLICATE',
      entity: 'product',
      entityId: duplicated.id,
      details: { originalId: id, newSku, newName },
      ip,
      userAgent,
    });

    return duplicated;
  }

  static async bulkStatusUpdate({ productIds, status }, actor, ip, userAgent) {
    if (!Array.isArray(productIds) || productIds.length === 0) {
      const err = new Error('productIds must be a non-empty array');
      err.statusCode = 400;
      throw err;
    }

    const result = await prisma.product.updateMany({
      where: { id: { in: productIds }, deletedAt: null },
      data: {
        status,
        isActive: status !== 'ARCHIVED',
      },
    });

    await logAdminAction({
      actor,
      action: 'PRODUCT_BULK_STATUS_UPDATE',
      entity: 'product',
      details: { productIds, status, count: result.count },
      ip,
      userAgent,
    });

    return { message: `Updated status to ${status} for ${result.count} products` };
  }

  static async bulkDelete({ productIds }, actor, ip, userAgent) {
    if (!Array.isArray(productIds) || productIds.length === 0) {
      const err = new Error('productIds must be a non-empty array');
      err.statusCode = 400;
      throw err;
    }

    const result = await prisma.product.updateMany({
      where: { id: { in: productIds } },
      data: {
        deletedAt: new Date(),
        isActive: false,
        status: 'ARCHIVED',
      },
    });

    await logAdminAction({
      actor,
      action: 'PRODUCT_BULK_DELETE',
      entity: 'product',
      details: { productIds, count: result.count },
      ip,
      userAgent,
    });

    return { message: `Soft deleted ${result.count} products` };
  }

  static async exportProductsCsv(filters = {}) {
    const where = { deletedAt: null };
    if (filters.categoryId) where.categoryId = filters.categoryId;
    if (filters.brand) where.brand = filters.brand;
    if (filters.status) where.status = filters.status;

    const products = await prisma.product.findMany({
      where,
      include: { category: true, taxSlab: true },
      orderBy: { createdAt: 'desc' },
    });

    const headers = [
      'ID',
      'SKU',
      'Name',
      'Category',
      'Brand',
      'MRP (Rupees)',
      'Selling Price (Rupees)',
      'Stock',
      'GST Rate (%)',
      'HSN Code',
      'Status',
      'Created At',
    ];

    const escapeCsv = (val) => {
      let str = String(val ?? '');
      // Neutralize formula injection: prefix cells starting with =, +, -, @, tab (\t) or CR (\r) with a single quote (')
      if (/^[=+\-@\t\r]/.test(str)) {
        str = `'${str}`;
      }
      if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const rows = products.map((p) => [
      p.id,
      p.sku,
      p.name,
      p.category?.name || '',
      p.brand,
      (p.mrpPaise / 100).toFixed(2),
      (p.pricePaise / 100).toFixed(2),
      p.stock,
      p.gstRate,
      p.hsnCode,
      p.status,
      p.createdAt.toISOString(),
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.map(escapeCsv).join(',')),
    ].join('\r\n');

    return csvContent;
  }

  /* =====================================================================
   * BANNERS CRUD & REORDER
   * ===================================================================== */

  static async listBanners() {
    return prisma.banner.findMany({
      orderBy: [{ priority: 'asc' }, { createdAt: 'desc' }],
    });
  }

  static async createBanner(rawInput, actor, ip, userAgent) {
    const data = bannerInputSchema.parse(rawInput);

    const banner = await prisma.banner.create({
      data: {
        title: data.title.trim(),
        subtitle: data.subtitle || null,
        imageUrl: data.imageUrl,
        mobileImageUrl: data.mobileImageUrl || null,
        targetUrl: data.targetUrl || '#',
        targetType: data.targetType || 'URL',
        targetId: data.targetId || null,
        position: data.position || 'HOME_HERO',
        status: data.status || 'ACTIVE',
        priority: data.priority ?? 1,
        startDate: data.startDate ? new Date(data.startDate) : null,
        endDate: data.endDate ? new Date(data.endDate) : null,
      },
    });

    await logAdminAction({
      actor,
      action: 'BANNER_CREATE',
      module: 'cms',
      entity: 'banner',
      entityId: banner.id,
      details: { title: banner.title, position: banner.position },
      ip,
      userAgent,
    });

    return banner;
  }

  static async updateBanner(id, rawInput, actor, ip, userAgent) {
    const data = bannerInputSchema.partial().parse(rawInput);

    const updated = await prisma.banner.update({
      where: { id },
      data: {
        ...(data.title && { title: data.title.trim() }),
        ...(data.subtitle !== undefined && { subtitle: data.subtitle }),
        ...(data.imageUrl && { imageUrl: data.imageUrl }),
        ...(data.mobileImageUrl !== undefined && { mobileImageUrl: data.mobileImageUrl }),
        ...(data.targetUrl && { targetUrl: data.targetUrl }),
        ...(data.targetType && { targetType: data.targetType }),
        ...(data.targetId !== undefined && { targetId: data.targetId }),
        ...(data.position && { position: data.position }),
        ...(data.status && { status: data.status }),
        ...(data.priority !== undefined && { priority: data.priority }),
        ...(data.startDate !== undefined && { startDate: data.startDate ? new Date(data.startDate) : null }),
        ...(data.endDate !== undefined && { endDate: data.endDate ? new Date(data.endDate) : null }),
      },
    });

    await logAdminAction({
      actor,
      action: 'BANNER_UPDATE',
      module: 'cms',
      entity: 'banner',
      entityId: id,
      details: { title: updated.title },
      ip,
      userAgent,
    });

    return updated;
  }

  static async deleteBanner(id, actor, ip, userAgent) {
    const banner = await prisma.banner.delete({ where: { id } });

    await logAdminAction({
      actor,
      action: 'BANNER_DELETE',
      module: 'cms',
      entity: 'banner',
      entityId: id,
      details: { title: banner.title },
      ip,
      userAgent,
    });

    return { message: 'Banner deleted successfully' };
  }

  static async reorderBanners(orderedIds, actor, ip, userAgent) {
    if (!Array.isArray(orderedIds)) {
      const err = new Error('orderedIds must be an array of banner IDs');
      err.statusCode = 400;
      throw err;
    }

    for (let index = 0; index < orderedIds.length; index++) {
      await prisma.banner.update({
        where: { id: orderedIds[index] },
        data: { priority: index + 1 },
      });
    }

    await logAdminAction({
      actor,
      action: 'BANNER_REORDER',
      module: 'cms',
      entity: 'banner',
      details: { count: orderedIds.length },
      ip,
      userAgent,
    });

    return { message: 'Banners reordered successfully' };
  }

  static async toggleBannerStatus(id, status, actor, ip, userAgent) {
    const banner = await prisma.banner.update({
      where: { id },
      data: { status },
    });

    await logAdminAction({
      actor,
      action: 'BANNER_STATUS_TOGGLE',
      module: 'cms',
      entity: 'banner',
      entityId: id,
      details: { status },
      ip,
      userAgent,
    });

    return banner;
  }

  /* =====================================================================
   * HOMEPAGE SECTIONS CRUD & REORDER
   * ===================================================================== */

  static async listHomepageSections() {
    return prisma.homepageSection.findMany({
      orderBy: { position: 'asc' },
    });
  }

  static async createHomepageSection(rawInput, actor, ip, userAgent) {
    const data = homepageSectionInputSchema.parse(rawInput);

    const section = await prisma.homepageSection.create({
      data: {
        type: data.type,
        title: data.title.trim(),
        subtitle: data.subtitle || null,
        position: data.position ?? 0,
        isVisible: data.isVisible ?? true,
        config: data.config || null,
        startsAt: data.startsAt ? new Date(data.startsAt) : null,
        endsAt: data.endsAt ? new Date(data.endsAt) : null,
      },
    });

    await logAdminAction({
      actor,
      action: 'HOMEPAGE_SECTION_CREATE',
      module: 'cms',
      entity: 'homepage_section',
      entityId: section.id,
      details: { title: section.title, type: section.type },
      ip,
      userAgent,
    });

    return section;
  }

  static async updateHomepageSection(id, rawInput, actor, ip, userAgent) {
    const data = homepageSectionInputSchema.partial().parse(rawInput);

    const section = await prisma.homepageSection.update({
      where: { id },
      data: {
        ...(data.type && { type: data.type }),
        ...(data.title && { title: data.title.trim() }),
        ...(data.subtitle !== undefined && { subtitle: data.subtitle }),
        ...(data.position !== undefined && { position: data.position }),
        ...(data.isVisible !== undefined && { isVisible: data.isVisible }),
        ...(data.config !== undefined && { config: data.config }),
        ...(data.startsAt !== undefined && { startsAt: data.startsAt ? new Date(data.startsAt) : null }),
        ...(data.endsAt !== undefined && { endsAt: data.endsAt ? new Date(data.endsAt) : null }),
      },
    });

    await logAdminAction({
      actor,
      action: 'HOMEPAGE_SECTION_UPDATE',
      module: 'cms',
      entity: 'homepage_section',
      entityId: id,
      details: { title: section.title },
      ip,
      userAgent,
    });

    return section;
  }

  static async deleteHomepageSection(id, actor, ip, userAgent) {
    await prisma.homepageSection.delete({ where: { id } });

    await logAdminAction({
      actor,
      action: 'HOMEPAGE_SECTION_DELETE',
      module: 'cms',
      entity: 'homepage_section',
      entityId: id,
      ip,
      userAgent,
    });

    return { message: 'Homepage section deleted successfully' };
  }

  static async reorderHomepageSections(orderedIds, actor, ip, userAgent) {
    if (!Array.isArray(orderedIds)) {
      const err = new Error('orderedIds must be an array of section IDs');
      err.statusCode = 400;
      throw err;
    }

    for (let index = 0; index < orderedIds.length; index++) {
      await prisma.homepageSection.update({
        where: { id: orderedIds[index] },
        data: { position: index + 1 },
      });
    }

    await logAdminAction({
      actor,
      action: 'HOMEPAGE_SECTION_REORDER',
      module: 'cms',
      entity: 'homepage_section',
      details: { count: orderedIds.length },
      ip,
      userAgent,
    });

    return { message: 'Homepage sections reordered successfully' };
  }

  static async toggleSectionVisibility(id, isVisible, actor, ip, userAgent) {
    const section = await prisma.homepageSection.update({
      where: { id },
      data: { isVisible },
    });

    await logAdminAction({
      actor,
      action: 'HOMEPAGE_SECTION_VISIBILITY_TOGGLE',
      module: 'cms',
      entity: 'homepage_section',
      entityId: id,
      details: { isVisible },
      ip,
      userAgent,
    });

    return section;
  }

  /* =====================================================================
   * CAMPAIGNS & FLASH SALES CRUD
   * ===================================================================== */

  static async listCampaigns() {
    return prisma.campaign.findMany({
      include: {
        products: {
          include: {
            product: { select: { id: true, name: true, sku: true, pricePaise: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  static async createCampaign(rawInput, actor, ip, userAgent) {
    const data = campaignInputSchema.parse(rawInput);
    const slug = data.slug ? generateSlug(data.slug) : generateSlug(data.title);

    const existing = await prisma.campaign.findUnique({ where: { slug } });
    if (existing) {
      const err = new Error(`Campaign with slug '${slug}' already exists`);
      err.statusCode = 409;
      throw err;
    }

    const campaign = await prisma.campaign.create({
      data: {
        title: data.title.trim(),
        slug,
        type: data.type || 'FLASH_SALE',
        description: data.description || null,
        bannerUrl: data.bannerUrl || null,
        startsAt: new Date(data.startsAt),
        endsAt: new Date(data.endsAt),
        isActive: data.isActive ?? true,
        products: {
          create: (data.products || []).map((p, idx) => ({
            productId: p.productId,
            variantId: p.variantId || null,
            specialPricePaise: p.specialPricePaise || null,
            sortOrder: p.sortOrder ?? idx + 1,
          })),
        },
      },
      include: { products: true },
    });

    await logAdminAction({
      actor,
      action: 'CAMPAIGN_CREATE',
      module: 'cms',
      entity: 'campaign',
      entityId: campaign.id,
      details: { title: campaign.title, type: campaign.type },
      ip,
      userAgent,
    });

    return campaign;
  }

  static async getCampaignById(id) {
    const campaign = await prisma.campaign.findUnique({
      where: { id },
      include: {
        products: {
          include: {
            product: {
              include: { images: true },
            },
          },
        },
      },
    });

    if (!campaign) {
      const err = new Error('Campaign not found');
      err.statusCode = 404;
      throw err;
    }

    return campaign;
  }

  static async updateCampaign(id, rawInput, actor, ip, userAgent) {
    const data = campaignInputSchema.partial().parse(rawInput);

    const updated = await prisma.campaign.update({
      where: { id },
      data: {
        ...(data.title && { title: data.title.trim() }),
        ...(data.type && { type: data.type }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.bannerUrl !== undefined && { bannerUrl: data.bannerUrl }),
        ...(data.startsAt && { startsAt: new Date(data.startsAt) }),
        ...(data.endsAt && { endsAt: new Date(data.endsAt) }),
        ...(data.isActive !== undefined && { isActive: data.isActive }),
      },
      include: { products: true },
    });

    await logAdminAction({
      actor,
      action: 'CAMPAIGN_UPDATE',
      module: 'cms',
      entity: 'campaign',
      entityId: id,
      details: { title: updated.title },
      ip,
      userAgent,
    });

    return updated;
  }

  static async toggleCampaignStatus(id, isActive, actor, ip, userAgent) {
    const campaign = await prisma.campaign.update({
      where: { id },
      data: { isActive },
    });

    await logAdminAction({
      actor,
      action: 'CAMPAIGN_STATUS_TOGGLE',
      module: 'cms',
      entity: 'campaign',
      entityId: id,
      details: { isActive },
      ip,
      userAgent,
    });

    return campaign;
  }
}
