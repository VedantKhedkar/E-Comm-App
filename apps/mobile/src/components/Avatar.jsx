import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { User } from 'lucide-react-native';
import { COLORS } from '../constants/colors';
import { RADIUS } from '../constants/radius';

/**
 * User Avatar component supporting image URIs, fallback initials, or Lucide user icon.
 */
export function Avatar({
  uri,
  name,
  size = 'md', // 'sm' | 'md' | 'lg' | 'xl'
  style,
}) {
  const getInitials = (text) => {
    if (!text) return '';
    const parts = text.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return text.substring(0, 2).toUpperCase();
  };

  const dimension = {
    sm: 32,
    md: 40,
    lg: 56,
    xl: 72,
  }[size] || 40;

  const iconSize = {
    sm: 16,
    md: 20,
    lg: 28,
    xl: 36,
  }[size] || 20;

  const fontSize = {
    sm: 12,
    md: 14,
    lg: 20,
    xl: 26,
  }[size] || 14;

  const containerStyle = {
    width: dimension,
    height: dimension,
    borderRadius: RADIUS.full,
  };

  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={[styles.image, containerStyle, style]}
        resizeMode="cover"
      />
    );
  }

  return (
    <View style={[styles.fallbackContainer, containerStyle, style]}>
      {name ? (
        <Text style={[styles.initialsText, { fontSize }]}>
          {getInitials(name)}
        </Text>
      ) : (
        <User size={iconSize} color={COLORS.primaryContainer} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    backgroundColor: COLORS.surfaceContainerLow,
  },
  fallbackContainer: {
    backgroundColor: COLORS.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  initialsText: {
    color: COLORS.primaryContainer,
    fontWeight: '700',
  },
});
