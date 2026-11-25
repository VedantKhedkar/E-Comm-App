import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { rupeesToPaise, paiseToRupees, formatINR } from '../src/lib/money.js';

describe('Money Utilities (Integer Paise Handling)', () => {
  describe('rupeesToPaise', () => {
    it('converts integer rupees to paise accurately', () => {
      assert.strictEqual(rupeesToPaise(1), 100);
      assert.strictEqual(rupeesToPaise(100), 10000);
      assert.strictEqual(rupeesToPaise(31499), 3149900);
    });

    it('converts decimal rupees avoiding floating point precision errors', () => {
      assert.strictEqual(rupeesToPaise(19.99), 1999);
      assert.strictEqual(rupeesToPaise(0.25), 25);
      assert.strictEqual(rupeesToPaise(10.05), 1005);
    });

    it('handles zero correctly', () => {
      assert.strictEqual(rupeesToPaise(0), 0);
    });

    it('handles numeric strings gracefully', () => {
      assert.strictEqual(rupeesToPaise('49.50'), 4950);
      assert.strictEqual(rupeesToPaise('499'), 49900);
    });

    it('throws on negative amounts or invalid input safely', () => {
      assert.throws(() => rupeesToPaise('invalid_number'), /Invalid rupee amount/);
      assert.throws(() => rupeesToPaise(NaN), /Invalid rupee amount/);
      assert.throws(() => rupeesToPaise(-10), /cannot be negative/);
    });
  });

  describe('paiseToRupees', () => {
    it('converts paise to rupees accurately', () => {
      assert.strictEqual(paiseToRupees(100), 1);
      assert.strictEqual(paiseToRupees(1999), 19.99);
      assert.strictEqual(paiseToRupees(3149900), 31499);
    });

    it('handles zero paise', () => {
      assert.strictEqual(paiseToRupees(0), 0);
    });

    it('throws on non-integer paise or invalid inputs', () => {
      assert.throws(() => paiseToRupees('abc'), /Invalid paise amount/);
      assert.throws(() => paiseToRupees(19.5), /must be an integer/);
      assert.throws(() => paiseToRupees(-100), /cannot be negative/);
    });
  });

  describe('formatINR', () => {
    it('formats integer paise into standard Indian Rupee string', () => {
      // Intl formats in Indian format, e.g. ₹1,000 or ₹31,499
      const formatted1k = formatINR(100000);
      assert.ok(formatted1k.includes('1,000'), `Expected 1,000 in ${formatted1k}`);
      const formatted31k = formatINR(3149900);
      assert.ok(formatted31k.includes('31,499'), `Expected 31,499 in ${formatted31k}`);
    });

    it('formats decimal paise when includeDecimals=true or paise has fraction', () => {
      const formattedDec = formatINR(1999);
      assert.ok(formattedDec.includes('19.99'), `Expected 19.99 in ${formattedDec}`);
    });

    it('handles zero paise correctly', () => {
      assert.ok(formatINR(0).includes('0'));
    });
  });
});
