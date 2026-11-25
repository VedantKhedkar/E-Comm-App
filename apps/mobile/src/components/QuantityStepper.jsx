import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Minus, Plus, Trash2 } from 'lucide-react-native';
import { COLORS } from '../constants/colors';
import { RADIUS } from '../constants/radius';
import { TYPOGRAPHY } from '../constants/typography';
import { SPACING } from '../constants/spacing';

/**
 * Compact Quantity Stepper for Cart and Product Details.
 */
export function QuantityStepper({
  value = 1,
  min = 1,
  max = 10,
  onChange,
  onDelete,
  size = 'md', // 'sm' | 'md'
  disabled = false,
  style,
}) {
  const handleDecrement = () => {
    if (value <= min) {
      if (onDelete) {
        onDelete();
      }
    } else {
      onChange(value - 1);
    }
  };

  const handleIncrement = () => {
    if (value < max) {
      onChange(value + 1);
    }
  };

  const isAtMin = value <= min;
  const isAtMax = value >= max;

  return (
    <View style={[styles.container, styles[`size_${size}`], style]}>
      <TouchableOpacity
        onPress={handleDecrement}
        disabled={disabled || (isAtMin && !onDelete)}
        style={[
          styles.button,
          disabled || (isAtMin && !onDelete) ? styles.buttonDisabled : null,
        ]}
        accessibilityLabel={isAtMin && onDelete ? 'Remove item' : 'Decrease quantity'}
        accessibilityRole="button"
      >
        {isAtMin && onDelete ? (
          <Trash2 size={size === 'sm' ? 14 : 16} color={COLORS.errorAccent} />
        ) : (
          <Minus
            size={size === 'sm' ? 14 : 16}
            color={isAtMin ? COLORS.textMuted : COLORS.textPrimary}
          />
        )}
      </TouchableOpacity>

      <View style={styles.valueContainer}>
        <Text style={[styles.valueText, size === 'sm' ? styles.valueTextSm : null]}>
          {value}
        </Text>
      </View>

      <TouchableOpacity
        onPress={handleIncrement}
        disabled={disabled || isAtMax}
        style={[styles.button, disabled || isAtMax ? styles.buttonDisabled : null]}
        accessibilityLabel="Increase quantity"
        accessibilityRole="button"
      >
        <Plus
          size={size === 'sm' ? 14 : 16}
          color={isAtMax ? COLORS.textMuted : COLORS.textPrimary}
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderMedium,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceCard,
    alignSelf: 'flex-start',
  },
  size_sm: {
    height: 32,
  },
  size_md: {
    height: 38,
  },
  button: {
    paddingHorizontal: SPACING.sm + 2,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  valueContainer: {
    minWidth: 32,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xs,
  },
  valueText: {
    ...TYPOGRAPHY.labelLg,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  valueTextSm: {
    ...TYPOGRAPHY.labelMd,
    fontWeight: '700',
  },
});
