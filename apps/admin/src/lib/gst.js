/**
 * BharatEcommerce - Unified Statutory GST Slabs Schedule
 * Aligned with Indian GST Council notifications (Post 22 Sept 2025 reform).
 * Main slabs: 0%, 5%, 18%, 40% (former 12% & 28% slabs abolished).
 * Special rates: 3% (gold/silver/precious jewelry) and 0.25% (cut & polished diamonds).
 */

export const GST_DISCLAIMER =
  "Rates must be confirmed against the current GST notification and your accountant's HSN advice.";

export const GST_SLABS = [
  {
    id: 'gst-0',
    rate: 0,
    label: '0% Nil Rated / Exempt',
    description: 'Fresh agricultural produce, grains, raw seeds, fresh milk, and unbranded staple foods.',
    defaultHsn: '1001',
    categoryExample: 'Grains & Pulses',
    isMain: true,
    active: true,
  },
  {
    id: 'gst-0_25',
    rate: 0.25,
    label: '0.25% Precious Stones',
    description: 'Cut and polished diamonds, precious gemstones, and semi-precious stones.',
    defaultHsn: '7102',
    categoryExample: 'Loose Gemstones & Diamonds',
    isMain: false,
    active: true,
  },
  {
    id: 'gst-3',
    rate: 3,
    label: '3% Precious Metals & Jewelry',
    description: 'Gold, silver, platinum jewelry, coins, and articles of precious metals.',
    defaultHsn: '7113',
    categoryExample: 'Gold & Silver Fine Jewelry',
    isMain: false,
    active: true,
  },
  {
    id: 'gst-5',
    rate: 5,
    label: '5% Standard Everyday Essentials',
    description: 'Apparel under threshold, basic footwear, packaged tea, coffee, edible oil, spices, and medicines.',
    defaultHsn: '6109',
    categoryExample: 'Apparel, Footwear & Pantry Essentials',
    isMain: true,
    active: true,
  },
  {
    id: 'gst-18',
    rate: 18,
    label: '18% Standard Consumer & Digital Goods',
    description: 'Consumer electronics, personal audio, smartwatches, branded apparel, cosmetics, personal care, and home appliances.',
    defaultHsn: '8518',
    categoryExample: 'Electronics, Audio, Wearables & Beauty',
    isMain: true,
    active: true,
  },
  {
    id: 'gst-40',
    rate: 40,
    label: '40% De-merit & Super-Luxury Goods',
    description: 'Aerated sweetened beverages, tobacco/pan masala, high-capacity luxury motor vehicles, and private aircraft/yachts.',
    defaultHsn: '2202',
    categoryExample: 'Aerated Drinks, Tobacco & Super Luxury',
    isMain: true,
    active: true,
  },
];

/**
 * Calculates GST breakdown for retail inclusive price
 * @param {number} retailPrice - Gross customer price (inclusive of GST)
 * @param {number} gstRate - Rate percent (e.g., 0, 0.25, 3, 5, 18, 40)
 * @param {boolean} isIntraState - If true, splits into CGST + SGST; if false, uses IGST
 */
export function calculateGstBreakdown(retailPrice, gstRate = 5, isIntraState = true) {
  const price = Number(retailPrice) || 0;
  const rate = Number(gstRate) || 0;
  if (rate === 0) {
    return {
      taxableValue: price,
      cgst: 0,
      sgst: 0,
      igst: 0,
      totalTax: 0,
      totalAmount: price,
      rate,
    };
  }

  const taxableValue = Math.round((price / (1 + rate / 100)) * 100) / 100;
  const totalTax = Math.round((price - taxableValue) * 100) / 100;

  if (isIntraState) {
    const halfTax = Math.round((totalTax / 2) * 100) / 100;
    return {
      taxableValue,
      cgst: halfTax,
      sgst: Math.round((totalTax - halfTax) * 100) / 100,
      igst: 0,
      totalTax,
      totalAmount: price,
      rate,
    };
  } else {
    return {
      taxableValue,
      cgst: 0,
      sgst: 0,
      igst: totalTax,
      totalTax,
      totalAmount: price,
      rate,
    };
  }
}
