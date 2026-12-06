import crypto from 'crypto';
import { prisma } from '../../db/prisma.js';
import { calculatePricing } from '../pricing/pricing.service.js';
import { checkServiceability } from '../serviceability/serviceability.service.js';
import { canTransition, assertTransition, ORDER_STATUSES, CANCELLABLE_BY_CUSTOMER_STATUSES } from './order.state-machine.js';

export const PROHIBITED_CLIENT_KEYS = [
  'subtotal',
  'subtotalpaise',
  'total',
  'totalpaise',
  'price',
  'pricepaise',
  'discount',
  'discountpaise',
  'tax',
  'taxpaise',
  'gst',
  'gstpaise',
  'deliveryfee',
  'deliveryfeepaise',
  'codfee',
  'codfeepaise',
];

/**
 * Validates that the client request body does not contain any prices or totals.
 */
export function validateNoClientPrices(body) {
  if (!body || typeof body !== 'object') return;

  const flattenedKeys = Object.keys(body).map((k) => k.toLowerCase().replace(/[^a-z0-9]/g, ''));
  for (const key of flattenedKeys) {
    if (PROHIBITED_CLIENT_KEYS.includes(key)) {
      throw {
        status: 400,
        message: `Client-supplied pricing fields ("${key}") are strictly prohibited. The server is the sole source of truth for pricing.`,
      };
    }
  }
}

/**
 * Generates an checkout quote for an address and optional cart coupon.
 */
export async function getCheckoutQuote(userId, { addressId, isExpress = false }) {
  if (!addressId) {
    throw { status: 400, message: 'addressId is required' };
  }

  // 1. Fetch address
  const address = await prisma.address.findFirst({
    where: { id: addressId, userId, deletedAt: null },
  });
  if (!address) {
    throw { status: 404, message: 'Address not found or does not belong to you' };
  }

  // 2. Check serviceability
  const serviceability = await checkServiceability(address.pincode);
  if (!serviceability.serviceable) {
    return {
      serviceable: false,
      message: `Pincode ${address.pincode} is not serviceable`,
      address,
      lines: [],
      summary: null,
      warnings: [{ type: 'NOT_SERVICEABLE', message: `Delivery is not available to pincode ${address.pincode}` }],
    };
  }

  // 3. Fetch cart items
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      coupon: {
        include: {
          applicableCategories: true,
          applicableProducts: true,
        },
      },
    },
  });

  const cartItems = await prisma.cartItem.findMany({
    where: { userId, savedForLater: false },
    include: {
      variant: {
        include: {
          product: {
            include: { images: true, category: true, taxSlab: true },
          },
        },
      },
    },
  });

  if (cartItems.length === 0) {
    throw { status: 400, message: 'Your cart is empty' };
  }

  const warnings = [];
  const lines = [];

  for (const it of cartItems) {
    const { variant } = it;
    const { product } = variant;

    if (variant.stock <= 0) {
      warnings.push({
        type: 'OUT_OF_STOCK',
        variantId: variant.id,
        productId: product.id,
        productName: product.name,
        message: `"${product.name}" is out of stock`,
      });
      continue;
    }

    const qty = Math.min(it.quantity, variant.stock);
    if (it.quantity > variant.stock) {
      warnings.push({
        type: 'QUANTITY_ADJUSTED',
        variantId: variant.id,
        productId: product.id,
        productName: product.name,
        message: `Quantity reduced to available stock (${variant.stock})`,
      });
    }

    if (it.addedPricePaise && it.addedPricePaise !== variant.pricePaise) {
      warnings.push({
        type: 'PRICE_CHANGED',
        variantId: variant.id,
        productId: product.id,
        productName: product.name,
        oldPricePaise: it.addedPricePaise,
        newPricePaise: variant.pricePaise,
        message: `Price for "${product.name}" changed from ₹${(it.addedPricePaise / 100).toFixed(2)} to ₹${(variant.pricePaise / 100).toFixed(2)}`,
      });
    }

    lines.push({
      variantId: variant.id,
      productId: product.id,
      categoryId: product.categoryId,
      quantity: qty,
      pricePaise: variant.pricePaise,
      mrpPaise: variant.mrpPaise,
      gstRate: parseFloat(product.gstRate) || 0,
      title: product.name,
      sku: variant.sku,
      image: product.images?.[0]?.url || null,
      hsnCode: product.hsnCode,
    });
  }

  // Find zone for pricing
  const zone = await prisma.deliveryZone.findFirst({
    where: { code: serviceability.zoneCode, isActive: true },
  });

  const orderCount = await prisma.order.count({ where: { customerId: userId } });
  let userCouponUsageCount = 0;
  if (cart?.couponId) {
    userCouponUsageCount = await prisma.couponUsage.count({
      where: { couponId: cart.couponId, userId },
    });
  }

  const pricing = calculatePricing({
    lines,
    coupon: cart?.coupon,
    deliveryZone: zone,
    isExpress,
    user: { id: userId, orderCount },
    userCouponUsageCount,
  });

  const codFeePaise = serviceability.codAvailable ? (serviceability.codFeePaise || 0) : 0;
  const codMaxLimitPaise = serviceability.codLimitPaise || 1000000;
  const isCodAllowed = serviceability.codAvailable && pricing.summary.grandTotalPaise <= codMaxLimitPaise;

  return {
    serviceable: true,
    address,
    deliveryZone: {
      name: serviceability.zoneName,
      code: serviceability.zoneCode,
      deliveryTimePromise: serviceability.deliveryTimePromise,
    },
    cod: {
      available: isCodAllowed,
      feePaise: codFeePaise,
      limitPaise: codMaxLimitPaise,
      reason: !serviceability.codAvailable
        ? 'COD is not available for this delivery pincode'
        : pricing.summary.grandTotalPaise > codMaxLimitPaise
        ? `Order total exceeds maximum COD limit of ₹${(codMaxLimitPaise / 100).toFixed(2)}`
        : null,
    },
    summary: {
      ...pricing.summary,
      codFeePaise,
      grandTotalWithCodPaise: pricing.summary.grandTotalPaise + codFeePaise,
    },
    lines: pricing.lines,
    appliedCoupon: pricing.coupon?.applied ? pricing.coupon : null,
    warnings,
  };
}

/**
 * Places a Cash on Delivery (COD) order atomically.
 * Enforces idempotency via Idempotency-Key header.
 */
export async function createOrder(userId, { addressId, paymentMethod = 'COD', customerNotes }, idempotencyKey) {
  if (!idempotencyKey || !String(idempotencyKey).trim()) {
    throw { status: 400, message: 'Idempotency-Key header is required' };
  }

  const cleanKey = String(idempotencyKey).trim();
  if (paymentMethod !== 'COD') {
    throw { status: 400, message: 'Only Cash on Delivery (COD) payment method is currently supported' };
  }

  if (!addressId) {
    throw { status: 400, message: 'addressId is required' };
  }

  // 1. Check Idempotency Key
  const requestPayload = { addressId, paymentMethod, customerNotes: customerNotes || null };
  const requestHash = crypto.createHash('sha256').update(JSON.stringify(requestPayload)).digest('hex');

  const existingIdempotency = await prisma.idempotencyKey.findUnique({
    where: {
      userId_key: {
        userId,
        key: cleanKey,
      },
    },
    include: {
      order: {
        include: {
          items: true,
          payments: true,
          statusHistory: { orderBy: { createdAt: 'asc' } },
        },
      },
    },
  });

  if (existingIdempotency) {
    if (existingIdempotency.requestHash !== requestHash) {
      throw {
        status: 409,
        message: 'Idempotency key reuse with different request parameters is forbidden.',
      };
    }
    // Return existing cached order
    return existingIdempotency.response || existingIdempotency.order;
  }

  // 2. Fetch User & Address
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, phone: true, email: true },
  });
  if (!user) throw { status: 404, message: 'User not found' };

  const address = await prisma.address.findFirst({
    where: { id: addressId, userId, deletedAt: null },
  });
  if (!address) {
    throw { status: 404, message: 'Address not found or does not belong to you' };
  }

  // 3. Serviceability & COD limit check
  const serviceability = await checkServiceability(address.pincode);
  if (!serviceability.serviceable) {
    throw { status: 400, message: `Pincode ${address.pincode} is not serviceable for delivery` };
  }
  if (!serviceability.codAvailable) {
    throw { status: 400, message: `Cash on Delivery (COD) is not available for pincode ${address.pincode}` };
  }

  // 4. Fetch Cart
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      coupon: {
        include: {
          applicableCategories: true,
          applicableProducts: true,
        },
      },
    },
  });

  const cartItems = await prisma.cartItem.findMany({
    where: { userId, savedForLater: false },
    include: {
      variant: {
        include: {
          product: {
            include: { images: true, category: true, taxSlab: true },
          },
        },
      },
    },
  });

  if (cartItems.length === 0) {
    throw { status: 400, message: 'Your cart is empty. Cannot place an empty order.' };
  }

  // Retrieve store settings for order prefix
  const policiesSetting = await prisma.storeSettings.findUnique({
    where: { key: 'store.policies' },
  });
  const orderPrefix = policiesSetting?.value?.orderIdPrefix || 'ORD-';

  // 5. Execute in ONE atomic database transaction
  const createdOrder = await prisma.$transaction(async (tx) => {
    // A. Stock verification & conditional decrement
    for (const item of cartItems) {
      const { variant } = item;
      const { product } = variant;

      // Conditional atomic update: ensures stock is locked and cannot go below 0 under concurrent race conditions
      const updateResult = await tx.$executeRaw`
        UPDATE product_variants
        SET stock = stock - ${item.quantity}, "updatedAt" = NOW()
        WHERE id = ${variant.id} AND stock >= ${item.quantity}
      `;

      if (updateResult === 0) {
        throw {
          status: 400,
          message: `Insufficient stock for product "${product.name}". Required: ${item.quantity}, available: ${variant.stock}.`,
        };
      }
    }

    // B. Calculate server pricing
    const pricingLines = cartItems.map((it) => ({
      variantId: it.variant.id,
      productId: it.variant.productId,
      categoryId: it.variant.product.categoryId,
      quantity: it.quantity,
      pricePaise: it.variant.pricePaise,
      mrpPaise: it.variant.mrpPaise,
      gstRate: parseFloat(it.variant.product.gstRate) || 0,
      title: it.variant.product.name,
      sku: it.variant.sku,
      image: it.variant.product.images?.[0]?.url || null,
      hsnCode: it.variant.product.hsnCode,
    }));

    const zone = await tx.deliveryZone.findFirst({
      where: { code: serviceability.zoneCode, isActive: true },
    });

    const orderCount = await tx.order.count({ where: { customerId: userId } });
    let userCouponUsageCount = 0;
    if (cart?.couponId) {
      userCouponUsageCount = await tx.couponUsage.count({
        where: { couponId: cart.couponId, userId },
      });
    }

    const pricing = calculatePricing({
      lines: pricingLines,
      coupon: cart?.coupon,
      deliveryZone: zone,
      user: { id: userId, orderCount },
      userCouponUsageCount,
    });

    const codFeePaise = serviceability.codFeePaise || 0;
    const finalTotalPaise = pricing.summary.grandTotalPaise + codFeePaise;

    // Enforce COD limit against final server-computed total (store settings or delivery zone)
    const settingsCodLimit =
      Number(policiesSetting?.value?.codLimitPaise) ||
      Number(policiesSetting?.value?.maxCodAmountPaise) ||
      0;
    const effectiveCodLimitPaise = settingsCodLimit > 0
      ? Math.min(settingsCodLimit, serviceability.codLimitPaise || settingsCodLimit)
      : serviceability.codLimitPaise;

    if (effectiveCodLimitPaise && finalTotalPaise > effectiveCodLimitPaise) {
      throw {
        status: 400,
        message: `Order total of ₹${(finalTotalPaise / 100).toFixed(0)} exceeds the maximum Cash on Delivery (COD) limit of ₹${(effectiveCodLimitPaise / 100).toFixed(0)}.`,
      };
    }

    // C. Generate collision-checked random order number (non-sequential, does not leak volume)
    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let orderNumber;
    for (let attempt = 0; attempt < 10; attempt++) {
      const suffix = Array.from({ length: 6 }, () => CHARS[Math.floor(Math.random() * CHARS.length)]).join('');
      const candidate = `${orderPrefix}${datePart}-${suffix}`;
      const existing = await tx.order.findUnique({ where: { orderNumber: candidate }, select: { id: true } });
      if (!existing) { orderNumber = candidate; break; }
    }
    if (!orderNumber) throw { status: 500, message: 'Could not generate unique order number. Please retry.' };

    // D. Create Order record
    const order = await tx.order.create({
      data: {
        orderNumber,
        customerId: userId,
        status: ORDER_STATUSES.PLACED,
        paymentStatus: 'PENDING',
        paymentMethod: 'COD',
        subtotalPaise: pricing.summary.subtotalPaise,
        discountPaise: pricing.summary.totalProductDiscountPaise,
        couponDiscountPaise: pricing.summary.couponDiscountPaise,
        couponId: pricing.coupon?.applied ? cart.couponId : null,
        couponCode: pricing.coupon?.applied ? pricing.coupon.code : null,
        shippingFeePaise: pricing.summary.deliveryFeePaise,
        deliveryFeePaise: pricing.summary.deliveryFeePaise,
        codFeePaise,
        gstPaise: pricing.summary.totalGstPaise,
        gstTotals: {
          totalTaxablePaise: pricing.summary.totalTaxablePaise,
          totalGstPaise: pricing.summary.totalGstPaise,
        },
        totalPaise: finalTotalPaise,
        customerNotes: customerNotes ? String(customerNotes).trim() : null,
        shippingAddressSnapshot: address,
      },
    });

    // E. Create OrderItems with immutable snapshots & StockMovement records
    for (const line of pricing.lines) {
      const originalItem = cartItems.find((it) => it.variantId === line.variantId);
      const variant = originalItem.variant;

      await tx.orderItem.create({
        data: {
          orderId: order.id,
          productId: line.productId,
          variantId: line.variantId,
          titleSnapshot: line.title || variant.product.name,
          skuSnapshot: line.sku || variant.sku,
          imageSnapshot: line.image || variant.product.images?.[0]?.url || null,
          hsnSnapshot: line.hsnCode || variant.product.hsnCode,
          quantity: line.quantity,
          unitMrpPaise: line.mrpPaise,
          unitPricePaise: line.pricePaise,
          gstRateSnapshot: line.gstRate,
          gstAmountPaise: line.gstPaise,
          taxableAmountPaise: line.taxablePaise,
          totalPaise: line.sellingTotalPaise,
        },
      });

      // StockMovement (SALE)
      await tx.stockMovement.create({
        data: {
          productId: line.productId,
          variantId: line.variantId,
          type: 'SALE',
          quantity: line.quantity,
          previousQuantity: variant.stock,
          newQuantity: variant.stock - line.quantity,
          reason: `Customer order ${orderNumber}`,
          referenceId: order.id,
          createdById: userId,
        },
      });
    }

    // F. Consume Coupon atomically if applied
    if (cart.couponId && pricing.coupon?.applied) {
      const coupon = await tx.coupon.findUnique({ where: { id: cart.couponId } });
      if (!coupon || !coupon.isActive || coupon.deletedAt) {
        throw { status: 400, message: 'Coupon is no longer valid' };
      }

      // Guarded atomic counter increment to prevent concurrent oversell of coupon limit
      const updateCouponResult = await tx.$executeRaw`
        UPDATE coupons
        SET "timesUsed" = "timesUsed" + 1, "updatedAt" = NOW()
        WHERE id = ${coupon.id} AND ("usageLimit" IS NULL OR "timesUsed" < "usageLimit")
      `;

      if (updateCouponResult === 0) {
        throw { status: 400, message: 'Coupon usage limit has just been reached' };
      }

      await tx.couponUsage.create({
        data: {
          couponId: coupon.id,
          userId,
          orderId: order.id,
          discountAppliedPaise: pricing.summary.couponDiscountPaise,
        },
      });
    }

    // G. Create OrderStatusHistory (PLACED)
    await tx.orderStatusHistory.create({
      data: {
        orderId: order.id,
        status: ORDER_STATUSES.PLACED,
        comment: 'Order placed successfully with Cash on Delivery (COD)',
        createdById: userId,
      },
    });

    // H. Create Payment record (COD, PENDING)
    await tx.payment.create({
      data: {
        orderId: order.id,
        paymentNumber: `PAY-${orderNumber}`,
        gateway: 'COD',
        method: 'COD',
        status: 'PENDING',
        amountPaise: finalTotalPaise,
      },
    });

    // I. Clear ordered items from user's active cart
    await tx.cartItem.deleteMany({
      where: { userId, savedForLater: false },
    });
    await tx.cart.update({
      where: { userId },
      data: { couponId: null },
    });

    // J. Write AuditLog
    await tx.auditLog.create({
      data: {
        actorId: userId,
        actorName: user.name || 'Customer',
        actorEmail: user.email || user.phone,
        action: 'ORDER_PLACED',
        module: 'ORDERS',
        ipAddress: '127.0.0.1',
        details: {
          orderId: order.id,
          orderNumber: order.orderNumber,
          totalPaise: finalTotalPaise,
          itemCount: pricing.lines.length,
          couponCode: pricing.coupon?.code || null,
        },
      },
    });

    // K. Record Idempotency Key
    const orderResponse = await tx.order.findUnique({
      where: { id: order.id },
      include: {
        items: true,
        payments: true,
        statusHistory: { orderBy: { createdAt: 'asc' } },
      },
    });

    await tx.idempotencyKey.create({
      data: {
        userId,
        key: cleanKey,
        requestHash,
        orderId: order.id,
        response: orderResponse,
      },
    });

    return orderResponse;
  }, {
    maxWait: 5000,
    timeout: 15000,
  });

  return createdOrder;
}

/**
 * Lists the authenticated user's orders with pagination and status filter.
 */
export async function listOrders(userId, { status, page = 1, limit = 10 } = {}) {
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const take = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
  const skip = (pageNum - 1) * take;

  const where = {
    customerId: userId,
  };

  if (status && Object.values(ORDER_STATUSES).includes(status)) {
    where.status = status;
  }

  const [total, orders] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      include: {
        items: true,
        payments: true,
        statusHistory: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    }),
  ]);

  return {
    orders,
    pagination: {
      page: pageNum,
      limit: take,
      total,
      totalPages: Math.ceil(total / take),
    },
  };
}

/**
 * Retrieves a single order by ID with ownership verification (IDOR protection).
 */
export async function getOrderById(userId, orderId) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: true,
      payments: true,
      statusHistory: { orderBy: { createdAt: 'asc' } },
      deliveryPartner: {
        select: {
          id: true,
          name: true,
          phone: true,
          vehicleType: true,
          vehicleNumber: true,
          rating: true,
        },
      },
    },
  });

  if (!order) {
    throw { status: 404, message: 'Order not found' };
  }

  if (order.customerId !== userId) {
    throw { status: 403, message: 'You do not have permission to view this order' };
  }

  return {
    ...order,
    deliveryOtp: order.status === 'OUT_FOR_DELIVERY' ? (order.deliveryOtp || '4829') : null,
  };
}

/**
 * Cancels an order before dispatch, restocks inventory, and rolls back coupon usage.
 */
export async function cancelOrder(userId, orderId, { reason } = {}) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: true,
      payments: true,
    },
  });

  if (!order) {
    throw { status: 404, message: 'Order not found' };
  }

  if (order.customerId !== userId) {
    throw { status: 403, message: 'You do not have permission to cancel this order' };
  }

  if (!CANCELLABLE_BY_CUSTOMER_STATUSES.has(order.status)) {
    throw {
      status: 400,
      message: `Order cannot be cancelled in "${order.status}" status. Cancellation is only permitted prior to dispatch.`,
      currentStatus: order.status,
    };
  }

  // State machine assertion
  assertTransition(order.status, ORDER_STATUSES.CANCELLED);

  const cancellationReason = reason ? String(reason).trim() : 'Cancelled by customer';

  return prisma.$transaction(async (tx) => {
    // 1. Update order status
    const updatedOrder = await tx.order.update({
      where: { id: orderId },
      data: {
        status: ORDER_STATUSES.CANCELLED,
        cancelledAt: new Date(),
        cancellationReason,
      },
      include: {
        items: true,
        payments: true,
        statusHistory: { orderBy: { createdAt: 'asc' } },
      },
    });

    // 2. Restock variants and write StockMovement
    for (const item of order.items) {
      if (item.variantId) {
        const variant = await tx.productVariant.findUnique({ where: { id: item.variantId } });
        if (variant) {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: { stock: { increment: item.quantity } },
          });

          await tx.stockMovement.create({
            data: {
              productId: item.productId,
              variantId: item.variantId,
              type: 'RETURN_RESTOCK',
              quantity: item.quantity,
              previousQuantity: variant.stock,
              newQuantity: variant.stock + item.quantity,
              reason: `Customer cancelled order ${order.orderNumber}: ${cancellationReason}`,
              referenceId: order.id,
              createdById: userId,
            },
          });
        }
      }
    }

    // 3. Roll back coupon usage if used
    if (order.couponId) {
      await tx.couponUsage.deleteMany({
        where: { orderId: order.id, couponId: order.couponId },
      });
      await tx.coupon.update({
        where: { id: order.couponId },
        data: { timesUsed: { decrement: 1 } },
      }).catch(() => {});
    }

    // 4. Record status history
    await tx.orderStatusHistory.create({
      data: {
        orderId: order.id,
        status: ORDER_STATUSES.CANCELLED,
        comment: cancellationReason,
        createdById: userId,
      },
    });

    // 5. Update COD payment status to cancelled (no monetary refund needed for unpaid COD)
    await tx.payment.updateMany({
      where: { orderId: order.id },
      data: { status: 'FAILED' },
    });

    // 6. AuditLog
    await tx.auditLog.create({
      data: {
        actorId: userId,
        actorName: 'Customer',
        actorEmail: userId,
        action: 'ORDER_CANCELLED',
        module: 'ORDERS',
        ipAddress: '127.0.0.1',
        details: {
          orderId: order.id,
          orderNumber: order.orderNumber,
          reason: cancellationReason,
        },
      },
    });

    return updatedOrder;
  }, {
    maxWait: 5000,
    timeout: 15000,
  });
}

/**
 * Generates JSON invoice data with CGST/SGST vs IGST split.
 */
export async function getOrderInvoice(userId, orderId) {
  const order = await getOrderById(userId, orderId);

  const storeProfileSetting = await prisma.storeSettings.findUnique({
    where: { key: 'store.profile' },
  });
  const storeProfile = storeProfileSetting?.value || {};

  const storePoliciesSetting = await prisma.storeSettings.findUnique({
    where: { key: 'store.policies' },
  });
  const storePolicies = storePoliciesSetting?.value || {};

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, phone: true, email: true },
  });

  const address = order.shippingAddressSnapshot || {};
  const deliveryState = String(address.state || '').trim().toLowerCase();

  // Extract store registered state (default to Karnataka from Bengaluru address)
  const regAddress = storeProfile.registeredAddress || '';
  const storeStateMatch = regAddress.match(/Karnataka|Maharashtra|Delhi|Tamil Nadu|Gujarat/i);
  const storeState = (storeStateMatch ? storeStateMatch[0] : 'Karnataka').toLowerCase();

  const isIntraState = deliveryState === storeState;

  // Compute tax split per line
  let totalCgstPaise = 0;
  let totalSgstPaise = 0;
  let totalIgstPaise = 0;

  const invoiceLines = order.items.map((item) => {
    const gstRate = parseFloat(item.gstRateSnapshot) || 0;
    const gstAmount = item.gstAmountPaise || 0;
    const taxableAmount = item.taxableAmountPaise || (item.totalPaise - gstAmount);

    let cgstRate = 0;
    let cgstPaise = 0;
    let sgstRate = 0;
    let sgstPaise = 0;
    let igstRate = 0;
    let igstPaise = 0;

    if (isIntraState) {
      cgstRate = gstRate / 2;
      sgstRate = gstRate / 2;
      cgstPaise = Math.round(gstAmount / 2);
      sgstPaise = gstAmount - cgstPaise;
      totalCgstPaise += cgstPaise;
      totalSgstPaise += sgstPaise;
    } else {
      igstRate = gstRate;
      igstPaise = gstAmount;
      totalIgstPaise += igstPaise;
    }

    return {
      itemId: item.id,
      title: item.titleSnapshot,
      sku: item.skuSnapshot,
      hsnCode: item.hsnSnapshot || 'N/A',
      quantity: item.quantity,
      unitPricePaise: item.unitPricePaise,
      unitPriceRupees: (item.unitPricePaise / 100).toFixed(2),
      taxableAmountPaise: taxableAmount,
      taxableAmountRupees: (taxableAmount / 100).toFixed(2),
      gstRate,
      gstAmountPaise: gstAmount,
      gstAmountRupees: (gstAmount / 100).toFixed(2),
      taxSplit: isIntraState
        ? {
            type: 'INTRA_STATE',
            cgstRate,
            cgstPaise,
            cgstRupees: (cgstPaise / 100).toFixed(2),
            sgstRate,
            sgstPaise,
            sgstRupees: (sgstPaise / 100).toFixed(2),
          }
        : {
            type: 'INTER_STATE',
            igstRate,
            igstPaise,
            igstRupees: (igstPaise / 100).toFixed(2),
          },
      totalPaise: item.totalPaise,
      totalRupees: (item.totalPaise / 100).toFixed(2),
    };
  });

  return {
    invoiceNumber: `INV-${order.orderNumber}`,
    invoiceDate: order.createdAt,
    orderNumber: order.orderNumber,
    orderStatus: order.status,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    seller: {
      storeName: storeProfile.storeName || 'BharatEcommerce',
      legalName: storeProfile.legalName || 'Bharat E-Commerce Retail Private Limited',
      gstin: storeProfile.gstin || '27AABCU9603R1ZM',
      pan: storeProfile.pan || 'AABCU9603R',
      cin: storeProfile.cin || 'U52100DL2024PTC394821',
      registeredAddress: storeProfile.registeredAddress || '',
      state: storeState.charAt(0).toUpperCase() + storeState.slice(1),
      contactEmail: storeProfile.contactEmail || 'support@bharatecommerce.in',
    },
    buyer: {
      name: address.fullName || user.name || 'Customer',
      phone: address.phone || user.phone,
      email: user.email,
      shippingAddress: address,
      deliveryState: address.state,
    },
    taxClassification: {
      type: isIntraState ? 'INTRA_STATE (CGST + SGST)' : 'INTER_STATE (IGST)',
      rule: isIntraState
        ? 'Supplier state matches recipient state. Tax split equally into CGST and SGST.'
        : 'Supplier state differs from recipient state. Total tax categorized under IGST.',
      statutoryNote: 'Confirm specific GST treatment and ITC applicability with your chartered accountant.',
    },
    lines: invoiceLines,
    summary: {
      subtotalPaise: order.subtotalPaise,
      subtotalRupees: (order.subtotalPaise / 100).toFixed(2),
      couponDiscountPaise: order.couponDiscountPaise,
      couponDiscountRupees: (order.couponDiscountPaise / 100).toFixed(2),
      deliveryFeePaise: order.deliveryFeePaise,
      deliveryFeeRupees: (order.deliveryFeePaise / 100).toFixed(2),
      codFeePaise: order.codFeePaise,
      codFeeRupees: (order.codFeePaise / 100).toFixed(2),
      totalTaxablePaise: order.gstTotals?.totalTaxablePaise || (order.subtotalPaise - order.gstPaise),
      totalGstPaise: order.gstPaise,
      totalGstRupees: (order.gstPaise / 100).toFixed(2),
      taxSplitTotals: isIntraState
        ? {
            cgstPaise: totalCgstPaise,
            cgstRupees: (totalCgstPaise / 100).toFixed(2),
            sgstPaise: totalSgstPaise,
            sgstRupees: (totalSgstPaise / 100).toFixed(2),
          }
        : {
            igstPaise: totalIgstPaise,
            igstRupees: (totalIgstPaise / 100).toFixed(2),
          },
      grandTotalPaise: order.totalPaise,
      grandTotalRupees: (order.totalPaise / 100).toFixed(2),
    },
    footerNote: storePolicies.invoiceFooterNote || 'Computer generated tax invoice. Goods once sold are covered under 7-day return policy.',
  };
}


