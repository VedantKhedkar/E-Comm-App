import { prisma } from '../../db/prisma.js';

export async function listCoupons({
  page = 1,
  limit = 20,
  search = '',
  status = 'all',
  type = 'all',
}) {
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const pageSize = Math.max(1, Math.min(100, parseInt(limit, 10) || 20));
  const skip = (pageNum - 1) * pageSize;

  const where = {
    deletedAt: null,
  };

  if (search && search.trim()) {
    const term = search.trim();
    where.OR = [
      { code: { contains: term, mode: 'insensitive' } },
      { description: { contains: term, mode: 'insensitive' } },
    ];
  }

  const now = new Date();
  if (status === 'active') {
    where.isActive = true;
    where.validTo = { gte: now };
    where.validFrom = { lte: now };
  } else if (status === 'inactive') {
    where.isActive = false;
  } else if (status === 'expired') {
    where.validTo = { lt: now };
  } else if (status === 'scheduled') {
    where.validFrom = { gt: now };
  }

  if (type && type !== 'all') {
    where.discountType = type.toUpperCase();
  }

  const [total, coupons] = await Promise.all([
    prisma.coupon.count({ where }),
    prisma.coupon.findMany({
      where,
      skip,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: {
        applicableCategories: { include: { category: true } },
        applicableProducts: { include: { product: true } },
        _count: { select: { usages: true } },
      },
    }),
  ]);

  const items = coupons.map((c) => {
    let computedStatus = 'Active';
    if (!c.isActive) computedStatus = 'Disabled';
    else if (c.validTo < now) computedStatus = 'Expired';
    else if (c.validFrom > now) computedStatus = 'Scheduled';

    return {
      id: c.id,
      code: c.code,
      description: c.description,
      terms: c.terms,
      discountType: c.discountType,
      discountValue: c.discountValue,
      minOrderPaise: c.minOrderPaise,
      maxDiscountPaise: c.maxDiscountPaise,
      validFrom: c.validFrom,
      validTo: c.validTo,
      usageLimit: c.usageLimit,
      perUserLimit: c.perUserLimit,
      firstOrderOnly: c.firstOrderOnly,
      timesUsed: c.timesUsed,
      redemptionsCount: c._count.usages,
      isActive: c.isActive,
      status: computedStatus,
      applicableCategories: c.applicableCategories.map((ac) => ({
        id: ac.category.id,
        name: ac.category.name,
      })),
      applicableProducts: c.applicableProducts.map((ap) => ({
        id: ap.product.id,
        name: ap.product.name,
      })),
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
    };
  });

  return {
    items,
    pagination: {
      page: pageNum,
      limit: pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  };
}

export async function getCouponById(id) {
  const coupon = await prisma.coupon.findUnique({
    where: { id },
    include: {
      applicableCategories: { include: { category: true } },
      applicableProducts: { include: { product: true } },
      _count: { select: { usages: true } },
    },
  });

  if (!coupon || coupon.deletedAt) {
    throw { status: 404, message: 'Coupon not found' };
  }

  return coupon;
}

export async function createCoupon(data, actor, meta = {}) {
  const existing = await prisma.coupon.findFirst({
    where: {
      code: { equals: data.code, mode: 'insensitive' },
      deletedAt: null,
    },
  });

  if (existing) {
    throw { status: 409, message: `Coupon with code "${data.code}" already exists` };
  }

  const { categoryIds = [], productIds = [], ...couponData } = data;

  const coupon = await prisma.coupon.create({
    data: {
      ...couponData,
      applicableCategories: {
        create: categoryIds.map((cid) => ({ categoryId: cid })),
      },
      applicableProducts: {
        create: productIds.map((pid) => ({ productId: pid })),
      },
    },
    include: {
      applicableCategories: true,
      applicableProducts: true,
    },
  });

  // Write Audit Log
  await prisma.auditLog.create({
    data: {
      actorId: actor.id,
      actorName: actor.name,
      actorEmail: actor.email,
      action: 'COUPON_CREATED',
      module: 'coupons',
      ipAddress: meta.ipAddress || '127.0.0.1',
      userAgent: meta.userAgent || null,
      details: {
        couponId: coupon.id,
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
      },
    },
  });

  return coupon;
}

export async function updateCoupon(id, data, actor, meta = {}) {
  const coupon = await getCouponById(id);

  if (data.code && data.code !== coupon.code) {
    const existing = await prisma.coupon.findFirst({
      where: {
        code: { equals: data.code, mode: 'insensitive' },
        id: { not: id },
        deletedAt: null,
      },
    });
    if (existing) {
      throw { status: 409, message: `Coupon with code "${data.code}" already exists` };
    }
  }

  const { categoryIds, productIds, ...updateFields } = data;

  // Transaction for relations
  const updated = await prisma.$transaction(async (tx) => {
    if (Array.isArray(categoryIds)) {
      await tx.couponCategory.deleteMany({ where: { couponId: id } });
      if (categoryIds.length > 0) {
        await tx.couponCategory.createMany({
          data: categoryIds.map((cid) => ({ couponId: id, categoryId: cid })),
        });
      }
    }

    if (Array.isArray(productIds)) {
      await tx.couponProduct.deleteMany({ where: { couponId: id } });
      if (productIds.length > 0) {
        await tx.couponProduct.createMany({
          data: productIds.map((pid) => ({ couponId: id, productId: pid })),
        });
      }
    }

    return tx.coupon.update({
      where: { id },
      data: updateFields,
      include: {
        applicableCategories: { include: { category: true } },
        applicableProducts: { include: { product: true } },
      },
    });
  });

  // Write Audit Log
  await prisma.auditLog.create({
    data: {
      actorId: actor.id,
      actorName: actor.name,
      actorEmail: actor.email,
      action: 'COUPON_UPDATED',
      module: 'coupons',
      ipAddress: meta.ipAddress || '127.0.0.1',
      userAgent: meta.userAgent || null,
      details: {
        couponId: id,
        updatedFields: Object.keys(data),
      },
    },
  });

  return updated;
}

export async function toggleCouponStatus(id, isActive, actor, meta = {}) {
  const coupon = await getCouponById(id);

  const updated = await prisma.coupon.update({
    where: { id },
    data: { isActive },
  });

  await prisma.auditLog.create({
    data: {
      actorId: actor.id,
      actorName: actor.name,
      actorEmail: actor.email,
      action: isActive ? 'COUPON_ACTIVATED' : 'COUPON_DEACTIVATED',
      module: 'coupons',
      ipAddress: meta.ipAddress || '127.0.0.1',
      userAgent: meta.userAgent || null,
      details: { couponId: id, code: coupon.code, isActive },
    },
  });

  return updated;
}

export async function duplicateCoupon(id, actor, meta = {}) {
  const original = await prisma.coupon.findUnique({
    where: { id },
    include: {
      applicableCategories: true,
      applicableProducts: true,
    },
  });

  if (!original || original.deletedAt) {
    throw { status: 404, message: 'Source coupon not found' };
  }

  // Generate unique code with _COPY suffix
  let newCode = `${original.code}_COPY`.toUpperCase();
  let counter = 1;
  while (await prisma.coupon.findFirst({ where: { code: newCode, deletedAt: null } })) {
    counter++;
    newCode = `${original.code}_COPY${counter}`.toUpperCase();
  }

  const duplicated = await prisma.coupon.create({
    data: {
      code: newCode,
      description: original.description,
      terms: original.terms,
      discountType: original.discountType,
      discountValue: original.discountValue,
      minOrderPaise: original.minOrderPaise,
      maxDiscountPaise: original.maxDiscountPaise,
      validFrom: new Date(),
      validTo: original.validTo,
      usageLimit: original.usageLimit,
      perUserLimit: original.perUserLimit,
      firstOrderOnly: original.firstOrderOnly,
      isActive: false, // Inactive by default for safety
      timesUsed: 0,
      applicableCategories: {
        create: original.applicableCategories.map((ac) => ({ categoryId: ac.categoryId })),
      },
      applicableProducts: {
        create: original.applicableProducts.map((ap) => ({ productId: ap.productId })),
      },
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: actor.id,
      actorName: actor.name,
      actorEmail: actor.email,
      action: 'COUPON_DUPLICATED',
      module: 'coupons',
      ipAddress: meta.ipAddress || '127.0.0.1',
      userAgent: meta.userAgent || null,
      details: {
        originalId: id,
        newCouponId: duplicated.id,
        newCode: duplicated.code,
      },
    },
  });

  return duplicated;
}

export async function deleteCoupon(id, actor, meta = {}) {
  const coupon = await prisma.coupon.findUnique({
    where: { id },
    include: {
      _count: { select: { usages: true, orders: true } },
    },
  });

  if (!coupon || coupon.deletedAt) {
    throw { status: 404, message: 'Coupon not found' };
  }

  const wasUsed = coupon.timesUsed > 0 || coupon._count.usages > 0 || coupon._count.orders > 0;

  if (wasUsed) {
    // Soft delete to protect financial order audit integrity
    await prisma.coupon.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        isActive: false,
      },
    });
  } else {
    // Hard delete if never used
    await prisma.couponCategory.deleteMany({ where: { couponId: id } });
    await prisma.couponProduct.deleteMany({ where: { couponId: id } });
    await prisma.coupon.delete({ where: { id } });
  }

  await prisma.auditLog.create({
    data: {
      actorId: actor.id,
      actorName: actor.name,
      actorEmail: actor.email,
      action: wasUsed ? 'COUPON_SOFT_DELETED' : 'COUPON_HARD_DELETED',
      module: 'coupons',
      ipAddress: meta.ipAddress || '127.0.0.1',
      userAgent: meta.userAgent || null,
      details: {
        couponId: id,
        code: coupon.code,
        wasUsed,
      },
    },
  });

  return { message: 'Coupon deleted successfully', softDeleted: wasUsed };
}

export async function getCouponStats() {
  const now = new Date();
  const [total, active, expired, totalRedemptions, discountSum] = await Promise.all([
    prisma.coupon.count({ where: { deletedAt: null } }),
    prisma.coupon.count({ where: { isActive: true, deletedAt: null, validTo: { gte: now } } }),
    prisma.coupon.count({ where: { validTo: { lt: now }, deletedAt: null } }),
    prisma.couponUsage.count(),
    prisma.couponUsage.aggregate({
      _sum: { discountAppliedPaise: true },
    }),
  ]);

  return {
    totalCoupons: total,
    activeCoupons: active,
    expiredCoupons: expired,
    totalRedemptions,
    totalDiscountGivenPaise: discountSum._sum.discountAppliedPaise || 0,
  };
}

export async function getCouponRedemptions(couponId, { page = 1, limit = 20 } = {}) {
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const pageSize = Math.max(1, Math.min(100, parseInt(limit, 10) || 20));
  const skip = (pageNum - 1) * pageSize;

  const [total, usages] = await Promise.all([
    prisma.couponUsage.count({ where: { couponId } }),
    prisma.couponUsage.findMany({
      where: { couponId },
      skip,
      take: pageSize,
      orderBy: { usedAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true } },
        order: { select: { id: true, orderNumber: true, subtotalPaise: true, status: true } },
      },
    }),
  ]);

  return {
    redemptions: usages.map((u) => ({
      id: u.id,
      userId: u.user.id,
      userName: u.user.name,
      userEmail: u.user.email,
      userPhone: u.user.phone,
      orderId: u.order.id,
      orderNumber: u.order.orderNumber,
      orderSubtotalPaise: u.order.subtotalPaise,
      discountAppliedPaise: u.discountAppliedPaise,
      usedAt: u.usedAt,
    })),
    pagination: {
      page: pageNum,
      limit: pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  };
}
