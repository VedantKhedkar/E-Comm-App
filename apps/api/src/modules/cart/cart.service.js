import { prisma } from '../../db/prisma.js';
import { calculatePricing, evaluateCouponEligibility } from '../pricing/pricing.service.js';

export const MAX_LINE_QUANTITY = 10;

/**
 * Ensures user has a Cart record in DB.
 */
export async function getOrCreateCart(userId) {
  return prisma.cart.upsert({
    where: { userId },
    update: {},
    create: { userId },
    include: { coupon: true },
  });
}

/**
 * Retrieves full cart with line items, product info, pricing breakdown, and warnings.
 */
export async function getCartWithDetails(userId, { deliveryZone = null, isExpress = false } = {}) {
  const startMs = Date.now();
  const [cart, rawItems, orderCount] = await Promise.all([
    getOrCreateCart(userId),
    prisma.cartItem.findMany({
      where: { userId },
      include: {
        variant: {
          select: {
            id: true,
            sku: true,
            name: true,
            pricePaise: true,
            mrpPaise: true,
            stock: true,
            product: {
              select: {
                id: true,
                name: true,
                slug: true,
                brand: true,
                categoryId: true,
                gstRate: true,
                category: { select: { id: true, name: true } },
                images: {
                  orderBy: { displayOrder: 'asc' },
                  take: 1,
                  select: { url: true },
                },
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.order.count({ where: { customerId: userId } }),
  ]);

  const warnings = [];
  const activeItems = [];
  const savedForLaterItems = [];

  for (const item of rawItems) {
    if (!item.variant || !item.variant.product) {
      continue;
    }

    const { variant } = item;
    const { product } = variant;
    const stockAvailable = variant.stock;

    // Check stock status
    let adjustedQuantity = item.quantity;
    if (stockAvailable <= 0) {
      warnings.push({
        type: 'OUT_OF_STOCK',
        itemId: item.id,
        variantId: variant.id,
        productId: product.id,
        productName: product.name,
        message: `"${product.name}" is currently out of stock.`,
      });
    } else if (item.quantity > stockAvailable) {
      adjustedQuantity = stockAvailable;
      warnings.push({
        type: 'QUANTITY_ADJUSTED',
        itemId: item.id,
        variantId: variant.id,
        productId: product.id,
        productName: product.name,
        message: `Quantity for "${product.name}" was reduced from ${item.quantity} to available stock (${stockAvailable}).`,
      });
      // Synchronize adjusted quantity
      await prisma.cartItem.update({
        where: { id: item.id },
        data: { quantity: adjustedQuantity },
      });
    }

    // Check price change
    if (item.addedPricePaise && item.addedPricePaise !== variant.pricePaise) {
      warnings.push({
        type: 'PRICE_CHANGED',
        itemId: item.id,
        variantId: variant.id,
        productId: product.id,
        productName: product.name,
        oldPricePaise: item.addedPricePaise,
        newPricePaise: variant.pricePaise,
        message: `Price for "${product.name}" changed from ₹${(item.addedPricePaise / 100).toFixed(2)} to ₹${(variant.pricePaise / 100).toFixed(2)}.`,
      });
    }

    const itemDto = {
      id: item.id,
      variantId: variant.id,
      variantName: variant.name,
      variantSku: variant.sku,
      productId: product.id,
      productName: product.name,
      productSlug: product.slug,
      brand: product.brand,
      categoryId: product.categoryId,
      categoryName: product.category?.name,
      pricePaise: variant.pricePaise,
      mrpPaise: variant.mrpPaise,
      addedPricePaise: item.addedPricePaise || variant.pricePaise,
      gstRate: parseFloat(product.gstRate) || 0,
      quantity: adjustedQuantity,
      stock: stockAvailable,
      isOutOfStock: stockAvailable <= 0,
      thumbnailUrl: product.images?.[0]?.url || null,
      savedForLater: item.savedForLater,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    };

    if (item.savedForLater) {
      savedForLaterItems.push(itemDto);
    } else {
      activeItems.push(itemDto);
    }
  }

  // Get user order count for coupon evaluation (already fetched in parallel above)
  const userContext = { id: userId, orderCount };

  // Calculate pricing for active items
  const pricingLines = activeItems
    .filter((it) => !it.isOutOfStock)
    .map((it) => ({
      variantId: it.variantId,
      productId: it.productId,
      categoryId: it.categoryId,
      quantity: it.quantity,
      pricePaise: it.pricePaise,
      mrpPaise: it.mrpPaise,
      gstRate: it.gstRate,
    }));

  let userCouponUsageCount = 0;
  if (cart.couponId) {
    userCouponUsageCount = await prisma.couponUsage.count({
      where: { couponId: cart.couponId, userId },
    });
  }

  let pricing = calculatePricing({
    lines: pricingLines,
    coupon: cart.coupon,
    deliveryZone,
    isExpress,
    user: userContext,
    userCouponUsageCount,
  });

  // If applied coupon became invalid after item adjustments, automatically remove it
  if (cart.coupon && (!pricing.coupon || !pricing.coupon.applied)) {
    const invalidReason = pricing.coupon?.message || 'Coupon requirements are no longer met.';
    warnings.push({
      type: 'COUPON_REMOVED',
      code: cart.coupon.code,
      message: `Coupon "${cart.coupon.code}" was removed: ${invalidReason}`,
    });

    await prisma.cart.update({
      where: { id: cart.id },
      data: { couponId: null },
    });

    // Recalculate without coupon
    pricing = calculatePricing({
      lines: pricingLines,
      coupon: null,
      deliveryZone,
      isExpress,
      user: userContext,
    });
  }

  return {
    cartId: cart.id,
    userId,
    items: activeItems,
    savedForLaterItems,
    summary: pricing.summary,
    appliedCoupon: pricing.coupon?.applied ? pricing.coupon : null,
    warnings,
  };
}

/**
 * Adds an item to the cart (or updates existing line quantity).
 */
export async function addItem(userId, { variantId, quantity = 1 }) {
  const qty = parseInt(quantity, 10);
  if (!variantId) {
    throw { status: 400, message: 'variantId is required' };
  }
  if (isNaN(qty) || qty < 1) {
    throw { status: 400, message: 'Quantity must be at least 1' };
  }

  const variant = await prisma.productVariant.findUnique({
    where: { id: variantId },
    include: { product: true },
  });

  if (!variant || !variant.product || variant.product.deletedAt) {
    throw { status: 404, message: 'Product variant not found' };
  }

  if (variant.stock <= 0) {
    throw { status: 400, message: 'This product variant is out of stock' };
  }

  const cart = await getOrCreateCart(userId);

  // Check existing line
  const existingItem = await prisma.cartItem.findUnique({
    where: {
      userId_variantId: {
        userId,
        variantId,
      },
    },
  });

  let targetQuantity = qty;
  if (existingItem) {
    targetQuantity = existingItem.savedForLater ? qty : existingItem.quantity + qty;
  }

  if (targetQuantity > MAX_LINE_QUANTITY) {
    throw {
      status: 400,
      message: `Maximum allowed quantity per product is ${MAX_LINE_QUANTITY}`,
    };
  }

  if (targetQuantity > variant.stock) {
    throw {
      status: 400,
      message: `Only ${variant.stock} units currently available in stock`,
    };
  }

  await prisma.cartItem.upsert({
    where: {
      userId_variantId: {
        userId,
        variantId,
      },
    },
    update: {
      quantity: targetQuantity,
      savedForLater: false,
      cartId: cart.id,
      addedPricePaise: existingItem?.addedPricePaise || variant.pricePaise,
    },
    create: {
      userId,
      cartId: cart.id,
      productId: variant.productId,
      variantId,
      quantity: targetQuantity,
      addedPricePaise: variant.pricePaise,
      savedForLater: false,
    },
  });

  if (process.env.NODE_ENV !== 'test') {
    console.log(`[cart] updateItem user=${userId} item=${itemId} qty=${qty} (${Date.now() - startMs}ms)`);
  }
  return getCartWithDetails(userId);
}

/**
 * Updates item quantity.
 */
export async function updateItem(userId, itemId, { quantity }) {
  const startMs = Date.now();
  const qty = parseInt(quantity, 10);
  if (isNaN(qty) || qty < 1) {
    throw { status: 400, message: 'Quantity must be at least 1' };
  }

  const item = await prisma.cartItem.findFirst({
    where: { id: itemId, userId },
    include: { variant: true },
  });

  if (!item) {
    throw { status: 404, message: 'Cart item not found' };
  }

  if (qty > MAX_LINE_QUANTITY) {
    throw {
      status: 400,
      message: `Maximum allowed quantity per product is ${MAX_LINE_QUANTITY}`,
    };
  }

  if (qty > item.variant.stock) {
    throw {
      status: 400,
      message: `Only ${item.variant.stock} units available in stock`,
    };
  }

  await prisma.cartItem.update({
    where: { id: itemId },
    data: { quantity: qty },
  });

  if (process.env.NODE_ENV !== 'test') {
    console.log(`[cart] updateItem user=${userId} item=${itemId} qty=${qty} (${Date.now() - startMs}ms)`);
  }
  return getCartWithDetails(userId);
}

/**
 * Removes an item from the cart.
 */
export async function removeItem(userId, itemId) {
  const item = await prisma.cartItem.findFirst({
    where: { id: itemId, userId },
  });

  if (!item) {
    throw { status: 404, message: 'Cart item not found' };
  }

  await prisma.cartItem.delete({
    where: { id: itemId },
  });

  if (process.env.NODE_ENV !== 'test') {
    console.log(`[cart] updateItem user=${userId} item=${itemId} qty=${qty} (${Date.now() - startMs}ms)`);
  }
  return getCartWithDetails(userId);
}

/**
 * Clears active items from cart.
 */
export async function clearCart(userId) {
  await prisma.cartItem.deleteMany({
    where: { userId, savedForLater: false },
  });

  await prisma.cart.update({
    where: { userId },
    data: { couponId: null },
  });

  if (process.env.NODE_ENV !== 'test') {
    console.log(`[cart] updateItem user=${userId} item=${itemId} qty=${qty} (${Date.now() - startMs}ms)`);
  }
  return getCartWithDetails(userId);
}

/**
 * Moves an item to Save for Later.
 */
export async function saveForLater(userId, itemId) {
  const item = await prisma.cartItem.findFirst({
    where: { id: itemId, userId },
  });

  if (!item) {
    throw { status: 404, message: 'Cart item not found' };
  }

  await prisma.cartItem.update({
    where: { id: itemId },
    data: { savedForLater: true },
  });

  if (process.env.NODE_ENV !== 'test') {
    console.log(`[cart] updateItem user=${userId} item=${itemId} qty=${qty} (${Date.now() - startMs}ms)`);
  }
  return getCartWithDetails(userId);
}

/**
 * Moves an item back to active cart.
 */
export async function moveToCart(userId, itemId) {
  const item = await prisma.cartItem.findFirst({
    where: { id: itemId, userId },
    include: { variant: true },
  });

  if (!item) {
    throw { status: 404, message: 'Cart item not found' };
  }

  if (item.variant.stock <= 0) {
    throw { status: 400, message: 'Product is currently out of stock' };
  }

  const targetQty = Math.min(item.quantity, item.variant.stock, MAX_LINE_QUANTITY);

  await prisma.cartItem.update({
    where: { id: itemId },
    data: { savedForLater: false, quantity: targetQty },
  });

  if (process.env.NODE_ENV !== 'test') {
    console.log(`[cart] updateItem user=${userId} item=${itemId} qty=${qty} (${Date.now() - startMs}ms)`);
  }
  return getCartWithDetails(userId);
}

/**
 * Merges guest cart items into the server cart upon login/register.
 */
export async function mergeGuestCart(userId, guestItems = []) {
  if (!Array.isArray(guestItems) || guestItems.length === 0) {
    return getCartWithDetails(userId);
  }

  const cart = await getOrCreateCart(userId);
  const skippedItems = [];

  for (const guestItem of guestItems) {
    const { variantId, quantity } = guestItem;
    const qty = parseInt(quantity, 10);
    if (!variantId || isNaN(qty) || qty < 1) {
      skippedItems.push({ variantId, reason: 'INVALID_DATA' });
      continue;
    }

    const variant = await prisma.productVariant.findUnique({
      where: { id: variantId },
      include: { product: true },
    });

    if (!variant || !variant.product || variant.product.deletedAt || !variant.product.isActive) {
      skippedItems.push({ variantId, reason: 'UNAVAILABLE' });
      continue;
    }

    if (variant.stock <= 0) {
      skippedItems.push({ variantId, reason: 'OUT_OF_STOCK' });
      continue;
    }

    const existing = await prisma.cartItem.findUnique({
      where: {
        userId_variantId: {
          userId,
          variantId,
        },
      },
    });

    const existingQty = existing && !existing.savedForLater ? existing.quantity : 0;
    const mergedQty = Math.min(MAX_LINE_QUANTITY, variant.stock, existingQty + qty);

    await prisma.cartItem.upsert({
      where: {
        userId_variantId: {
          userId,
          variantId,
        },
      },
      update: {
        quantity: mergedQty,
        savedForLater: false,
        cartId: cart.id,
      },
      create: {
        userId,
        cartId: cart.id,
        productId: variant.productId,
        variantId,
        quantity: mergedQty,
        savedForLater: false,
      },
    });
  }

  const result = await getCartWithDetails(userId);
  return { ...result, skippedItems };
}

/**
 * Applies a promotional coupon to the cart.
 */
export async function applyCoupon(userId, code) {
  if (!code || typeof code !== 'string') {
    throw { status: 400, message: 'Coupon code is required' };
  }

  const normalizedCode = code.trim().toUpperCase();

  const coupon = await prisma.coupon.findUnique({
    where: { code: normalizedCode },
    include: {
      applicableCategories: true,
      applicableProducts: true,
    },
  });

  if (!coupon || !coupon.isActive || coupon.deletedAt) {
    throw { status: 400, message: 'Invalid or expired coupon code' };
  }

  const cart = await getOrCreateCart(userId);
  const cartDetails = await getCartWithDetails(userId);

  if (cartDetails.items.length === 0) {
    throw { status: 400, message: 'Cannot apply coupon to an empty cart' };
  }

  const userUsageCount = await prisma.couponUsage.count({
    where: { couponId: coupon.id, userId },
  });

  const orderCount = await prisma.order.count({ where: { customerId: userId } });

  const eligibility = evaluateCouponEligibility({
    coupon,
    subtotalPaise: cartDetails.summary.subtotalPaise,
    lines: cartDetails.items.filter((i) => !i.isOutOfStock),
    user: { id: userId, orderCount },
    userUsageCount,
  });

  if (!eligibility.eligible) {
    throw {
      status: 400,
      code: eligibility.reason,
      message: eligibility.message,
      amountNeededPaise: eligibility.amountNeededPaise,
    };
  }

  await prisma.cart.update({
    where: { id: cart.id },
    data: { couponId: coupon.id },
  });

  if (process.env.NODE_ENV !== 'test') {
    console.log(`[cart] updateItem user=${userId} item=${itemId} qty=${qty} (${Date.now() - startMs}ms)`);
  }
  return getCartWithDetails(userId);
}

/**
 * Removes the applied coupon from the cart.
 */
export async function removeCoupon(userId) {
  const cart = await getOrCreateCart(userId);

  await prisma.cart.update({
    where: { id: cart.id },
    data: { couponId: null },
  });

  if (process.env.NODE_ENV !== 'test') {
    console.log(`[cart] updateItem user=${userId} item=${itemId} qty=${qty} (${Date.now() - startMs}ms)`);
  }
  return getCartWithDetails(userId);
}

/**
 * Lists all active coupons evaluated for the current cart.
 */
export async function getAvailableCoupons(userId) {
  const cartDetails = await getCartWithDetails(userId);
  const now = new Date();

  const coupons = await prisma.coupon.findMany({
    where: {
      isActive: true,
      deletedAt: null,
      validFrom: { lte: now },
      validTo: { gte: now },
    },
    include: {
      applicableCategories: { include: { category: true } },
      applicableProducts: { include: { product: true } },
    },
    orderBy: { discountValue: 'desc' },
  });

  const orderCount = await prisma.order.count({ where: { customerId: userId } });
  const userContext = { id: userId, orderCount };

  const evaluated = await Promise.all(
    coupons.map(async (cpn) => {
      const userUsageCount = await prisma.couponUsage.count({
        where: { couponId: cpn.id, userId },
      });

      const eligibility = evaluateCouponEligibility({
        coupon: cpn,
        subtotalPaise: cartDetails.summary.subtotalPaise,
        lines: cartDetails.items.filter((i) => !i.isOutOfStock),
        user: userContext,
        userUsageCount,
        now,
      });

      return {
        id: cpn.id,
        code: cpn.code,
        description: cpn.description,
        terms: cpn.terms,
        discountType: cpn.discountType,
        discountValue: cpn.discountValue,
        minOrderPaise: cpn.minOrderPaise,
        maxDiscountPaise: cpn.maxDiscountPaise,
        validTo: cpn.validTo,
        eligible: eligibility.eligible,
        reason: eligibility.reason || null,
        message: eligibility.message || null,
        amountNeededPaise: eligibility.amountNeededPaise || 0,
        isApplied: cartDetails.appliedCoupon?.code === cpn.code,
      };
    })
  );

  return {
    coupons: evaluated,
    cartSubtotalPaise: cartDetails.summary.subtotalPaise,
  };
}
