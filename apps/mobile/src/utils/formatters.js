/**
 * Indian commerce utility formatters.
 * Enforces en-IN currency grouping (Lakhs & Crores), +91 telecom defaults, and 6-digit PIN codes.
 */

/**
 * Format a number into standard Indian Rupee format.
 * E.g. 129999 -> ₹1,29,999
 * @param {number|string} amount
 * @returns {string}
 */
export function formatINR(amount) {
  const numeric = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(numeric) || numeric === null || numeric === undefined) {
    return '₹0';
  }
  
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
      minimumFractionDigits: 0,
    }).format(numeric);
  } catch (e) {
    // Fallback manual Indian comma grouping if Intl is unavailable in environment
    const parts = Math.round(numeric).toString().split('.');
    let integerPart = parts[0];
    const lastThree = integerPart.substring(integerPart.length - 3);
    const otherNumbers = integerPart.substring(0, integerPart.length - 3);
    const formatted = otherNumbers !== '' 
      ? otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + lastThree 
      : lastThree;
    return `₹${formatted}`;
  }
}

/**
 * Calculate discount percentage between current selling price and MRP.
 * @param {number} price
 * @param {number} mrp
 * @returns {number}
 */
export function calculateDiscountPercentage(price, mrp) {
  if (!mrp || mrp <= price) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

/**
 * Format discount string for badges.
 * E.g. "54% OFF"
 * @param {number} price
 * @param {number} mrp
 * @returns {string}
 */
export function formatDiscount(price, mrp) {
  const discount = calculateDiscountPercentage(price, mrp);
  return discount > 0 ? `${discount}% OFF` : '';
}

/**
 * Calculate absolute monetary savings in INR.
 * @param {number} price
 * @param {number} mrp
 * @returns {number}
 */
export function calculateSavings(price, mrp) {
  if (!mrp || mrp <= price) return 0;
  return mrp - price;
}

/**
 * Format Indian 10-digit mobile number with standard +91 prefix.
 * @param {string} phone
 * @returns {string}
 */
export function formatPhone(phone) {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return phone;
}

/**
 * Validate 6-digit Indian Postal PIN code.
 * @param {string} pincode
 * @returns {boolean}
 */
export function isValidPincode(pincode) {
  return /^[1-9][0-9]{5}$/.test(String(pincode).trim());
}

/**
 * Format date for order timestamps and delivery tracking.
 * @param {Date|string} date
 * @returns {string}
 */
export function formatDate(date) {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
