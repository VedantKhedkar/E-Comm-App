import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react-native';
import { COLORS } from '../constants/colors';
import { RADIUS } from '../constants/radius';
import { TYPOGRAPHY } from '../constants/typography';
import { SPACING } from '../constants/spacing';
import { SHADOWS } from '../constants/shadows';

/**
 * Floating Toast notification banner.
 */
export function Toast({
  visible = true,
  message,
  variant = 'success', // 'success' | 'error' | 'warning' | 'info'
  onDismiss,
  style,
}) {
  if (!visible || !message) return null;

  const getIcon = () => {
    switch (variant) {
      case 'success':
        return <CheckCircle2 size={20} color={COLORS.tertiaryAccent} />;
      case 'error':
        return <AlertCircle size={20} color={COLORS.errorAccent} />;
      case 'warning':
        return <AlertTriangle size={20} color={COLORS.warning} />;
      case 'info':
      default:
        return <Info size={20} color={COLORS.primaryContainer} />;
    }
  };

  return (
    <View style={[styles.toastContainer, styles[`variant_${variant}`], style]}>
      <View style={styles.iconContainer}>{getIcon()}</View>
      <Text style={styles.message} numberOfLines={2}>
        {message}
      </Text>
      {onDismiss ? (
        <TouchableOpacity
          onPress={onDismiss}
          style={styles.dismissBtn}
          accessibilityLabel="Dismiss notification"
          accessibilityRole="button"
        >
          <X size={16} color={COLORS.textMuted} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  toastContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 4,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surfaceCard,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.level2,
    marginHorizontal: SPACING.screenPadding,
    marginVertical: SPACING.xs,
  },
  iconContainer: {
    marginRight: SPACING.sm,
  },
  message: {
    flex: 1,
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
  },
  dismissBtn: {
    padding: SPACING.xs,
    marginLeft: SPACING.xs,
  },

  variant_success: {
    borderLeftWidth: 4,
    borderLeftColor: COLORS.tertiaryAccent,
  },
  variant_error: {
    borderLeftWidth: 4,
    borderLeftColor: COLORS.errorAccent,
  },
  variant_warning: {
    borderLeftWidth: 4,
    borderLeftColor: COLORS.warning,
  },
  variant_info: {
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primaryContainer,
  },
});
