import { prisma } from '../../db/prisma.js';

let publicInfoCache = null;
let publicInfoCacheTime = 0;

export async function getPublicInfo() {
  const now = Date.now();
  if (publicInfoCache && now - publicInfoCacheTime < 60000) {
    return publicInfoCache;
  }

  const settings = await prisma.storeSettings.findMany({
    where: {
      category: { in: ['general', 'support', 'store'] },
    },
  });

  const map = {};
  settings.forEach((s) => {
    map[s.key] = typeof s.value === 'string' ? s.value : JSON.stringify(s.value);
  });

  const info = {
    storeName: map['store_name'] || 'BharatEcommerce',
    tagline: map['store_tagline'] || 'Artisan Direct, Made in India',
    supportPhone: map['support_phone'] || '+91 98765 43210',
    supportEmail: map['support_email'] || 'support@bharatecommerce.in',
    supportHours: map['support_hours'] || 'Mon - Sat: 9:00 AM - 8:00 PM IST',
    address: map['store_address'] || 'BKC, Bandra East, Mumbai, Maharashtra 400051',
    currency: 'INR',
    currencySymbol: '₹',
    returnWindowDays: Number(map['return_window_days'] || 7),
  };

  publicInfoCache = info;
  publicInfoCacheTime = now;
  return info;
}

export async function getActiveReasons(type) {
  const where = { isActive: true };
  if (type) {
    where.type = String(type).toUpperCase();
  }
  return await prisma.reasonOption.findMany({
    where,
    orderBy: { sortOrder: 'asc' },
  });
}

export async function getAdminSettings() {
  const settings = await prisma.storeSettings.findMany({
    orderBy: [{ category: 'asc' }, { key: 'asc' }],
  });
  return settings;
}

export async function updateAdminSettings(settingsArray) {
  publicInfoCache = null;
  const updates = [];
  for (const item of settingsArray) {
    if (item.key) {
      updates.push(
        prisma.storeSettings.upsert({
          where: { key: item.key },
          update: {
            value: item.value,
            description: item.description,
            category: item.category || item.group || 'general',
          },
          create: {
            key: item.key,
            value: item.value,
            description: item.description || '',
            category: item.category || item.group || 'general',
          },
        })
      );
    }
  }
  await prisma.$transaction(updates);
  return await getAdminSettings();
}

export async function getTaxShippingConfig() {
  const [taxSlabs, deliveryZones] = await Promise.all([
    prisma.taxSlab.findMany({ orderBy: { ratePercent: 'asc' } }),
    prisma.deliveryZone.findMany({ orderBy: { name: 'asc' } }),
  ]);
  return { taxSlabs, deliveryZones };
}

export async function updateTaxSlab(id, data) {
  return await prisma.taxSlab.update({
    where: { id },
    data: {
      name: data.name,
      ratePercent: data.ratePercent !== undefined ? Number(data.ratePercent) : undefined,
      hsnCode: data.hsnCode,
      description: data.description,
      isDefault: data.isDefault,
      isActive: data.isActive,
    },
  });
}

export async function createDeliveryZone(data) {
  return await prisma.deliveryZone.create({
    data: {
      name: data.name,
      pincodes: Array.isArray(data.pincodes) ? data.pincodes : [],
      baseRatePaise: Number(data.baseRatePaise || 0),
      freeAbovePaise: data.freeAbovePaise !== undefined ? Number(data.freeAbovePaise) : null,
      codAvailable: data.codAvailable !== undefined ? Boolean(data.codAvailable) : true,
      estimatedDays: data.estimatedDays || '3-5 days',
      isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
    },
  });
}

export async function updateDeliveryZone(id, data) {
  return await prisma.deliveryZone.update({
    where: { id },
    data: {
      name: data.name,
      pincodes: Array.isArray(data.pincodes) ? data.pincodes : undefined,
      baseRatePaise: data.baseRatePaise !== undefined ? Number(data.baseRatePaise) : undefined,
      freeAbovePaise: data.freeAbovePaise !== undefined ? (data.freeAbovePaise === null ? null : Number(data.freeAbovePaise)) : undefined,
      codAvailable: data.codAvailable !== undefined ? Boolean(data.codAvailable) : undefined,
      estimatedDays: data.estimatedDays,
      isActive: data.isActive !== undefined ? Boolean(data.isActive) : undefined,
    },
  });
}

export async function deleteDeliveryZone(id) {
  return await prisma.deliveryZone.delete({ where: { id } });
}

export async function listAllReasons() {
  return await prisma.reasonOption.findMany({
    orderBy: [{ type: 'asc' }, { sortOrder: 'asc' }],
  });
}

export async function createReason(data) {
  return await prisma.reasonOption.create({
    data: {
      type: data.type.toUpperCase(),
      label: data.label,
      code: data.code.toUpperCase(),
      sortOrder: Number(data.sortOrder || 0),
      isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
    },
  });
}

export async function updateReason(id, data) {
  return await prisma.reasonOption.update({
    where: { id },
    data: {
      label: data.label,
      code: data.code ? data.code.toUpperCase() : undefined,
      sortOrder: data.sortOrder !== undefined ? Number(data.sortOrder) : undefined,
      isActive: data.isActive !== undefined ? Boolean(data.isActive) : undefined,
    },
  });
}
