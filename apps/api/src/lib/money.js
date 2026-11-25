/**
 * BharatEcommerce Money Helpers
 * All monetary amounts in the database are stored as integers in paise (1 INR = 100 paise).
 * No floating point math for database persistence.
 */

/**
 * Converts rupees (number or numeric string) to integer paise.
 * Uses Math.round to avoid IEEE 754 precision artifacts (e.g. 19.99 * 100 = 1998.9999999999998).
 * @param {number|string} rupees
 * @returns {number} Integer paise
 */
export function rupeesToPaise(rupees) {
  const num = typeof rupees === 'string' ? parseFloat(rupees) : rupees;
  if (isNaN(num) || num === null || num === undefined) {
    throw freshMoneyError('Invalid rupee amount: value must be a valid number or numeric string');
  }
  if (num < 0) {
    throw freshMoneyError('Monetary amount cannot be negative');
  }
  return Math.round(num * 100);
}

/**
 * Converts integer paise to rupees.
 * @param {number|bigint} paise
 * @returns {number} Rupees as float with up to 2 decimal places
 */
export function paiseToRupees(paise) {
  const p = typeof paise === 'bigint' ? Number(paise) : paise;
  if (typeof p !== 'number' || isNaN(p)) {
    throw freshMoneyError('Invalid paise amount: value must be an integer');
  }
  if (!Number.isInteger(p)) {
    throw freshMoneyError('Paise amount must be an integer, got: ' + p);
  }
  if (p < 0) {
    throw freshMoneyError('Monetary amount cannot be negative');
  }
  return Number((p / 100).toFixed(2));
}

/**
 * Formats integer paise into an Indian Rupee string (e.g. ₹1,49,999 or ₹149.50).
 * @param {number|bigint} paise
 * @param {object} [options]
 * @param {boolean} [options.includeDecimals=false] If true, always formats with 2 decimal places.
 * @returns {string} Formatted INR currency string
 */
export function formatINR(paise, options = {}) {
  const rupees = paiseToRupees(paise);
  const showDecimals = options.includeDecimals ?? (rupees % 1 !== 0);

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(rupees);
}

function freshMoneyError(msg) {
  const err = new Error(msg);
  err.name = 'MoneyValidationError';
  return err;
}
