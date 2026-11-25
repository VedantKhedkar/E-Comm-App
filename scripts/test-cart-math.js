/**
 * Cart and Order Price Math Verification Script
 * Tests:
 * 1. MRP Total calculation
 * 2. Item Subtotal & Product Discount calculation
 * 3. Delivery fee threshold (Free >= ₹500, else ₹40)
 * 4. Coupon BHARAT10 (10% off up to ₹1,500, min order ₹999) - Below min, Normal, and Capped at ₹1500
 * 5. Coupon FESTIVE500 (Flat ₹500 off, min order ₹2,999) - Below min, Valid
 * 6. Coupon FIRSTORDER (Flat ₹250 off, min order ₹799) - Below min, Valid
 * 7. Grand total calculation
 */

// Math logic identical to cartStore.js
function calculateCart({ items, appliedCoupon }) {
  const totalCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const totalMrp = items.reduce((acc, item) => acc + (item.mrp || item.price) * item.quantity, 0);
  const savings = Math.max(0, totalMrp - subtotal);

  // Delivery fee: ₹0 if subtotal >= ₹500, else ₹40 (₹0 if empty)
  let deliveryFee = 0;
  if (subtotal > 0) {
    deliveryFee = subtotal >= 500 ? 0 : 40;
  }

  // Coupon discount
  let couponDiscount = 0;
  let couponError = null;

  if (appliedCoupon) {
    if (appliedCoupon.minOrderValue && subtotal < appliedCoupon.minOrderValue) {
      couponError = `Minimum order of ₹${appliedCoupon.minOrderValue} required for this coupon`;
    } else {
      if (appliedCoupon.discountType === 'percentage') {
        const calculated = Math.round((subtotal * appliedCoupon.discountValue) / 100);
        couponDiscount = appliedCoupon.maxDiscount ? Math.min(calculated, appliedCoupon.maxDiscount) : calculated;
      } else if (appliedCoupon.discountType === 'fixed') {
        couponDiscount = Math.min(appliedCoupon.discountValue, subtotal);
      }
    }
  }

  const grandTotal = Math.max(0, subtotal + deliveryFee - couponDiscount);

  return {
    totalCount,
    totalMrp,
    subtotal,
    savings,
    deliveryFee,
    couponDiscount,
    couponError,
    grandTotal,
  };
}

const BHARAT10 = {
  code: 'BHARAT10',
  discountType: 'percentage',
  discountValue: 10,
  maxDiscount: 1500,
  minOrderValue: 999,
};

const FESTIVE500 = {
  code: 'FESTIVE500',
  discountType: 'fixed',
  discountValue: 500,
  minOrderValue: 2999,
};

const FIRSTORDER = {
  code: 'FIRSTORDER',
  discountType: 'fixed',
  discountValue: 250,
  minOrderValue: 799,
};

console.log('====================================================');
console.log('BHARATECOMMERCE - CART & ORDER PRICE MATH VERIFICATION');
console.log('====================================================\n');

let passCount = 0;
let failCount = 0;

function assert(description, actual, expected) {
  const match = JSON.stringify(actual) === JSON.stringify(expected);
  if (match) {
    console.log(`[PASS] ${description}`);
    passCount++;
  } else {
    console.error(`[FAIL] ${description}`);
    console.error(`       Expected: ${JSON.stringify(expected)}`);
    console.error(`       Actual:   ${JSON.stringify(actual)}`);
    failCount++;
  }
}

// TEST 1: Empty cart
{
  const res = calculateCart({ items: [], appliedCoupon: null });
  assert('Empty cart subtotal is 0', res.subtotal, 0);
  assert('Empty cart delivery fee is 0', res.deliveryFee, 0);
  assert('Empty cart grand total is 0', res.grandTotal, 0);
}

// TEST 2: Delivery fee threshold below ₹500
{
  const items = [{ price: 350, mrp: 500, quantity: 1 }];
  const res = calculateCart({ items, appliedCoupon: null });
  assert('Subtotal ₹350 (< ₹500) has delivery fee ₹40', res.deliveryFee, 40);
  assert('Grand total is ₹350 + ₹40 = ₹390', res.grandTotal, 390);
  assert('Total MRP is ₹500', res.totalMrp, 500);
  assert('Product savings is ₹150', res.savings, 150);
}

// TEST 3: Delivery fee threshold >= ₹500 (Free delivery)
{
  const items = [{ price: 500, mrp: 750, quantity: 1 }];
  const res = calculateCart({ items, appliedCoupon: null });
  assert('Subtotal ₹500 (>= ₹500) has delivery fee ₹0 (FREE)', res.deliveryFee, 0);
  assert('Grand total is ₹500', res.grandTotal, 500);
}

// TEST 4: BHARAT10 Below Minimum Order (Subtotal ₹800 < ₹999)
{
  const items = [{ price: 800, mrp: 1200, quantity: 1 }];
  const res = calculateCart({ items, appliedCoupon: BHARAT10 });
  assert('BHARAT10 below minOrder (₹800 < ₹999) has error', !!res.couponError, true);
  assert('BHARAT10 below minOrder discount is ₹0', res.couponDiscount, 0);
}

// TEST 5: BHARAT10 Normal (10% of ₹5,000 = ₹500, below cap of ₹1,500)
{
  const items = [{ price: 5000, mrp: 8000, quantity: 1 }];
  const res = calculateCart({ items, appliedCoupon: BHARAT10 });
  assert('BHARAT10 10% on ₹5,000 yields ₹500 discount', res.couponDiscount, 500);
  assert('Grand total is ₹5,000 - ₹500 = ₹4,500', res.grandTotal, 4500);
}

// TEST 6: BHARAT10 Capped at ₹1,500 (10% of ₹20,000 = ₹2,000 -> capped at ₹1,500)
{
  const items = [{ price: 20000, mrp: 35000, quantity: 1 }];
  const res = calculateCart({ items, appliedCoupon: BHARAT10 });
  assert('BHARAT10 on ₹20,000 is capped at ₹1,500 maximum discount', res.couponDiscount, 1500);
  assert('Grand total is ₹20,000 - ₹1,500 = ₹18,500', res.grandTotal, 18500);
}

// TEST 7: FESTIVE500 Below Minimum Order (Subtotal ₹2,500 < ₹2,999)
{
  const items = [{ price: 2500, mrp: 4000, quantity: 1 }];
  const res = calculateCart({ items, appliedCoupon: FESTIVE500 });
  assert('FESTIVE500 below minOrder (₹2,500 < ₹2,999) has error', !!res.couponError, true);
  assert('FESTIVE500 below minOrder discount is ₹0', res.couponDiscount, 0);
}

// TEST 8: FESTIVE500 Valid (Subtotal ₹4,500 >= ₹2,999)
{
  const items = [{ price: 4500, mrp: 7000, quantity: 1 }];
  const res = calculateCart({ items, appliedCoupon: FESTIVE500 });
  assert('FESTIVE500 on ₹4,500 yields flat ₹500 discount', res.couponDiscount, 500);
  assert('Grand total is ₹4,500 - ₹500 = ₹4,000', res.grandTotal, 4000);
}

// TEST 9: FIRSTORDER Below Minimum Order (Subtotal ₹600 < ₹799)
{
  const items = [{ price: 600, mrp: 1000, quantity: 1 }];
  const res = calculateCart({ items, appliedCoupon: FIRSTORDER });
  assert('FIRSTORDER below minOrder (₹600 < ₹799) has error', !!res.couponError, true);
  assert('FIRSTORDER below minOrder discount is ₹0', res.couponDiscount, 0);
}

// TEST 10: FIRSTORDER Valid (Subtotal ₹1,200 >= ₹799)
{
  const items = [{ price: 1200, mrp: 2000, quantity: 1 }];
  const res = calculateCart({ items, appliedCoupon: FIRSTORDER });
  assert('FIRSTORDER on ₹1,200 yields flat ₹250 discount', res.couponDiscount, 250);
  assert('Grand total is ₹1,200 - ₹250 = ₹950', res.grandTotal, 950);
}

// TEST 11: Complex Cart with Multi-Item Quantity and MRP Savings
{
  const items = [
    { price: 14499, mrp: 26500, quantity: 1 }, // Saree
    { price: 8999, mrp: 18500, quantity: 2 },  // 2x Kanchipuram
  ];
  // Subtotal = 14499 + 17998 = 32497
  // Total MRP = 26500 + 37000 = 63500
  // Savings = 63500 - 32497 = 31003
  // BHARAT10: 10% of 32497 = 3250 -> capped at 1500
  // Grand total = 32497 - 1500 = 30997
  const res = calculateCart({ items, appliedCoupon: BHARAT10 });
  assert('Complex cart totalCount is 3', res.totalCount, 3);
  assert('Complex cart totalMrp is ₹63,500', res.totalMrp, 63500);
  assert('Complex cart subtotal is ₹32,497', res.subtotal, 32497);
  assert('Complex cart savings is ₹31,003', res.savings, 31003);
  assert('Complex cart delivery fee is FREE (₹0)', res.deliveryFee, 0);
  assert('Complex cart BHARAT10 discount capped at ₹1,500', res.couponDiscount, 1500);
  assert('Complex cart grandTotal is ₹30,997', res.grandTotal, 30997);
}

console.log('\n====================================================');
console.log(`TOTAL TESTS: ${passCount + failCount}`);
console.log(`PASSED:      ${passCount}`);
console.log(`FAILED:      ${failCount}`);
console.log('====================================================\n');

if (failCount > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
