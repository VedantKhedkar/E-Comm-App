/**
 * BharatEcommerce Admin API Data Mappers
 * 
 * Translates between backend REST API shapes (integer paise, Prisma enums, relational objects)
 * and frontend Admin UI state shapes (decimal rupees, Title Case status strings, flat form fields).
 */

/**
 * Currency conversion helpers
 */
export function paiseToRupees(paise) {
  if (paise === null || paise === undefined || isNaN(paise)) return 0;
  return Math.round(Number(paise) / 100);
}

export function rupeesToPaise(rupees) {
  if (rupees === null || rupees === undefined || isNaN(rupees)) return 0;
  return Math.round(Number(rupees) * 100);
}

/**
 * Status string converters
 */
export function apiStatusToUi(apiStatus, stock = 10) {
  if (stock === 0) return 'Out of Stock';
  if (stock <= 5 && stock > 0) return 'Low Stock';
  switch (apiStatus) {
    case 'ACTIVE':
      return 'Active';
    case 'DRAFT':
      return 'Draft';
    case 'ARCHIVED':
      return 'Archived';
    default:
      return 'Active';
  }
}

export function uiStatusToApi(uiStatus) {
  const norm = String(uiStatus || '').toLowerCase();
  if (norm === 'draft') return 'DRAFT';
  if (norm === 'archived') return 'ARCHIVED';
  return 'ACTIVE';
}

/**
 * PRODUCT MAPPERS
 */
export function mapProductFromApi(item) {
  if (!item) return null;
  const primaryImg = item.images?.find((img) => img.isThumbnail || img.isPrimary) || item.images?.[0];
  const stock = typeof item.stock === 'number' ? item.stock : 0;
  const mrp = paiseToRupees(item.mrpPaise);
  const price = paiseToRupees(item.pricePaise);
  const discount = mrp > 0 ? Math.round(((mrp - price) / mrp) * 100) : 0;

  return {
    id: item.id,
    sku: item.sku,
    title: item.name || '',
    name: item.name || '',
    brand: item.brand || '',
    category: item.category?.name || '',
    categoryId: item.categoryId || '',
    categorySlug: item.category?.slug || '',
    mrp,
    price,
    stock,
    status: apiStatusToUi(item.status, stock),
    rawStatus: item.status,
    isActive: Boolean(item.isActive),
    rating: item.rating || 0,
    reviewsCount: item.reviewCount || 0,
    reviewCount: item.reviewCount || 0,
    imageUrl: primaryImg?.url || '',
    images: (item.images || []).map((img, idx) => ({
      id: img.id || `img-${idx}`,
      url: img.url,
      isPrimary: Boolean(img.isPrimary || img.isThumbnail),
      displayOrder: img.displayOrder || idx,
    })),
    variants: (item.variants || []).map((v) => ({
      id: v.id,
      sku: v.sku,
      title: v.name,
      name: v.name,
      mrp: paiseToRupees(v.mrpPaise),
      price: paiseToRupees(v.pricePaise),
      stock: v.stock || 0,
      options: v.options || {},
    })),
    specifications: Array.isArray(item.specifications) ? item.specifications : [],
    gstRate: Number(item.gstRate || 0),
    hsnCode: item.hsnCode || '',
    taxSlabId: item.taxSlabId || null,
    metaTitle: item.metaTitle || '',
    metaDescription: item.metaDescription || '',
    metaKeywords: item.metaKeywords || '',
    isFeatured: Boolean(item.isFeatured),
    isBestSeller: Boolean(item.isBestSeller),
    isNewArrival: Boolean(item.isNewArrival),
    discountPercent: item.discountPercent ?? discount,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}

export function mapProductToApi(ui) {
  const mrpPaise = rupeesToPaise(ui.mrp);
  const pricePaise = rupeesToPaise(ui.price);

  const variants = Array.isArray(ui.variants) && ui.variants.length > 0
    ? ui.variants.map((v, i) => ({
        id: v.id && !v.id.startsWith('var_') && !v.id.startsWith('new_') ? v.id : undefined,
        sku: v.sku || `${ui.sku || 'SKU'}-${i + 1}`,
        name: v.title || v.name || `Variant ${i + 1}`,
        mrpPaise: rupeesToPaise(v.mrp || ui.mrp),
        pricePaise: rupeesToPaise(v.price || ui.price),
        stock: parseInt(v.stock, 10) || 0,
        options: v.options || {},
      }))
    : [
        {
          sku: ui.sku || `SKU-${Date.now()}`,
          name: 'Standard',
          mrpPaise,
          pricePaise,
          stock: parseInt(ui.stock, 10) || 0,
          options: {},
        },
      ];

  const images = Array.isArray(ui.images)
    ? ui.images.map((img, idx) => ({
        url: typeof img === 'string' ? img : img.url,
        isThumbnail: idx === 0 || Boolean(img.isPrimary || img.isThumbnail),
        displayOrder: idx,
      }))
    : ui.imageUrl
    ? [{ url: ui.imageUrl, isThumbnail: true, displayOrder: 0 }]
    : [];

  return {
    name: ui.title || ui.name || '',
    sku: (ui.sku || '').toUpperCase().trim(),
    slug: ui.slug || undefined,
    brand: ui.brand || '',
    description: ui.description || ui.title || ui.name || '',
    categoryId: ui.categoryId,
    mrpPaise,
    pricePaise,
    stock: parseInt(ui.stock, 10) || 0,
    gstRate: Number(ui.gstRate ?? 5),
    hsnCode: ui.hsnCode || '6109',
    taxSlabId: ui.taxSlabId || undefined,
    status: uiStatusToApi(ui.status),
    isFeatured: Boolean(ui.isFeatured),
    isBestSeller: Boolean(ui.isBestSeller),
    isNewArrival: Boolean(ui.isNewArrival),
    metaTitle: ui.metaTitle || '',
    metaDescription: ui.metaDescription || '',
    metaKeywords: ui.metaKeywords || '',
    specifications: Array.isArray(ui.specifications) ? ui.specifications : [],
    variants,
    images,
  };
}

/**
 * CATEGORY MAPPERS
 */
export function mapCategoryFromApi(c) {
  if (!c) return null;
  return {
    id: c.id,
    name: c.name,
    title: c.name,
    slug: c.slug,
    description: c.description || '',
    icon: c.icon || 'Folder',
    image: c.image || '',
    imageUrl: c.image || '',
    sortOrder: c.sortOrder || 0,
    displayOrder: c.sortOrder || 0,
    isActive: Boolean(c.isActive),
    status: c.isActive !== false ? 'Active' : 'Hidden',
    productCount: typeof c.productCount === 'number' ? c.productCount : (c._count?.products || 0),
    parentId: c.parentId || null,
    subcategories: (c.subcategories || []).map(mapCategoryFromApi),
    children: (c.subcategories || []).map(mapCategoryFromApi),
  };
}

export function mapCategoryToApi(ui) {
  return {
    name: ui.name || ui.title || '',
    slug: ui.slug || undefined,
    description: ui.description || '',
    icon: ui.icon || '',
    image: ui.image || ui.imageUrl || '',
    parentId: ui.parentId || undefined,
    sortOrder: Number(ui.sortOrder ?? ui.displayOrder ?? 0),
    isActive: ui.isActive !== false && ui.status !== 'Hidden' && ui.status !== 'Inactive',
  };
}

/**
 * BANNER MAPPERS
 */
function bannerPositionToType(position) {
  switch (position) {
    case 'HOME_HERO':
    case 'HERO':
      return 'Hero Carousel';
    case 'TOP_STRIP':
    case 'RIBBON':
      return 'Top Strip';
    case 'CATEGORY_HEADER':
    case 'CATEGORY':
      return 'Category Header';
    case 'POPUP':
      return 'Promo Popup';
    default:
      return 'Hero Carousel';
  }
}

export function mapBannerFromApi(b) {
  if (!b) return null;
  const statusStr = b.status === 'ACTIVE'
    ? 'Active'
    : (b.status === 'EXPIRED' ? 'Expired' : (b.status === 'DISABLED' || b.status === 'PAUSED' ? 'Inactive' : (b.status || (b.isActive ? 'Active' : 'Inactive'))));

  return {
    id: b.id,
    title: b.title,
    subtitle: b.subtitle || '',
    type: bannerPositionToType(b.position || b.placement),
    imageUrl: b.imageUrl || b.desktopImage || '',
    desktopImage: b.desktopImage || b.imageUrl || '',
    mobileImage: b.mobileImage || b.mobileImageUrl || b.imageUrl || '',
    targetType: b.targetType || 'CATEGORY',
    targetValue: b.targetValue || b.targetUrl || '',
    position: b.position || b.placement || 'HOME_HERO',
    placement: b.placement || b.position || 'HOME_HERO',
    priority: b.priority ?? b.sortOrder ?? 0,
    sortOrder: b.sortOrder ?? b.priority ?? 0,
    status: statusStr,
    isActive: Boolean(b.isActive && b.status !== 'DISABLED'),
    startsAt: b.startsAt,
    endsAt: b.endsAt,
  };
}

export function mapBannerToApi(ui) {
  let position = ui.position || ui.placement;
  if (!position) {
    if (ui.type === 'Hero Carousel') position = 'HOME_HERO';
    else if (ui.type === 'Top Strip') position = 'TOP_STRIP';
    else if (ui.type === 'Category Header') position = 'CATEGORY_HEADER';
    else position = 'HOME_HERO';
  }

  let status = ui.status;
  if (status === 'Active') status = 'ACTIVE';
  else if (status === 'Inactive') status = 'DISABLED';
  else if (status === 'Expired') status = 'EXPIRED';
  else if (!status) status = ui.isActive ? 'ACTIVE' : 'DISABLED';

  return {
    title: ui.title || '',
    subtitle: ui.subtitle || '',
    imageUrl: ui.imageUrl || ui.desktopImage || '',
    desktopImage: ui.desktopImage || ui.imageUrl || '',
    mobileImage: ui.mobileImage || ui.imageUrl || '',
    targetType: ui.targetType || 'CATEGORY',
    targetValue: ui.targetValue || ui.targetUrl || '',
    placement: position,
    position,
    sortOrder: Number(ui.sortOrder ?? ui.priority ?? 0),
    priority: Number(ui.priority ?? ui.sortOrder ?? 0),
    status,
    isActive: status === 'ACTIVE' || ui.isActive === true,
    startsAt: ui.startsAt ? new Date(ui.startsAt).toISOString() : undefined,
    endsAt: ui.endsAt ? new Date(ui.endsAt).toISOString() : undefined,
  };
}

/**
 * HOMEPAGE SECTION MAPPERS
 */
export function mapHomepageSectionFromApi(s) {
  if (!s) return null;
  return {
    id: s.id,
    type: s.type || s.sectionType,
    sectionType: s.sectionType || s.type,
    title: s.title || '',
    name: s.title || '',
    subtitle: s.subtitle || '',
    position: s.position ?? s.displayOrder ?? 0,
    displayOrder: s.displayOrder ?? s.position ?? 0,
    isVisible: Boolean(s.isVisible),
    active: Boolean(s.isVisible),
    config: s.config || s.metadata || {},
    metadata: s.metadata || s.config || {},
    data: s.data || {},
  };
}

export function mapHomepageSectionToApi(ui) {
  return {
    type: ui.type || ui.sectionType,
    sectionType: ui.sectionType || ui.type,
    title: ui.title || ui.name || null,
    name: ui.name || ui.title || null,
    subtitle: ui.subtitle || null,
    position: Number(ui.position ?? ui.displayOrder ?? 0),
    displayOrder: Number(ui.displayOrder ?? ui.position ?? 0),
    isVisible: ui.isVisible !== undefined ? Boolean(ui.isVisible) : (ui.active !== undefined ? Boolean(ui.active) : true),
    active: ui.active !== undefined ? Boolean(ui.active) : (ui.isVisible !== undefined ? Boolean(ui.isVisible) : true),
    config: ui.config || ui.metadata || {},
    metadata: ui.metadata || ui.config || {},
  };
}

/**
 * CAMPAIGN MAPPERS
 */
export function mapCampaignFromApi(camp) {
  if (!camp) return null;
  return {
    id: camp.id,
    name: camp.title || camp.name || '',
    title: camp.title || camp.name || '',
    slug: camp.slug,
    type: camp.type || 'FLASH_SALE',
    description: camp.description || '',
    bannerUrl: camp.bannerUrl || '',
    startsAt: camp.startsAt,
    endsAt: camp.endsAt,
    isActive: Boolean(camp.isActive),
    status: camp.isActive ? 'Active' : 'Expired',
    products: (camp.campaignProducts || []).map((cp) => ({
      id: cp.product?.id || cp.productId,
      title: cp.product?.name || '',
      price: cp.specialPricePaise ? paiseToRupees(cp.specialPricePaise) : paiseToRupees(cp.product?.pricePaise),
      originalPrice: paiseToRupees(cp.product?.mrpPaise),
      stock: cp.product?.stock || 0,
      imageUrl: cp.product?.images?.[0]?.url || '',
      specialPricePaise: cp.specialPricePaise,
    })),
  };
}

export function mapCampaignToApi(ui) {
  return {
    title: ui.title || ui.name || '',
    slug: ui.slug || undefined,
    type: ui.type || 'FLASH_SALE',
    description: ui.description || '',
    bannerUrl: ui.bannerUrl || '',
    startsAt: ui.startsAt ? new Date(ui.startsAt).toISOString() : new Date().toISOString(),
    endsAt: ui.endsAt ? new Date(ui.endsAt).toISOString() : undefined,
    isActive: ui.isActive !== false && ui.status !== 'Expired',
    productIds: Array.isArray(ui.products) ? ui.products.map((p) => p.id) : undefined,
  };
}

/**
 * COUPON MAPPERS
 */
export function mapCouponFromApi(item) {
  if (!item) return null;
  const isPercentage = item.discountType === 'PERCENTAGE';
  const val = isPercentage
    ? Number(item.discountValue || 0)
    : paiseToRupees(item.discountValuePaise || 0);

  return {
    id: item.id,
    code: item.code || '',
    description: item.description || '',
    type: (item.discountType || 'PERCENTAGE').toLowerCase(),
    discountType: item.discountType || 'PERCENTAGE',
    value: val,
    maxDiscount: paiseToRupees(item.maxDiscountPaise),
    minOrderValue: paiseToRupees(item.minOrderValuePaise),
    usageLimit: item.totalUsageLimit || item.usageLimit || 0,
    perUserLimit: item.perUserLimit || 1,
    firstOrderOnly: Boolean(item.firstOrderOnly),
    usedCount: item.usedCount || 0,
    validFrom: item.validFrom ? new Date(item.validFrom).toISOString().slice(0, 10) : '',
    validUntil: item.validTo ? new Date(item.validTo).toISOString().slice(0, 10) : '',
    validTo: item.validTo ? new Date(item.validTo).toISOString().slice(0, 10) : '',
    status: item.isActive ? 'Active' : 'Inactive',
    isActive: Boolean(item.isActive),
    terms: item.terms || '',
    categoryIds: (item.categories || []).map((c) => c.categoryId),
    productIds: (item.products || []).map((p) => p.productId),
  };
}

export function mapCouponToApi(ui) {
  const normType = String(ui.type || ui.discountType || 'PERCENTAGE').toUpperCase();
  const isPercent = normType === 'PERCENTAGE';

  return {
    code: String(ui.code || '').trim().toUpperCase(),
    description: ui.description?.trim() || 'Promotional coupon',
    discountType: normType,
    discountValue: isPercent ? Number(ui.value) : undefined,
    discountValuePaise: !isPercent && normType !== 'FREE_DELIVERY' ? rupeesToPaise(ui.value) : undefined,
    maxDiscountPaise: ui.maxDiscount ? rupeesToPaise(ui.maxDiscount) : undefined,
    minOrderValuePaise: ui.minOrderValue ? rupeesToPaise(ui.minOrderValue) : 0,
    totalUsageLimit: ui.usageLimit ? Number(ui.usageLimit) : undefined,
    perUserLimit: ui.perUserLimit ? Number(ui.perUserLimit) : 1,
    firstOrderOnly: Boolean(ui.firstOrderOnly),
    validFrom: ui.validFrom ? new Date(ui.validFrom).toISOString() : new Date().toISOString(),
    validTo: ui.validUntil || ui.validTo
      ? new Date(`${ui.validUntil || ui.validTo}T23:59:59Z`).toISOString()
      : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
    terms: ui.terms || undefined,
    categoryIds: Array.isArray(ui.categoryIds) ? ui.categoryIds : undefined,
    productIds: Array.isArray(ui.productIds) ? ui.productIds : undefined,
  };
}
