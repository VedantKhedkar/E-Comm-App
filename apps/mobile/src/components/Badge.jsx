import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/colors';
import { RADIUS } from '../constants/radius';
import { TYPOGRAPHY } from '../constants/typography';
import { SPACING } from '../constants/spacing';

/**
 * Pill and status badge component for discounts, stock, and fulfillment badges.
 */
export function Badge({
  label,
  variant = 'success', // 'success' | 'warning' | 'error' | 'primary' | 'secondary' | 'neutral'
  pill = true,
  icon = null,
  size = 'md', // 'sm' | 'md'
  style,
  textStyle,
}) {
  return (
    <View
      style={[
        styles.badge,
        pill ? styles.pill : styles.roundedSm,
        styles[`size_${size}`],
        styles[`variant_${variant}`],
        style,
      ]}
    >
      {icon ? <View style={styles.iconContainer}>{icon}</View> : null}
      <Text
        style={[
          styles.text,
          styles[`textSize_${size}`],
          styles[`textVariant_${variant}`],
          textStyle,
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  pill: {
    borderRadius: RADIUS.full,
  },
  roundedSm: {
    borderRadius: RADIUS.xs,
  },
  iconContainer: {
    marginRight: 4,
  },

  // Sizes
  size_sm: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  size_md: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },

  // Variants
  variant_success: {
    backgroundColor: COLORS.savingsBg,
  },
  variant_warning: {
    backgroundColor: COLORS.warningContainer,
  },
  variant_error: {
    backgroundColor: COLORS.errorContainer,
  },
  variant_primary: {
    backgroundColor: COLORS.primaryFixed,
  },
  variant_secondary: {
    backgroundColor: COLORS.secondaryFixed,
  },
  variant_neutral: {
    backgroundColor: COLORS.surfaceContainerLow,
  },

  // Text
  text: {
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  textSize_sm: {
    fontSize: 10,
    lineHeight: 12,
  },
  textSize_md: {
    ...TYPOGRAPHY.labelXs,
  },

  textVariant_success: {
    color: COLORS.savingsText,
  },
  textVariant_warning: {
    color: COLORS.onWarningContainer,
  },
  textVariant_error: {
    color: COLORS.onErrorContainer,
  },
  textVariant_primary: {
    color: COLORS.onPrimaryFixed,
  },
  textVariant_secondary: {
    color: COLORS.onSecondaryFixed,
  },
  textVariant_neutral: {
    color: COLORS.textSecondary,
  },
});
