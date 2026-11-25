# BharatEcommerce - Pricing Engine & Rounding Rules Specification

## 1. Overview
The BharatEcommerce Pricing Engine (`apps/api/src/modules/pricing/pricing.service.js`) is a pure, deterministic, and idempotent module responsible for calculating all line items, tax breakdowns, promotional coupon discounts, delivery fees, and grand totals.

## 2. Fundamental Monetary Rules
1. **Integer Paise Storage & Computation**: All monetary values are strictly handled and stored as 64-bit integer paise (1 INR = 100 paise). No floating-point values are ever persisted or used for currency arithmetic.
2. **GST-Inclusive Retail Pricing**: Under Indian GST laws for retail consumers, all published product MRPs and selling prices are inclusive of applicable Goods and Services Tax (GST).
3. **Deterministic Rounding Invariant**:
   For any cart line with selling price $P_{paise}$ and quantity $Q$, the total selling price is:
   $$\text{sellingTotalPaise} = P_{paise} \times Q$$
   Given a GST rate $R_{gst}$ from the active database GST slabs (`0%`, `0.25%`, `3%`, `5%`, `18%`, `40%`), the engine converts the rate to integer basis points ($\text{rateBasis} = \text{round}(R_{gst} \times 100)$) to accurately handle both whole and fractional rates (`0.25%` for diamonds/gemstones, `3%` for precious metals/gold). The base taxable amount is:
   $$\text{taxablePaise} = \text{round}\left( \frac{\text{sellingTotalPaise} \times 10000}{10000 + \text{rateBasis}} \right)$$
   The included GST amount is:
   $$\text{gstPaise} = \text{sellingTotalPaise} - \text{taxablePaise}$$
   **Mathematical Invariant**:
   $$\text{taxablePaise} + \text{gstPaise} \equiv \text{sellingTotalPaise}$$
   Across all cart lines:
   $$\sum \text{taxablePaise} + \sum \text{gstPaise} \equiv \text{subtotalPaise}$$
   This guarantees that line sums mathematically equal the cart subtotal without a single paise discrepancy.

   *Note: Obsolete GST rates (12% and 28%) have been completely removed from tests, documentation, and the catalog in accordance with current database tax slab configuration.*

## 3. Delivery Fee Rules
- **Free Delivery Threshold**: Standard free delivery threshold is ₹499 (49,900 paise), or as defined by the matched `DeliveryZone`.
- **Standard Fee**: When cart subtotal is below the threshold, standard delivery fee is ₹49 (4,900 paise), or zone-specific standard fee.
- **Express Fee**: Optional express tier delivery is ₹99 (9,900 paise), or zone-specific express fee.
- **Empty Cart**: If subtotal is 0, delivery fee is always 0.

## 4. Coupon Evaluation & Discount Rules
Coupons are evaluated against strict business rules:
1. **Active & Window**: `isActive === true`, not deleted, current timestamp $\ge \text{validFrom}$ and $\le \text{validTo}$.
2. **Usage Limits**:
   - `usageLimit`: Total system-wide redemptions must not exceed limit.
   - `perUserLimit`: Total redemptions for the authenticated user must not exceed limit.
   - `firstOrderOnly`: If enabled, user must have 0 prior completed orders.
3. **Minimum Order Value**: Subtotal must meet `minOrderPaise`. If not met, `MIN_ORDER_NOT_MET` is returned with exact `amountNeededPaise`.
4. **Scope Restrictions**:
   - If `applicableCategories` are defined, discount applies only to lines belonging to those categories.
   - If `applicableProducts` are defined, discount applies only to lines for those product IDs.
5. **Discount Calculation by Type**:
   - `PERCENTAGE`:
     $$\text{rawDiscount} = \text{round}\left( \frac{\text{eligibleSubtotal} \times \text{value}}{100} \right)$$
     $$\text{couponDiscount} = \min(\text{rawDiscount}, \text{maxDiscountPaise}, \text{eligibleSubtotal})$$
   - `FLAT`:
     $$\text{couponDiscount} = \min(\text{value}, \text{eligibleSubtotal})$$
   - `FREE_DELIVERY`:
     $$\text{couponDiscount} = \text{deliveryFeePaise}$$
     $$\text{deliveryFeePaise} = 0$$
6. **Invariants**:
   - A coupon discount can **never exceed the cart subtotal**.
   - Exactly one coupon can be applied per cart.
   - Grand total can **never be negative**:
     $$\text{grandTotalPaise} = \max(0, \text{subtotalPaise} - \text{couponDiscountPaise} + \text{deliveryFeePaise})$$
   - Total savings:
     $$\text{totalSavingsPaise} = \text{totalProductDiscountPaise} + \text{couponDiscountPaise}$$
