/**
 * BharatEcommerce Pricing Engine
 * Pure, deterministic pricing & tax calculation module.
 * 
 * Rules:
 * - All monetary values are integer paise.
 * - Retail prices in India are GST-inclusive.
 * - Taxable base = Math.round((sellingTotalPaise * 100) / (100 + gstRate))
 * - GST paise = sellingTotalPaise - taxablePaise
 * - Mathematical invariant: taxablePaise + gstPaise === sellingTotalPaise
 * - Discount cannot exceed subtotal.
 * - Grand total can never be negative.
 */

export const DEFAULT_FREE_DELIVERY_THRESHOLD_PAISE = 49900; // ₹499
export const DEFAULT_STANDARD_DELIVERY_FEE_PAISE = 4900;    // ₹49
export const DEFAULT_EXPRESS_DELIVERY_FEE_PAISE = 9900;     // ₹99

/**
 * Validates whether a coupon is eligible for given cart lines and user.
 * 
 * @param {Object} params
 * @param {Object} params.coupon
 * @param {number} params.subtotalPaise
 * @param {Array} params.lines
 * @param {Object} [params.user]
 * @param {number} [params.userUsageCount=0]
 * @param {Date} [params.now=new Date()]
 * @returns {{ eligible: boolean, reason?: string, message?: string, amountNeededPaise?: number }}
 */
export function evaluateCouponEligibility({
  coupon,
  subtotalPaise,
  lines = [],
  user = null,
  userUsageCount = 0,
  now = new Date(),
}) {
  if (!coupon) {
    return { eligible: false, reason: 'NOT_FOUND', message: 'Coupon not found.' };
  }

  if (!coupon.isActive || coupon.deletedAt) {
    return { eligible: false, reason: 'INACTIVE', message: 'This coupon is no longer active.' };
  }

  const validFrom = new Date(coupon.validFrom);
  const validTo = new Date(coupon.validTo);
  if (now < validFrom) {
    return { eligible: false, reason: 'NOT_STARTED', message: 'This coupon offer has not started yet.' };
  }
  if (now > validTo) {
    return { eligible: false, reason: 'EXPIRED', message: 'This coupon offer has expired.' };
  }

  if (coupon.usageLimit !== null && coupon.usageLimit !== undefined && coupon.timesUsed >= coupon.usageLimit) {
    return { eligible: false, reason: 'USAGE_LIMIT_EXCEEDED', message: 'Coupon redemption limit has been reached.' };
  }

  if (coupon.perUserLimit !== null && coupon.perUserLimit !== undefined && userUsageCount >= coupon.perUserLimit) {
    return { eligible: false, reason: 'PER_USER_LIMIT_REACHED', message: `You have already used this coupon the maximum allowed times (${coupon.perUserLimit}).` };
  }

  if (coupon.firstOrderOnly) {
    const orderCount = user?.orderCount ?? (user?.orders?.length || 0);
    if (orderCount > 0) {
      return { eligible: false, reason: 'FIRST_ORDER_ONLY', message: 'This coupon is valid only on your first order.' };
    }
  }

  // Minimum Order Value
  const minOrder = coupon.minOrderPaise || 0;
  if (subtotalPaise < minOrder) {
    const amountNeeded = minOrder - subtotalPaise;
    return {
      eligible: false,
      reason: 'MIN_ORDER_NOT_MET',
      message: `Add items worth ₹${(amountNeeded / 100).toFixed(0)} more to apply this coupon.`,
      amountNeededPaise: amountNeeded,
    };
  }

  // Applicable Categories check
  const applicableCategories = coupon.applicableCategories || [];
  if (applicableCategories.length > 0) {
    const allowedCatIds = new Set(applicableCategories.map((c) => c.categoryId || c.id || c));
    const matchingLines = lines.filter((l) => allowedCatIds.has(l.categoryId));
    if (matchingLines.length === 0) {
      return { eligible: false, reason: 'CATEGORY_RESTRICTION', message: 'This coupon does not apply to any categories in your cart.' };
    }
  }

  // Applicable Products check
  const applicableProducts = coupon.applicableProducts || [];
  if (applicableProducts.length > 0) {
    const allowedProdIds = new Set(applicableProducts.map((p) => p.productId || p.id || p));
    const matchingLines = lines.filter((l) => allowedProdIds.has(l.productId));
    if (matchingLines.length === 0) {
      return { eligible: false, reason: 'PRODUCT_RESTRICTION', message: 'This coupon does not apply to any products in your cart.' };
    }
  }

  return { eligible: true };
}

/**
 * Pure calculation function for cart pricing.
 * 
 * @param {Object} params
 * @param {Array} params.lines - Active cart line items
 * @param {Object} [params.coupon] - Optional coupon record
 * @param {Object} [params.deliveryZone] - Matched delivery zone
 * @param {boolean} [params.isExpress=false] - Delivery tier
 * @param {Object} [params.user] - User context for first-order & per-user limits
 * @param {number} [params.userCouponUsageCount=0]
 * @param {Date} [params.now=new Date()]
 * @returns {Object} Complete breakdown in integer paise
 */
export function calculatePricing({
  lines = [],
  coupon = null,
  deliveryZone = null,
  isExpress = false,
  user = null,
  userCouponUsageCount = 0,
  now = new Date(),
}) {
  let subtotalPaise = 0;
  let totalMrpPaise = 0;
  let totalProductDiscountPaise = 0;
  let totalTaxablePaise = 0;
  let totalGstPaise = 0;
  let totalItemCount = 0;

  const processedLines = lines.map((line) => {
    const quantity = Math.max(1, parseInt(line.quantity, 10) || 1);
    const pricePaise = Math.max(0, parseInt(line.pricePaise, 10) || 0);
    const mrpPaise = Math.max(pricePaise, parseInt(line.mrpPaise, 10) || pricePaise);
    const gstRate = parseFloat(line.gstRate) || 0;

    const sellingTotalPaise = pricePaise * quantity;
    const mrpTotalPaise = mrpPaise * quantity;
    const productDiscountPaise = Math.max(0, mrpTotalPaise - sellingTotalPaise);

    // GST Inclusive Base & Tax Math
    // Exact integer basis math handles both whole (5%, 18%, 40%) and fractional rates (0.25%, 3%)
    // rateBasis = Math.round(gstRate * 100) (e.g. 0.25% -> 25, 3% -> 300, 5% -> 500, 18% -> 1800, 40% -> 4000)
    const rateBasis = Math.round(gstRate * 100);
    const taxablePaise = rateBasis === 0
      ? sellingTotalPaise
      : Math.round((sellingTotalPaise * 10000) / (10000 + rateBasis));
    const gstPaise = sellingTotalPaise - taxablePaise;

    subtotalPaise += sellingTotalPaise;
    totalMrpPaise += mrpTotalPaise;
    totalProductDiscountPaise += productDiscountPaise;
    totalTaxablePaise += taxablePaise;
    totalGstPaise += gstPaise;
    totalItemCount += quantity;

    return {
      variantId: line.variantId,
      productId: line.productId,
      categoryId: line.categoryId,
      quantity,
      pricePaise,
      mrpPaise,
      gstRate,
      sellingTotalPaise,
      mrpTotalPaise,
      productDiscountPaise,
      taxablePaise,
      gstPaise,
    };
  });

  // Delivery Rules
  const freeDeliveryThresholdPaise = deliveryZone?.freeDeliveryThresholdPaise ?? DEFAULT_FREE_DELIVERY_THRESHOLD_PAISE;
  const standardFeePaise = deliveryZone?.standardFeePaise ?? DEFAULT_STANDARD_DELIVERY_FEE_PAISE;
  const expressFeePaise = deliveryZone?.expressFeePaise ?? DEFAULT_EXPRESS_DELIVERY_FEE_PAISE;

  let baseDeliveryFeePaise = 0;
  let amountNeededForFreeDeliveryPaise = 0;

  if (subtotalPaise > 0) {
    if (subtotalPaise >= freeDeliveryThresholdPaise) {
      baseDeliveryFeePaise = isExpress ? expressFeePaise : 0;
      amountNeededForFreeDeliveryPaise = 0;
    } else {
      baseDeliveryFeePaise = isExpress ? expressFeePaise : standardFeePaise;
      amountNeededForFreeDeliveryPaise = freeDeliveryThresholdPaise - subtotalPaise;
    }
  }

  // Coupon Calculation
  let couponDiscountPaise = 0;
  let deliveryFeePaise = baseDeliveryFeePaise;
  let couponDetails = null;

  if (coupon && subtotalPaise > 0) {
    const eligibility = evaluateCouponEligibility({
      coupon,
      subtotalPaise,
      lines: processedLines,
      user,
      userUsageCount: userCouponUsageCount,
      now,
    });

    if (eligibility.eligible) {
      let couponDetailsDiscountPaise;
      // Determine eligible subtotal if category/product restricted
      let eligibleSubtotalPaise = subtotalPaise;
      const applicableCategories = coupon.applicableCategories || [];
      const applicableProducts = coupon.applicableProducts || [];

      if (applicableCategories.length > 0 || applicableProducts.length > 0) {
        const catIds = new Set(applicableCategories.map((c) => c.categoryId || c.id || c));
        const prodIds = new Set(applicableProducts.map((p) => p.productId || p.id || p));

        eligibleSubtotalPaise = processedLines.reduce((acc, l) => {
          const matchCat = catIds.size === 0 || catIds.has(l.categoryId);
          const matchProd = prodIds.size === 0 || prodIds.has(l.productId);
          return matchCat && matchProd ? acc + l.sellingTotalPaise : acc;
        }, 0);
      }

      if (coupon.discountType === 'PERCENTAGE') {
        const rawDiscount = Math.round((eligibleSubtotalPaise * coupon.discountValue) / 100);
        const cappedDiscount = coupon.maxDiscountPaise ? Math.min(rawDiscount, coupon.maxDiscountPaise) : rawDiscount;
        couponDiscountPaise = Math.min(cappedDiscount, eligibleSubtotalPaise, subtotalPaise);
      } else if (coupon.discountType === 'FLAT') {
        couponDiscountPaise = Math.min(coupon.discountValue, eligibleSubtotalPaise, subtotalPaise);
      } else if (coupon.discountType === 'FREE_DELIVERY') {
        const waivedDeliveryFee = deliveryFeePaise;
        deliveryFeePaise = 0;
        couponDiscountPaise = 0;
        couponDetailsDiscountPaise = waivedDeliveryFee;
      }

      // Hard clamp: discount can never exceed subtotal
      couponDiscountPaise = Math.max(0, Math.min(couponDiscountPaise, subtotalPaise));

      couponDetails = {
        applied: true,
        code: coupon.code,
        description: coupon.description,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        discountPaise: couponDetailsDiscountPaise !== undefined ? couponDetailsDiscountPaise : couponDiscountPaise,
      };
    } else {
      couponDetails = {
        applied: false,
        code: coupon.code,
        reason: eligibility.reason,
        message: eligibility.message,
        amountNeededPaise: eligibility.amountNeededPaise,
      };
    }
  }

  // Grand Total & Total Savings
  const grandTotalPaise = Math.max(0, subtotalPaise - couponDiscountPaise + deliveryFeePaise);
  const totalSavingsPaise = totalProductDiscountPaise + couponDiscountPaise + Math.max(0, baseDeliveryFeePaise - deliveryFeePaise);

  return {
    lines: processedLines,
    summary: {
      itemCount: totalItemCount,
      lineCount: processedLines.length,
      totalMrpPaise,
      subtotalPaise,
      totalProductDiscountPaise,
      totalTaxablePaise,
      totalGstPaise,
      couponDiscountPaise,
      baseDeliveryFeePaise,
      deliveryFeePaise,
      freeDeliveryThresholdPaise,
      amountNeededForFreeDeliveryPaise,
      grandTotalPaise,
      totalSavingsPaise,
    },
    coupon: couponDetails,
  };
}
