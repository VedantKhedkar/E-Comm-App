import { z } from 'zod';

export const productStatusSchema = z.enum(['DRAFT', 'ACTIVE', 'ARCHIVED']);
export const homepageSectionTypeSchema = z.enum([
  'BANNER_CAROUSEL',
  'CATEGORY_ROW',
  'FLASH_SALE',
  'PRODUCT_GRID',
  'AD_STRIP',
  'FEATURED_COLLECTION',
]);
export const bannerPositionSchema = z.enum([
  'HOME_HERO',
  'CATEGORY_HEADER',
  'POPUP',
  'AD_STRIP',
]);
export const bannerStatusSchema = z.enum([
  'ACTIVE',
  'SCHEDULED',
  'PAUSED',
  'EXPIRED',
]);

/**
 * Variant Schema
 */
export const variantInputSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, 'Variant name is required'),
  sku: z.string().min(2, 'Variant SKU must be at least 2 characters'),
  pricePaise: z.number().int().nonnegative('Selling price must be a non-negative integer in paise'),
  mrpPaise: z.number().int().nonnegative('MRP must be a non-negative integer in paise'),
  stock: z.number().int().nonnegative('Stock must be a non-negative integer').default(0),
  attributes: z.record(z.any()).optional().nullable(),
}).refine((data) => data.mrpPaise >= data.pricePaise, {
  message: 'MRP must be greater than or equal to selling price',
  path: ['mrpPaise'],
});

/**
 * Image Schema
 */
export const imageInputSchema = z.object({
  id: z.string().optional(),
  url: z.string().min(1, 'Image URL is required'),
  altText: z.string().optional().nullable(),
  displayOrder: z.number().int().default(0),
  isThumbnail: z.boolean().default(false),
});

/**
 * Product Create / Update Schema
 */
export const baseProductInputSchema = z.object({
  name: z.string().min(2, 'Product name must be at least 2 characters'),
  sku: z.string().min(2, 'Product SKU must be at least 2 characters'),
  slug: z.string().optional(),
  categoryId: z.string().min(1, 'Category is required'),
  brand: z.string().min(1, 'Brand is required'),
  description: z.string().min(5, 'Description must be at least 5 characters'),
  mrpPaise: z.number().int().nonnegative('MRP must be a non-negative integer in paise'),
  pricePaise: z.number().int().nonnegative('Selling price must be a non-negative integer in paise'),
  stock: z.number().int().nonnegative('Stock must be a non-negative integer').default(0),
  lowStockThreshold: z.number().int().nonnegative().default(5),
  hsnCode: z.string().min(2, 'HSN code is required'),
  taxSlabId: z.string().optional().nullable(),
  gstRate: z.number().nonnegative().default(5),
  specifications: z.any().optional().nullable(),
  metaTitle: z.string().optional().nullable(),
  metaDescription: z.string().optional().nullable(),
  metaKeywords: z.string().optional().nullable(),
  isFeatured: z.boolean().default(false),
  isBestSeller: z.boolean().default(false),
  isNewArrival: z.boolean().default(false),
  status: productStatusSchema.default('ACTIVE'),
  variants: z.array(variantInputSchema).min(1, 'At least one product variant is required'),
  images: z.array(imageInputSchema).optional().default([]),
});

export const productInputSchema = baseProductInputSchema.refine((data) => data.mrpPaise >= data.pricePaise, {
  message: 'MRP must be greater than or equal to selling price',
  path: ['mrpPaise'],
});

export const productUpdateInputSchema = baseProductInputSchema.partial().refine(
  (data) => {
    if (data.mrpPaise !== undefined && data.pricePaise !== undefined) {
      return data.mrpPaise >= data.pricePaise;
    }
    return true;
  },
  {
    message: 'MRP must be greater than or equal to selling price',
    path: ['mrpPaise'],
  }
);

/**
 * Category Create / Update Schema
 */
export const categoryInputSchema = z.object({
  name: z.string().min(2, 'Category name must be at least 2 characters'),
  slug: z.string().optional(),
  parentId: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  iconName: z.string().optional().nullable(),
  imageUrl: z.string().optional().nullable(),
  displayOrder: z.number().int().default(0),
  isActive: z.boolean().default(true),
});

/**
 * Banner Create / Update Schema
 */
export const bannerInputSchema = z.object({
  title: z.string().min(2, 'Banner title is required'),
  subtitle: z.string().optional().nullable(),
  imageUrl: z.string().min(1, 'Desktop image URL is required'),
  mobileImageUrl: z.string().optional().nullable(),
  targetUrl: z.string().default('#'),
  targetType: z.string().default('URL'),
  targetId: z.string().optional().nullable(),
  position: bannerPositionSchema.default('HOME_HERO'),
  status: bannerStatusSchema.default('ACTIVE'),
  priority: z.number().int().default(1),
  startDate: z.string().or(z.date()).optional().nullable(),
  endDate: z.string().or(z.date()).optional().nullable(),
});

/**
 * Homepage Section Schema
 */
export const homepageSectionInputSchema = z.object({
  type: homepageSectionTypeSchema,
  title: z.string().min(2, 'Section title is required'),
  subtitle: z.string().optional().nullable(),
  position: z.number().int().default(0),
  isVisible: z.boolean().default(true),
  config: z.record(z.any()).optional().nullable(),
  startsAt: z.string().or(z.date()).optional().nullable(),
  endsAt: z.string().or(z.date()).optional().nullable(),
});

/**
 * Campaign / Flash Sale Schema
 */
export const campaignInputSchema = z.object({
  title: z.string().min(2, 'Campaign title is required'),
  slug: z.string().optional(),
  type: z.string().default('FLASH_SALE'),
  description: z.string().optional().nullable(),
  bannerUrl: z.string().optional().nullable(),
  startsAt: z.string().or(z.date()),
  endsAt: z.string().or(z.date()),
  isActive: z.boolean().default(true),
  products: z.array(z.object({
    productId: z.string(),
    variantId: z.string().optional().nullable(),
    specialPricePaise: z.number().int().nonnegative().optional().nullable(),
    sortOrder: z.number().int().default(0),
  })).optional().default([]),
});
