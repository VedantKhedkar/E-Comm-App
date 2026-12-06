import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/colors';
import { TYPOGRAPHY } from '../constants/typography';
import { SPACING } from '../constants/spacing';
import { formatINR, calculateDiscountPercentage } from '../utils/formatters';

/**
 * Indian Price Display Block complying with Indian eCommerce standards:
 * - Current selling price in en-IN format (₹1,29,999)
 * - Maximum Retail Price (MRP) in strikethrough slate gray
 * - Percentage-off callout in emerald green
 */
export function PriceText({
  price,
  mrp,
  size = 'card', // 'hero' | 'card' | 'sm'
  showSavings = false,
  style,
}) {
  const discount = mrp && mrp > price ? calculateDiscountPercentage(price, mrp) : 0;
  const savings = mrp && mrp > price ? mrp - price : 0;

  const getPriceStyle = () => {
    switch (size) {
      case 'hero':
        return styles.priceHero;
      case 'sm':
        return styles.priceSm;
      case 'card':
      default:
        return styles.priceCard;
    }
  };

  return (
    <View style={[styles.container, style]}>
      <View style={styles.priceRow}>
        <Text style={[styles.price, getPriceStyle()]}>{formatINR(price)}</Text>

        {mrp && mrp > price ? (
          <Text style={styles.mrpText}>{formatINR(mrp)}</Text>
        ) : null}

        {discount > 0 ? (
          <Text style={styles.discountText} numberOfLines={1}>{discount}% off</Text>
        ) : null}
      </View>

      {showSavings && savings > 0 ? (
        <Text style={styles.savingsText}>You save {formatINR(savings)}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
  },
  price: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  priceHero: {
    ...TYPOGRAPHY.priceHero,
  },
  priceCard: {
    ...TYPOGRAPHY.priceCard,
  },
  priceSm: {
    ...TYPOGRAPHY.labelLg,
    fontWeight: '700',
  },
  mrpText: {
    ...TYPOGRAPHY.priceStrike,
    color: COLORS.textMuted,
    marginLeft: SPACING.xs + 2,
  },
  discountText: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.savingsText,
    fontWeight: '700',
    marginLeft: SPACING.xs + 2,
    flexShrink: 0,
  },
  savingsText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.savingsText,
    fontWeight: '600',
    marginTop: 2,
  },
});
