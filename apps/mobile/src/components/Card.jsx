import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS } from '../constants/colors';
import { RADIUS } from '../constants/radius';
import { SPACING } from '../constants/spacing';
import { SHADOWS } from '../constants/shadows';

/**
 * Universal Card container with Stitch UI Level 1 ambient elevation and 12px corners.
 */
export function Card({
  children,
  onPress,
  variant = 'elevated', // 'elevated' | 'flat' | 'outlined'
  padding = 'md', // 'none' | 'sm' | 'md' | 'lg'
  style,
  ...props
}) {
  const getContainerStyles = () => {
    const list = [styles.card];
    if (variant === 'elevated') list.push(styles.elevated);
    if (variant === 'outlined') list.push(styles.outlined);
    if (variant === 'flat') list.push(styles.flat);

    if (padding === 'none') list.push(styles.paddingNone);
    if (padding === 'sm') list.push(styles.paddingSm);
    if (padding === 'md') list.push(styles.paddingMd);
    if (padding === 'lg') list.push(styles.paddingLg);

    return list;
  };

  if (onPress) {
    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={onPress}
        style={[getContainerStyles(), style]}
        accessibilityRole="button"
        {...props}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <View style={[getContainerStyles(), style]} {...props}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
  },
  elevated: {
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.level1,
  },
  outlined: {
    borderWidth: 1,
    borderColor: COLORS.borderMedium,
  },
  flat: {
    backgroundColor: COLORS.surfaceContainerLow,
  },

  paddingNone: {
    padding: 0,
  },
  paddingSm: {
    padding: SPACING.sm,
  },
  paddingMd: {
    padding: SPACING.md,
  },
  paddingLg: {
    padding: SPACING.lg,
  },
});
