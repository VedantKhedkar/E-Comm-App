import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { COLORS } from '../constants/colors';
import { TYPOGRAPHY } from '../constants/typography';
import { SPACING } from '../constants/spacing';

/**
 * Reusable Section Header with title, subtitle, and action link.
 */
export function SectionHeader({
  title,
  subtitle,
  actionText = 'View All',
  onActionPress,
  rightElement,
  style,
}) {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.titleContainer}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>

      {rightElement ||
        (onActionPress ? (
          <TouchableOpacity
            onPress={onActionPress}
            style={styles.actionButton}
            accessibilityRole="button"
          >
            <Text style={styles.actionText}>{actionText}</Text>
            <ChevronRight size={16} color={COLORS.primaryContainer} />
          </TouchableOpacity>
        ) : null)}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    ...TYPOGRAPHY.headlineSm,
    fontSize: 18,
    lineHeight: 24,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  subtitle: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.xs,
    paddingLeft: SPACING.sm,
  },
  actionText: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.primaryContainer,
    fontWeight: '700',
    marginRight: 2,
  },
});
