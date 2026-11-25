import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS } from '../constants/colors';
import { RADIUS } from '../constants/radius';
import { TYPOGRAPHY } from '../constants/typography';
import { SPACING } from '../constants/spacing';

/**
 * Form Input with label, error display, prefix, and icon support.
 */
export function Input({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  helperText,
  prefix,
  leftIcon,
  rightIcon,
  onRightIconPress,
  secureTextEntry,
  keyboardType = 'default',
  maxLength,
  disabled = false,
  containerStyle,
  inputStyle,
  ...restProps
}) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <View
        style={[
          styles.inputWrapper,
          isFocused && styles.inputWrapperFocused,
          error ? styles.inputWrapperError : null,
          disabled ? styles.inputWrapperDisabled : null,
        ]}
      >
        {leftIcon ? <View style={styles.leftIconContainer}>{leftIcon}</View> : null}

        {prefix ? (
          <View style={styles.prefixContainer}>
            <Text style={styles.prefixText}>{prefix}</Text>
          </View>
        ) : null}

        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textMuted}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          maxLength={maxLength}
          editable={!disabled}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          style={[styles.input, inputStyle]}
          {...restProps}
        />

        {rightIcon ? (
          <TouchableOpacity
            onPress={onRightIconPress}
            disabled={!onRightIconPress}
            style={styles.rightIconContainer}
          >
            {rightIcon}
          </TouchableOpacity>
        ) : null}
      </View>

      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : helperText ? (
        <Text style={styles.helperText}>{helperText}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
    width: '100%',
  },
  label: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs + 2,
    fontWeight: '600',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    backgroundColor: COLORS.surfaceCard,
    borderWidth: 1,
    borderColor: COLORS.borderMedium,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.sm + 4,
  },
  inputWrapperFocused: {
    borderColor: COLORS.primaryContainer,
    borderWidth: 1.5,
  },
  inputWrapperError: {
    borderColor: COLORS.errorAccent,
    borderWidth: 1.5,
  },
  inputWrapperDisabled: {
    backgroundColor: COLORS.surfaceContainerLow,
    borderColor: COLORS.border,
  },
  leftIconContainer: {
    marginRight: SPACING.sm,
  },
  rightIconContainer: {
    marginLeft: SPACING.sm,
    padding: SPACING.xs,
  },
  prefixContainer: {
    paddingRight: SPACING.sm,
    marginRight: SPACING.xs,
    borderRightWidth: 1,
    borderRightColor: COLORS.border,
    justifyContent: 'center',
  },
  prefixText: {
    ...TYPOGRAPHY.bodyMd,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  input: {
    flex: 1,
    height: '100%',
    ...TYPOGRAPHY.bodyMd,
    color: COLORS.textPrimary,
    padding: 0,
  },
  errorText: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.errorAccent,
    marginTop: SPACING.xs,
  },
  helperText: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textMuted,
    marginTop: SPACING.xs,
  },
});
