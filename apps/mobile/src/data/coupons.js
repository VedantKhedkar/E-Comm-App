/**
 * Authentic Indian retail discount coupons and bank promotional offers.
 */
export const MOCK_COUPONS = [
  {
    code: 'BHARAT10',
    discountType: 'percentage',
    discountValue: 10,
    maxDiscount: 1500,
    minOrderValue: 999,
    title: 'Flat 10% Off on Heritage & Handlooms',
    description: 'Save 10% up to ₹1,500 on all authentic Indian retail products.',
  },
  {
    code: 'FESTIVE500',
    discountType: 'fixed',
    discountValue: 500,
    minOrderValue: 2999,
    title: 'Festive Treat - Flat ₹500 Off',
    description: 'Applicable on orders above ₹2,999.',
  },
  {
    code: 'FIRSTORDER',
    discountType: 'fixed',
    discountValue: 250,
    minOrderValue: 799,
    title: 'Welcome Gift - Flat ₹250 Off',
    description: 'Special welcome privilege for your first direct store order.',
  },
];
