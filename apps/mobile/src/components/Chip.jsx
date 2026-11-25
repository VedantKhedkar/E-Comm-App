import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { Check, X } from 'lucide-react-native';
import { COLORS } from '../constants/colors';
import { RADIUS } from '../constants/radius';
import { TYPOGRAPHY } from '../constants/typography';
import { SPACING } from '../constants/spacing';

/**
 * Filter & category selector chip.
 */
export function Chip({
  label,
  selected = false,
  onPress,
  onRemove,
  icon,
  style,
  textStyle,
}) {
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      style={[
        styles.chip,
        selected ? styles.chipSelected : styles.chipUnselected,
        style,
      ]}
      accessibilityRole="button"
      accessibilityState={{ selected }}
    >
      {selected ? (
        <Check size={14} color={COLORS.onPrimary} style={styles.leftIcon} />
      ) : icon ? (
        <View style={styles.leftIcon}>{icon}</View>
      ) : null}

      <Text
        style={[
          styles.label,
          selected ? styles.labelSelected : styles.labelUnselected,
          textStyle,
        ]}
      >
        {label}
      </Text>

      {onRemove ? (
        <TouchableOpacity onPress={onRemove} style={styles.removeBtn}>
          <X size={14} color={selected ? COLORS.onPrimary : COLORS.textMuted} />
        </TouchableOpacity>
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md - 2,
    paddingVertical: SPACING.xs + 2,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    marginRight: SPACING.sm,
    marginBottom: SPACING.xs,
    minHeight: 34,
  },
  chipUnselected: {
    backgroundColor: COLORS.surfaceCard,
    borderColor: COLORS.border,
  },
  chipSelected: {
    backgroundColor: COLORS.primaryContainer,
    borderColor: COLORS.primaryContainer,
  },
  leftIcon: {
    marginRight: 6,
  },
  label: {
    ...TYPOGRAPHY.labelMd,
  },
  labelUnselected: {
    color: COLORS.textPrimary,
  },
  labelSelected: {
    color: COLORS.onPrimary,
    fontWeight: '700',
  },
  removeBtn: {
    marginLeft: 6,
    padding: 2,
  },
});
