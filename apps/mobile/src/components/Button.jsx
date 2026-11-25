import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, View } from 'react-native';
import { COLORS } from '../constants/colors';
import { RADIUS } from '../constants/radius';
import { TYPOGRAPHY } from '../constants/typography';
import { SPACING } from '../constants/spacing';

/**
 * Universal Button component calibrated to Stitch UI styles.
 * Supports primary (Trust Indigo), secondary (Buy Now Amber), outline, and text variants.
 */
export function Button({
  title,
  onPress,
  variant = 'primary', // 'primary' | 'secondary' | 'outline' | 'text'
  size = 'md', // 'sm' | 'md' | 'lg'
  disabled = false,
  loading = false,
  leftIcon = null,
  rightIcon = null,
  style,
  textStyle,
  fullWidth = true,
  accessibilityLabel,
}) {
  const getContainerStyle = () => {
    const base = [styles.button, styles[`size_${size}`]];
    if (fullWidth) base.push(styles.fullWidth);
    base.push(styles[`variant_${variant}`]);

    if (disabled) {
      base.push(styles.disabled);
    }
    return base;
  };

  const getTextStyle = () => {
    const base = [styles.text, styles[`textSize_${size}`], styles[`textVariant_${variant}`]];
    if (disabled) {
      base.push(styles.textDisabled);
    }
    return base;
  };

  const getIndicatorColor = () => {
    if (variant === 'primary' || variant === 'secondary') {
      return COLORS.onPrimary;
    }
    return COLORS.primaryContainer;
  };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={disabled || loading}
      style={[getContainerStyle(), style]}
      accessibilityLabel={accessibilityLabel || title}
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading }}
    >
      {loading ? (
        <ActivityIndicator size="small" color={getIndicatorColor()} />
      ) : (
        <View style={styles.contentRow}>
          {leftIcon ? <View style={styles.leftIconContainer}>{leftIcon}</View> : null}
          <Text style={[getTextStyle(), textStyle]}>{title}</Text>
          {rightIcon ? <View style={styles.rightIconContainer}>{rightIcon}</View> : null}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  fullWidth: {
    width: '100%',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  leftIconContainer: {
    marginRight: SPACING.sm,
  },
  rightIconContainer: {
    marginLeft: SPACING.sm,
  },

  // Sizes
  size_sm: {
    height: 36,
    paddingHorizontal: SPACING.sm + 4,
  },
  size_md: {
    height: 48, // Standard 48px from Stitch UI
    paddingHorizontal: SPACING.md,
  },
  size_lg: {
    height: 54,
    paddingHorizontal: SPACING.lg,
  },

  // Variants
  variant_primary: {
    backgroundColor: COLORS.primaryContainer,
  },
  variant_secondary: {
    backgroundColor: COLORS.secondaryContainer,
  },
  variant_outline: {
    backgroundColor: COLORS.surfaceCard,
    borderWidth: 1,
    borderColor: COLORS.borderMedium,
  },
  variant_text: {
    backgroundColor: 'transparent',
    paddingHorizontal: SPACING.sm,
  },

  // Disabled
  disabled: {
    opacity: 0.5,
    backgroundColor: COLORS.border,
    borderColor: COLORS.border,
  },

  // Text
  text: {
    fontWeight: '600',
    textAlign: 'center',
  },
  textSize_sm: {
    ...TYPOGRAPHY.labelMd,
  },
  textSize_md: {
    ...TYPOGRAPHY.labelLg,
  },
  textSize_lg: {
    ...TYPOGRAPHY.bodyLg,
    fontWeight: '600',
  },

  textVariant_primary: {
    color: COLORS.onPrimary,
  },
  textVariant_secondary: {
    color: COLORS.onSecondary,
  },
  textVariant_outline: {
    color: COLORS.textPrimary,
  },
  textVariant_text: {
    color: COLORS.primaryContainer,
  },
  textDisabled: {
    color: COLORS.textMuted,
  },
});
