import { prisma } from '../../db/prisma.js';

export async function recalculateProductRating(productId) {
  if (!productId) return;

  const agg = await prisma.review.aggregate({
    where: { productId, status: 'APPROVED' },
    _avg: { rating: true },
    _count: { id: true },
  });

  const avgRating = agg._avg.rating ? Number(agg._avg.rating.toFixed(2)) : 0;
  const reviewCount = agg._count.id || 0;

  await prisma.product.update({
    where: { id: productId },
    data: {
      rating: avgRating,
      reviewCount,
    },
  });

  return { avgRating, reviewCount };
}

export async function getReviewEligibility(customerId, productId) {
  if (!customerId || !productId) {
    return { eligible: false };
  }

  const orderItem = await prisma.orderItem.findFirst({
    where: {
      productId,
      review: { is: null },
      order: {
        customerId,
        status: 'DELIVERED',
      },
    },
    include: {
      order: {
        select: {
          id: true,
          orderNumber: true,
          deliveredAt: true,
          updatedAt: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  if (!orderItem) {
    return { eligible: false };
  }

  return {
    eligible: true,
    orderItemId: orderItem.id,
    orderId: orderItem.orderId,
    orderNumber: orderItem.order?.orderNumber || null,
    deliveredAt: orderItem.order?.deliveredAt || orderItem.order?.updatedAt || null,
    productId: orderItem.productId,
    productName: orderItem.titleSnapshot || null,
    productImage: orderItem.imageSnapshot || null,
  };
}

export async function createReview(customerId, data) {
  const { orderItemId, rating, title, comment, images = [] } = data;

  const numRating = Number(rating);
  if (numRating < 1 || numRating > 5 || isNaN(numRating)) {
    const err = new Error('Rating must be an integer between 1 and 5');
    err.statusCode = 400;
    throw err;
  }

  if (images.length > 5) {
    const err = new Error('Maximum of 5 photos per review');
    err.statusCode = 400;
    throw err;
  }

  // 1. Verify customer delivered order contains orderItemId
  const orderItem = await prisma.orderItem.findFirst({
    where: {
      id: orderItemId,
      order: {
        customerId,
        status: 'DELIVERED',
      },
    },
    include: { order: true },
  });

  if (!orderItem) {
    const err = new Error('You can only review items from completed and delivered orders');
    err.statusCode = 403;
    throw err;
  }

  // 2. Check 1 review per customer per order item
  const existing = await prisma.review.findFirst({
    where: { customerId, orderItemId },
  });

  if (existing) {
    const err = new Error('You have already reviewed this item');
    err.statusCode = 409;
    throw err;
  }

  const review = await prisma.review.create({
    data: {
      customerId,
      orderItemId,
      productId: orderItem.productId,
      rating: numRating,
      title: title || '',
      comment: comment || '',
      photoUrls: Array.isArray(images) ? images : [],
      isVerifiedPurchase: true,
      status: 'APPROVED', // Default active for verified purchasers
      isFeatured: false,
      helpfulVotes: 0,
    },
  });

  // Recalculate product rating
  await recalculateProductRating(orderItem.productId);

  return review;
}

export async function getProductReviews(productId, params = {}) {
  const { page = 1, limit = 10, sort = 'recent', rating, hasPhotos, verifiedOnly } = params;
  const skip = (Number(page) - 1) * Number(limit);

  const where = {
    productId,
    status: 'APPROVED',
  };

  if (rating) where.rating = Number(rating);
  if (hasPhotos === 'true' || hasPhotos === true) {
    where.photoUrls = { not: null };
  }
  if (verifiedOnly === 'true' || verifiedOnly === true) {
    where.isVerifiedPurchase = true;
  }

  let orderBy = { createdAt: 'desc' };
  if (sort === 'highest') orderBy = { rating: 'desc' };
  if (sort === 'lowest') orderBy = { rating: 'asc' };
  if (sort === 'helpful') orderBy = { helpfulVotes: 'desc' };

  const [reviews, total, allApproved] = await Promise.all([
    prisma.review.findMany({
      where,
      skip,
      take: Number(limit),
      orderBy,
      include: {
        customer: { select: { id: true, name: true } },
      },
    }),
    prisma.review.count({ where }),
    prisma.review.findMany({
      where: { productId, status: 'APPROVED' },
      select: { rating: true },
    }),
  ]);

  // Compute rating breakdown
  const breakdown = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let sum = 0;
  allApproved.forEach((r) => {
    if (breakdown[r.rating] !== undefined) breakdown[r.rating]++;
    sum += r.rating;
  });

  const averageRating = allApproved.length > 0 ? Number((sum / allApproved.length).toFixed(1)) : 0;

  return {
    reviews,
    total,
    page: Number(page),
    limit: Number(limit),
    summary: {
      averageRating,
      totalCount: allApproved.length,
      breakdown,
    },
  };
}

export async function voteReviewHelpful(reviewId, userId) {
  const review = await prisma.review.findUnique({ where: { id: reviewId } });
  if (!review) {
    const err = new Error('Review not found');
    err.statusCode = 404;
    throw err;
  }

  // Check if user already voted
  const existingVote = await prisma.reviewVote.findUnique({
    where: {
      reviewId_userId: { reviewId, userId },
    },
  });

  if (existingVote) {
    const err = new Error('You have already marked this review as helpful');
    err.statusCode = 400;
    throw err;
  }

  await prisma.reviewVote.create({
    data: { reviewId, userId },
  });

  const updated = await prisma.review.update({
    where: { id: reviewId },
    data: { helpfulVotes: { increment: 1 } },
  });

  return { helpfulVotes: updated.helpfulVotes };
}

export async function listAdminReviews(params = {}) {
  const { page = 1, limit = 20, status, isApproved, rating, isFeatured, search } = params;
  const skip = (Number(page) - 1) * Number(limit);
  const where = {};

  if (status) {
    where.status = status;
  } else if (isApproved !== undefined) {
    where.status = (isApproved === 'true' || isApproved === true) ? 'APPROVED' : 'REJECTED';
  }
  if (rating) where.rating = Number(rating);
  if (isFeatured !== undefined) where.isFeatured = isFeatured === 'true' || isFeatured === true;
  if (search) {
    where.OR = [
      { product: { name: { contains: search, mode: 'insensitive' } } },
      { customer: { name: { contains: search, mode: 'insensitive' } } },
      { title: { contains: search, mode: 'insensitive' } },
      { comment: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      where,
      skip,
      take: Number(limit),
      orderBy: { createdAt: 'desc' },
      include: {
        product: { select: { id: true, name: true, slug: true, images: true } },
        customer: { select: { id: true, name: true, email: true } },
      },
    }),
    prisma.review.count({ where }),
  ]);

  return { reviews, total, page: Number(page), limit: Number(limit) };
}

export async function moderateReview(id, staffUser, data) {
  const { status, isApproved, isFeatured, adminReply } = data;

  const review = await prisma.review.findUnique({ where: { id } });
  if (!review) {
    const err = new Error('Review not found');
    err.statusCode = 404;
    throw err;
  }

  const updates = {};
  if (status) {
    updates.status = status;
  } else if (isApproved !== undefined) {
    updates.status = isApproved ? 'APPROVED' : 'REJECTED';
  }
  if (isFeatured !== undefined) updates.isFeatured = Boolean(isFeatured);

  if (adminReply !== undefined) {
    updates.adminReply = adminReply;
    updates.repliedAt = new Date();
    updates.repliedById = staffUser.id;
  }

  const updated = await prisma.review.update({
    where: { id },
    data: updates,
  });

  // Always recalculate product rating if status changed
  if (updates.status) {
    await recalculateProductRating(review.productId);
  }

  return updated;
}
