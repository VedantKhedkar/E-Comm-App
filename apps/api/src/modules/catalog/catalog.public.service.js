import { prisma } from '../../db/prisma.js';
import { config } from '../../config/index.js';
import { getPublicInfo } from '../store/store.service.js';

let activeRequestBaseUrl = null;

export function setRequestBaseUrl(url) {
  activeRequestBaseUrl = url ? url.replace(/\/$/, '') : null;
}

function getEffectiveBaseUrl(baseUrl) {
  if (config.PUBLIC_BASE_URL) {
    return config.PUBLIC_BASE_URL.replace(/\/$/, '');
  }
  if (baseUrl) {
    return baseUrl.replace(/\/$/, '');
  }
  if (activeRequestBaseUrl) {
    return activeRequestBaseUrl;
  }
  return 'http://localhost:4000';
}

export function toAbsoluteUrl(url, baseUrl = null) {
  if (!url) return '';
  const base = getEffectiveBaseUrl(baseUrl);
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//i.test(url)) {
    return url.replace(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i, base);
  }
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  const path = url.startsWith('/') ? url : `/${url}`;
  return `${base}${path}`;
}

export function toThumbnailUrl(url, baseUrl = null) {
  if (!url) return '';
  const abs = toAbsoluteUrl(url, baseUrl);
  if (abs.includes('-medium.webp')) {
    return abs.replace('-medium.webp', '-thumb.webp');
  }
  if (abs.includes('/uploads/') && !abs.includes('-thumb.')) {
    return abs.replace(/\.(jpg|jpeg|png|webp)$/i, '-thumb.webp');
  }
  if (abs.includes('images.unsplash.com')) {
    return abs.replace(/[?&]w=\d+/, '').concat(abs.includes('?') ? '&w=150' : '?w=150');
  }
  return abs;
}

export function toMediumUrl(url, baseUrl = null) {
  if (!url) return '';
  const abs = toAbsoluteUrl(url, baseUrl);
  if (abs.includes('-thumb.webp')) {
    return abs.replace('-thumb.webp', '-medium.webp');
  }
  if (abs.includes('/uploads/') && !abs.includes('-medium.')) {
    return abs.replace(/\.(jpg|jpeg|png|webp)$/i, '-medium.webp');
  }
  if (abs.includes('images.unsplash.com')) {
    return abs.replace(/[?&]w=\d+/, '').concat(abs.includes('?') ? '&w=600' : '?w=600');
  }
  return abs;
}

/**
 * Maps a product for public display, enforcing anti-scraping stock hiding
 * and server-authoritative discount percentage calculations.
 */
export function formatPublicProduct(p, extra = {}) {
  if (!p) return null;

  const mrpPaise = p.mrpPaise || 0;
  const pricePaise = p.pricePaise || 0;
  const discountPercent =
    mrpPaise > pricePaise ? Math.round(((mrpPaise - pricePaise) / mrpPaise) * 100) : 0;

  // Stock status mapping
  let stockStatus = 'OUT_OF_STOCK';
  let stockCount = null;
  const totalStock = p.stock ?? 0;

  if (totalStock > 5) {
    stockStatus = 'IN_STOCK';
    stockCount = null; // Do not expose exact stock count above threshold
  } else if (totalStock >= 1) {
    stockStatus = 'LOW_STOCK';
    stockCount = totalStock;
  }

  // Primary image
  const primaryImage = toAbsoluteUrl(
    p.images?.find((img) => img.isThumbnail)?.url ||
    p.images?.[0]?.url ||
    'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500'
  );

  // Format variants if loaded
  const variants = p.variants?.map((v) => {
    const vMrp = v.mrpPaise || mrpPaise;
    const vPrice = v.pricePaise || pricePaise;
    const vDiscount = vMrp > vPrice ? Math.round(((vMrp - vPrice) / vMrp) * 100) : 0;

    let vStatus = 'OUT_OF_STOCK';
    let vCount = null;
    const vStock = v.stock ?? 0;

    if (vStock > 5) {
      vStatus = 'IN_STOCK';
      vCount = null;
    } else if (vStock >= 1) {
      vStatus = 'LOW_STOCK';
      vCount = vStock;
    }

    return {
      id: v.id,
      sku: v.sku,
      name: v.name,
      mrpPaise: vMrp,
      pricePaise: vPrice,
      discountPercent: vDiscount,
      stockStatus: vStatus,
      stockCount: vCount,
      attributes: v.attributes,
    };
  });

  return {
    id: p.id,
    sku: p.sku,
    name: p.name,
    slug: p.slug,
    brand: p.brand,
    description: p.description,
    categoryId: p.categoryId,
    categoryName: p.category?.name,
    categorySlug: p.category?.slug,
    mrpPaise,
    pricePaise,
    discountPercent,
    stockStatus,
    stockCount,
    rating: p.rating ?? 0.0,
    reviewCount: p.reviewCount ?? 0,
    ratingDistribution: extra.ratingDistribution || null,
    returnWindowDays: extra.returnWindowDays ?? null,
    offers: extra.offers || [],
    imageUrl: primaryImage,
    thumbnailUrl: toThumbnailUrl(primaryImage),
    mediumUrl: toMediumUrl(primaryImage),
    images: p.images?.map((img) => {
      const abs = toAbsoluteUrl(img.url);
      return {
        id: img.id,
        url: abs,
        thumbnailUrl: toThumbnailUrl(abs),
        mediumUrl: toMediumUrl(abs),
        altText: img.altText,
        displayOrder: img.displayOrder,
        isThumbnail: img.isThumbnail,
      };
    }),
    variants,
    specifications: p.specifications,
    hsnCode: p.hsnCode,
    gstRate: Number(p.gstRate || 5),
    taxSlab: p.taxSlab
      ? {
          id: p.taxSlab.id,
          rate: Number(p.taxSlab.slabRate),
          category: p.taxSlab.hsnCategory,
        }
      : null,
    isFeatured: p.isFeatured || false,
    isBestSeller: p.isBestSeller || false,
    isNewArrival: p.isNewArrival || false,
    createdAt: p.createdAt,
  };
}

export class CatalogPublicService {
  /**
   * GET /home
   * Resolves in-schedule visible homepage sections with dynamic content
   */
  static async getHome() {
    const now = new Date();

    const sections = await prisma.homepageSection.findMany({
      where: {
        isVisible: true,
        OR: [{ startsAt: null }, { startsAt: { lte: now } }],
        AND: [{ OR: [{ endsAt: null }, { endsAt: { gte: now } }] }],
      },
      orderBy: { position: 'asc' },
    });

    const resolvedSections = [];

    for (const sec of sections) {
      let resolvedData = null;

      switch (sec.type) {
        case 'BANNER_CAROUSEL': {
          const banners = await prisma.banner.findMany({
            where: {
              position: 'HOME_HERO',
              status: 'ACTIVE',
              OR: [{ startDate: null }, { startDate: { lte: now } }],
              AND: [{ OR: [{ endDate: null }, { endDate: { gte: now } }] }],
            },
            orderBy: [{ priority: 'asc' }, { createdAt: 'desc' }],
          });
          resolvedData = {
            banners: banners.map((b) => ({
              ...b,
              imageUrl: toAbsoluteUrl(b.imageUrl),
              mobileImageUrl: toAbsoluteUrl(b.mobileImageUrl),
            })),
          };
          break;
        }

        case 'CATEGORY_ROW': {
          const activeProductFilter = {
            status: 'ACTIVE',
            isActive: true,
            deletedAt: null,
          };
          const categories = await prisma.category.findMany({
            where: {
              parentId: null,
              isActive: true,
              deletedAt: null,
              OR: [
                { products: { some: activeProductFilter } },
                {
                  subcategories: {
                    some: {
                      isActive: true,
                      deletedAt: null,
                      products: { some: activeProductFilter },
                    },
                  },
                },
              ],
            },
            orderBy: { displayOrder: 'asc' },
            take: sec.config?.limit || 10,
          });
          resolvedData = {
            categories: categories.map((c) => ({
              ...c,
              imageUrl: toAbsoluteUrl(c.imageUrl),
            })),
          };
          break;
        }

        case 'FLASH_SALE': {
          const campaign = await prisma.campaign.findFirst({
            where: {
              type: 'FLASH_SALE',
              isActive: true,
              startsAt: { lte: now },
              endsAt: { gte: now },
            },
            include: {
              products: {
                include: {
                  product: {
                    include: {
                      images: { orderBy: { displayOrder: 'asc' } },
                      category: true,
                    },
                  },
                },
                orderBy: { sortOrder: 'asc' },
              },
            },
          });

          if (campaign) {
            resolvedData = {
              serverTime: now.toISOString(),
              campaign: {
                id: campaign.id,
                title: campaign.title,
                slug: campaign.slug,
                description: campaign.description,
                bannerUrl: campaign.bannerUrl,
                startsAt: campaign.startsAt,
                endsAt: campaign.endsAt,
              },
              products: campaign.products.map((cp) => {
                const formatted = formatPublicProduct(cp.product);
                return {
                  ...formatted,
                  specialPricePaise: cp.specialPricePaise || formatted.pricePaise,
                };
              }),
            };
          }
          break;
        }

        case 'PRODUCT_GRID': {
          const filterType = sec.config?.filter || 'deals';
          const limit = sec.config?.limit || 6;

          let whereClause = {
            status: 'ACTIVE',
            isActive: true,
            deletedAt: null,
          };
          let orderBy = { createdAt: 'desc' };

          if (filterType === 'deals') {
            orderBy = { pricePaise: 'asc' };
          } else if (filterType === 'newArrivals') {
            whereClause.isNewArrival = true;
            orderBy = { createdAt: 'desc' };
          } else if (filterType === 'bestSellers') {
            whereClause.isBestSeller = true;
            orderBy = { reviewCount: 'desc' };
          }

          let prods = await prisma.product.findMany({
            where: whereClause,
            include: {
              images: { orderBy: { displayOrder: 'asc' } },
              category: true,
            },
            orderBy,
            take: limit,
          });

          // Fallback if flag-specific filter returned 0 products
          if (prods.length === 0) {
            prods = await prisma.product.findMany({
              where: { status: 'ACTIVE', isActive: true, deletedAt: null },
              include: {
                images: { orderBy: { displayOrder: 'asc' } },
                category: true,
              },
              orderBy: { createdAt: 'desc' },
              take: limit,
            });
          }

          resolvedData = {
            filter: filterType,
            products: prods.map(formatPublicProduct),
          };
          break;
        }

        case 'AD_STRIP': {
          const adBanners = await prisma.banner.findMany({
            where: {
              position: 'AD_STRIP',
              status: 'ACTIVE',
            },
            orderBy: { priority: 'asc' },
            take: 2,
          });
          resolvedData = {
            banners: adBanners.map((b) => ({
              ...b,
              imageUrl: toAbsoluteUrl(b.imageUrl),
              mobileImageUrl: toAbsoluteUrl(b.mobileImageUrl),
            })),
          };
          break;
        }

        case 'FEATURED_COLLECTION': {
          const prods = await prisma.product.findMany({
            where: {
              status: 'ACTIVE',
              isActive: true,
              deletedAt: null,
              isFeatured: true,
            },
            include: {
              images: { orderBy: { displayOrder: 'asc' } },
              category: true,
            },
            take: sec.config?.limit || 4,
          });

          resolvedData = {
            products: prods.map(formatPublicProduct),
          };
          break;
        }

        default:
          resolvedData = null;
      }

      resolvedSections.push({
        id: sec.id,
        type: sec.type,
        title: sec.title,
        subtitle: sec.subtitle,
        position: sec.position,
        config: sec.config,
        data: resolvedData,
      });
    }

    return {
      serverTime: now.toISOString(),
      sections: resolvedSections,
    };
  }

  /**
   * GET /categories
   * Returns category hierarchy tree (active and non-deleted only)
   */
  static async getCategoriesTree() {
    const activeProductFilter = {
      status: 'ACTIVE',
      isActive: true,
      deletedAt: null,
    };
    const rootCategories = await prisma.category.findMany({
      where: {
        parentId: null,
        isActive: true,
        deletedAt: null,
        OR: [
          { products: { some: activeProductFilter } },
          {
            subcategories: {
              some: {
                isActive: true,
                deletedAt: null,
                products: { some: activeProductFilter },
              },
            },
          },
        ],
      },
      include: {
        subcategories: {
          where: {
            isActive: true,
            deletedAt: null,
            products: { some: activeProductFilter },
          },
          orderBy: { displayOrder: 'asc' },
        },
      },
      orderBy: { displayOrder: 'asc' },
    });

    return rootCategories.map((cat) => ({
      ...cat,
      imageUrl: toAbsoluteUrl(cat.imageUrl),
      subcategories: (cat.subcategories || []).map((sub) => ({
        ...sub,
        imageUrl: toAbsoluteUrl(sub.imageUrl),
      })),
    }));
  }

  /**
   * GET /categories/:slug
   */
  static async getCategoryBySlug(slug) {
    const category = await prisma.category.findUnique({
      where: { slug },
      include: {
        subcategories: {
          where: { isActive: true, deletedAt: null },
          orderBy: { displayOrder: 'asc' },
        },
        _count: {
          select: {
            products: {
              where: { status: 'ACTIVE', isActive: true, deletedAt: null },
            },
          },
        },
      },
    });

    if (!category || !category.isActive || category.deletedAt) {
      const err = new Error('Category not found');
      err.statusCode = 404;
      throw err;
    }

    return {
      ...category,
      imageUrl: toAbsoluteUrl(category.imageUrl),
      subcategories: (category.subcategories || []).map((sub) => ({
        ...sub,
        imageUrl: toAbsoluteUrl(sub.imageUrl),
      })),
      productCount: category._count?.products || 0,
    };
  }

  /**
   * GET /products
   * Comprehensive search, filter, sort, pagination, and facet counts
   */
  static async getProducts({
    categoryId,
    subcategoryId,
    brand,
    minPrice,
    maxPrice,
    rating,
    inStock,
    discount,
    sortBy = 'relevance',
    q,
    page = 1,
    limit = 20,
  }) {
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    // Public filter: strictly active, non-deleted, status ACTIVE
    const where = {
      status: 'ACTIVE',
      isActive: true,
      deletedAt: null,
    };

    // Category filtering (handles parent category and its descendants)
    if (subcategoryId) {
      where.categoryId = subcategoryId;
    } else if (categoryId) {
      // Find subcategories if this is a parent category
      const subcats = await prisma.category.findMany({
        where: { parentId: categoryId, isActive: true, deletedAt: null },
        select: { id: true },
      });
      const catIds = [categoryId, ...subcats.map((s) => s.id)];
      where.categoryId = { in: catIds };
    }

    // Brand filtering
    if (brand) {
      const brands = Array.isArray(brand) ? brand : brand.split(',').map((b) => b.trim());
      where.brand = { in: brands, mode: 'insensitive' };
    }

    // Price range filtering (in paise)
    if (minPrice !== undefined || maxPrice !== undefined) {
      where.pricePaise = {};
      if (minPrice !== undefined) where.pricePaise.gte = parseInt(minPrice, 10);
      if (maxPrice !== undefined) where.pricePaise.lte = parseInt(maxPrice, 10);
    }

    // Rating filtering
    if (rating !== undefined) {
      where.rating = { gte: parseFloat(rating) };
    }

    // In-stock filtering
    if (inStock === 'true' || inStock === true) {
      where.stock = { gt: 0 };
    }

    // Search query (case-insensitive substring across title, brand, SKU, description)
    if (q && q.trim()) {
      const query = q.trim();
      where.OR = [
        { name: { contains: query, mode: 'insensitive' } },
        { brand: { contains: query, mode: 'insensitive' } },
        { sku: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } },
      ];
    }

    // Sorting
    let orderBy = [{ createdAt: 'desc' }];
    if (sortBy === 'price_asc') {
      orderBy = [{ pricePaise: 'asc' }];
    } else if (sortBy === 'price_desc') {
      orderBy = [{ pricePaise: 'desc' }];
    } else if (sortBy === 'rating_desc') {
      orderBy = [{ rating: 'desc' }, { reviewCount: 'desc' }];
    } else if (sortBy === 'newest') {
      orderBy = [{ createdAt: 'desc' }];
    }

    // Execute queries in parallel: items, total count, and facet aggregations
    const [products, totalCount, allBrands, priceStats] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          images: { orderBy: { displayOrder: 'asc' } },
          category: true,
          variants: true,
        },
        orderBy,
        skip,
        take: limitNum,
      }),
      prisma.product.count({ where }),
      // Facet: distinct brands within active catalog
      prisma.product.groupBy({
        by: ['brand'],
        where: { status: 'ACTIVE', isActive: true, deletedAt: null },
        _count: { _all: true },
        orderBy: { _count: { brand: 'desc' } },
      }),
      // Facet: min and max price
      prisma.product.aggregate({
        where: { status: 'ACTIVE', isActive: true, deletedAt: null },
        _min: { pricePaise: true },
        _max: { pricePaise: true },
      }),
    ]);

    // Format products
    let items = products.map(formatPublicProduct);

    // Filter by discount if requested
    if (discount) {
      const minDiscount = parseInt(discount, 10);
      items = items.filter((item) => item.discountPercent >= minDiscount);
    }

    return {
      items,
      pagination: {
        page: pageNum,
        limit: limitNum,
        totalItems: totalCount,
        totalPages: Math.ceil(totalCount / limitNum) || 1,
        hasNextPage: skip + products.length < totalCount,
        hasPrevPage: pageNum > 1,
      },
      facets: {
        brands: allBrands.map((b) => ({
          name: b.brand,
          count: b._count._all,
        })),
        priceRange: {
          minPaise: priceStats._min.pricePaise || 0,
          maxPaise: priceStats._max.pricePaise || 10000000,
        },
      },
    };
  }

  /**
   * GET /products/:idOrSlug
   */
  static async getProductByIdOrSlug(idOrSlug) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug);

    const product = await prisma.product.findFirst({
      where: {
        OR: [
          ...(isUuid ? [{ id: idOrSlug }] : []),
          { slug: idOrSlug },
          { sku: idOrSlug },
        ],
        status: 'ACTIVE',
        isActive: true,
        deletedAt: null,
      },
      include: {
        category: true,
        taxSlab: true,
        images: { orderBy: { displayOrder: 'asc' } },
        variants: { orderBy: { pricePaise: 'asc' } },
      },
    });

    if (!product) {
      const err = new Error('Product not found or unavailable');
      err.statusCode = 404;
      throw err;
    }

    const [groupedRatings, storeInfo] = await Promise.all([
      prisma.review.groupBy({
        by: ['rating'],
        where: { productId: product.id, status: 'APPROVED' },
        _count: { rating: true },
      }),
      getPublicInfo().catch(() => ({ returnWindowDays: null })),
    ]);

    const dist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let totalRated = 0;
    for (const row of groupedRatings) {
      const r = Number(row.rating);
      const c = Number(row._count?.rating || 0);
      if (r >= 1 && r <= 5) {
        dist[r] = c;
        totalRated += c;
      }
    }
    const ratingDistribution = [5, 4, 3, 2, 1].map((star) => ({
      star,
      count: dist[star],
      percent: totalRated > 0 ? Math.round((dist[star] / totalRated) * 100) : 0,
    }));

    return formatPublicProduct(product, {
      ratingDistribution,
      returnWindowDays: storeInfo?.returnWindowDays ?? null,
      offers: [],
    });
  }

  /**
   * GET /products/:id/similar
   */
  static async getSimilarProducts(productId) {
    const current = await prisma.product.findUnique({
      where: { id: productId },
      select: { categoryId: true, brand: true },
    });

    if (!current) {
      const err = new Error('Product not found');
      err.statusCode = 404;
      throw err;
    }

    const similar = await prisma.product.findMany({
      where: {
        id: { not: productId },
        categoryId: current.categoryId,
        status: 'ACTIVE',
        isActive: true,
        deletedAt: null,
      },
      include: {
        images: { orderBy: { displayOrder: 'asc' } },
        category: true,
      },
      take: 6,
    });

    return similar.map(formatPublicProduct);
  }

  /**
   * GET /search/suggestions?q=
   */
  static async getSearchSuggestions(q) {
    if (!q || !q.trim()) return { suggestions: [] };
    const query = q.trim();

    const [products, brands, categories] = await Promise.all([
      prisma.product.findMany({
        where: {
          name: { contains: query, mode: 'insensitive' },
          status: 'ACTIVE',
          isActive: true,
          deletedAt: null,
        },
        select: { id: true, name: true, slug: true, brand: true },
        take: 5,
      }),
      prisma.product.findMany({
        where: {
          brand: { contains: query, mode: 'insensitive' },
          status: 'ACTIVE',
          isActive: true,
          deletedAt: null,
        },
        select: { brand: true },
        distinct: ['brand'],
        take: 3,
      }),
      prisma.category.findMany({
        where: {
          name: { contains: query, mode: 'insensitive' },
          isActive: true,
          deletedAt: null,
        },
        select: { id: true, name: true, slug: true },
        take: 3,
      }),
    ]);

    const suggestions = [
      ...products.map((p) => ({ type: 'product', text: p.name, slug: p.slug })),
      ...brands.map((b) => ({ type: 'brand', text: b.brand, slug: b.brand })),
      ...categories.map((c) => ({ type: 'category', text: c.name, slug: c.slug })),
    ];

    return { suggestions };
  }

  /**
   * GET /brands
   */
  static async getBrands() {
    const brands = await prisma.product.groupBy({
      by: ['brand'],
      where: { status: 'ACTIVE', isActive: true, deletedAt: null },
      _count: { _all: true },
      orderBy: { _count: { brand: 'desc' } },
    });

    return brands.map((b) => ({
      brand: b.brand,
      productCount: b._count._all,
    }));
  }
}
