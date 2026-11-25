/**
 * Mobile Data Mappers
 * Translates between BharatEcommerce API (paise, enums, ISO strings)
 * and React Native Mobile UI representations (rupees, formatted display).
 */

export const paiseToRupees = (paise) => {
  if (paise === null || paise === undefined || isNaN(paise)) return 0;
  const num = Number(paise);
  if (num < 0) return 0;
  return Math.round(num) / 100;
};

export const rupeesToPaise = (rupees) => {
  if (rupees === null || rupees === undefined || isNaN(rupees)) return 0;
  const num = Number(rupees);
  if (num < 0) return 0;
  return Math.round(num * 100);
};

export const calculateDiscountPercent = (mrpPaise, pricePaise) => {
  const mrp = Number(mrpPaise) || 0;
  const price = Number(pricePaise) || 0;
  if (mrp <= 0 || mrp <= price) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
};

export const getStockStatus = (stock) => {
  const count = Number(stock) || 0;
  if (count <= 0) return 'OUT_OF_STOCK';
  if (count <= 10) return 'LOW_STOCK';
  return 'IN_STOCK';
};

export const mapApiVariantToMobile = (v, defaultPricePaise, defaultMrpPaise) => {
  if (!v) return null;
  const pricePaise = v.pricePaise ?? v.price ?? defaultPricePaise;
  const mrpPaise = v.mrpPaise ?? v.mrp ?? defaultMrpPaise ?? pricePaise;
  const stock = Number(v.stock ?? 0);

  return {
    id: v.id,
    sku: v.sku || '',
    name: v.title || v.name || 'Standard',
    title: v.title || v.name || 'Standard',
    price: paiseToRupees(pricePaise),
    pricePaise,
    mrp: paiseToRupees(mrpPaise),
    mrpPaise,
    discountPercent: calculateDiscountPercent(mrpPaise, pricePaise),
    stock,
    inStock: stock > 0,
    stockStatus: getStockStatus(stock),
    attributes: v.attributes || {},
    color: v.attributes?.color || v.color || '',
    size: v.attributes?.size || v.size || '',
    image: v.imageUrl || v.image || '',
  };
};

export const mapApiProductToMobile = (p) => {
  if (!p) return null;

  const pricePaise = p.pricePaise ?? (typeof p.price === 'number' && p.price > 1000 ? p.price : (p.price || 0) * 100);
  const rawMrpPaise = p.mrpPaise ?? (typeof p.mrp === 'number' && p.mrp > 1000 ? p.mrp : (p.mrp || 0) * 100);
  const mrpPaise = rawMrpPaise || pricePaise;

  const price = paiseToRupees(pricePaise);
  const mrp = paiseToRupees(mrpPaise);
  const discountPercent = calculateDiscountPercent(mrpPaise, pricePaise);

  const rawImages = Array.isArray(p.images)
    ? p.images.map((img) => (typeof img === 'string' ? img : img.url || img.imageUrl || ''))
    : [];
  const primaryImage =
    p.mediumUrl ||
    p.imageUrl ||
    p.image ||
    rawImages[0] ||
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80';

  if (rawImages.length === 0 && primaryImage) {
    rawImages.push(primaryImage);
  }

  const stock = Number(p.stock ?? 0);
  const variants = Array.isArray(p.variants)
    ? p.variants.map((v) => mapApiVariantToMobile(v, pricePaise, mrpPaise)).filter(Boolean)
    : [];

  const rawSpecs = Array.isArray(p.specifications)
    ? p.specifications
    : typeof p.specifications === 'object' && p.specifications !== null
    ? Object.entries(p.specifications).map(([key, value]) => ({ key, value }))
    : [];

  return {
    id: p.id,
    sku: p.sku || '',
    title: p.title || p.name || 'Bharat Product',
    name: p.title || p.name || 'Bharat Product',
    brand: p.brand || 'BharatMart Select',
    description: p.description || '',
    price,
    pricePaise,
    mrp,
    mrpPaise,
    discount: discountPercent,
    discountPercent,
    rating: Number(p.ratingAvg || p.rating || 4.5),
    ratingCount: Number(p.ratingCount || p.reviewCount || p.reviewsCount || 0),
    reviewCount: Number(p.ratingCount || p.reviewCount || p.reviewsCount || 0),
    image: primaryImage,
    thumbnailUrl: p.thumbnailUrl || primaryImage,
    mediumUrl: p.mediumUrl || primaryImage,
    images: rawImages,
    stock,
    inStock: stock > 0,
    stockStatus: getStockStatus(stock),
    variants,
    specifications: rawSpecs,
    category: p.category?.name || (typeof p.category === 'string' ? p.category : ''),
    categoryId: p.category?.id || p.categoryId || '',
    subcategory: p.subcategory || '',
    isBestSeller: Boolean(p.isBestSeller),
    isFeatured: Boolean(p.isFeatured),
    isCodAvailable: p.isCodAvailable ?? true,
    isExpressAvailable: p.isExpressAvailable ?? true,
  };
};

export const mapApiCategoryToMobile = (c) => {
  if (!c) return null;
  const rawSubcats = Array.isArray(c.subcategories)
    ? c.subcategories.map((s) => (typeof s === 'string' ? s : s.name))
    : [];

  return {
    id: c.id,
    name: c.name,
    slug: c.slug || c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    imageUrl: c.imageUrl || c.image || 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=300',
    icon: c.icon || '',
    description: c.description || '',
    subcategories: rawSubcats,
    displayOrder: c.displayOrder ?? 1,
    isActive: c.isActive ?? true,
  };
};

export const mapApiHomeToMobile = (homeData) => {
  if (!homeData) return { sections: [], serverTime: new Date().toISOString() };

  const serverTime = homeData.serverTime || new Date().toISOString();
  const rawSections = Array.isArray(homeData.sections) ? homeData.sections : [];

  const sections = rawSections.map((sec) => {
    const config = sec.config || {};
    let mappedProducts = [];
    if (Array.isArray(sec.products)) {
      mappedProducts = sec.products.map(mapApiProductToMobile).filter(Boolean);
    } else if (Array.isArray(config.products)) {
      mappedProducts = config.products.map(mapApiProductToMobile).filter(Boolean);
    }

    let mappedBanners = [];
    if (Array.isArray(sec.banners)) {
      mappedBanners = sec.banners;
    } else if (Array.isArray(config.banners)) {
      mappedBanners = config.banners;
    }

    // Flash sale clock skew calculation
    let endsAt = sec.endsAt || config.endsAt || null;
    let remainingSeconds = 0;
    if (endsAt) {
      const serverMs = new Date(serverTime).getTime();
      const endMs = new Date(endsAt).getTime();
      remainingSeconds = Math.max(0, Math.floor((endMs - serverMs) / 1000));
    }

    return {
      id: sec.id,
      title: sec.title,
      subtitle: sec.subtitle || '',
      type: sec.type, // 'BANNER_CAROUSEL' | 'CATEGORY_ROW' | 'FLASH_SALE' | 'PRODUCT_GRID' | 'AD_STRIP' | 'FEATURED_COLLECTION'
      position: sec.position,
      isVisible: sec.isVisible ?? true,
      config,
      products: mappedProducts,
      banners: mappedBanners,
      endsAt,
      remainingSeconds,
    };
  });

  return {
    serverTime,
    sections: sections.filter((s) => s.isVisible),
  };
};
