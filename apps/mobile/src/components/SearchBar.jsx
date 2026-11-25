import React from 'react';
import { View, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import { Search, X, Mic, Camera } from 'lucide-react-native';
import { COLORS } from '../constants/colors';
import { RADIUS } from '../constants/radius';
import { TYPOGRAPHY } from '../constants/typography';
import { SPACING } from '../constants/spacing';
import { SHADOWS } from '../constants/shadows';

/**
 * Sticky-Feel Search & Scan Bar from Stitch UI specifications.
 */
export function SearchBar({
  value,
  onChangeText,
  onSubmit,
  onClear,
  onMicPress,
  onCameraPress,
  placeholder = 'Search products, brands and more...',
  style,
  autoFocus = false,
}) {
  return (
    <View style={[styles.container, style]}>
      <Search size={20} color={COLORS.primaryContainer} style={styles.searchIcon} />

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={COLORS.textMuted}
        returnKeyType="search"
        onSubmitEditing={onSubmit}
        autoFocus={autoFocus}
        style={styles.input}
      />

      {value && value.length > 0 ? (
        <TouchableOpacity
          onPress={onClear}
          style={styles.iconButton}
          accessibilityLabel="Clear search"
          accessibilityRole="button"
        >
          <X size={18} color={COLORS.textMuted} />
        </TouchableOpacity>
      ) : null}

      {onMicPress || onCameraPress ? (
        <View style={styles.actionGroup}>
          {onMicPress ? (
            <TouchableOpacity
              onPress={onMicPress}
              style={styles.iconButton}
              accessibilityLabel="Voice search"
              accessibilityRole="button"
            >
              <Mic size={18} color={COLORS.textSecondary} />
            </TouchableOpacity>
          ) : null}

          {onMicPress && onCameraPress ? <View style={styles.divider} /> : null}

          {onCameraPress ? (
            <TouchableOpacity
              onPress={onCameraPress}
              style={styles.iconButton}
              accessibilityLabel="Visual search"
              accessibilityRole="button"
            >
              <Camera size={18} color={COLORS.secondaryContainer} />
            </TouchableOpacity>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.sm + 4,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.level1,
  },
  searchIcon: {
    marginRight: SPACING.sm,
  },
  input: {
    flex: 1,
    height: '100%',
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textPrimary,
    padding: 0,
  },
  actionGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: SPACING.xs,
  },
  iconButton: {
    padding: SPACING.xs,
    justifyContent: 'center',
    alignItems: 'center',
  },
  divider: {
    width: 1,
    height: 16,
    backgroundColor: COLORS.border,
    marginHorizontal: SPACING.xs,
  },
});
