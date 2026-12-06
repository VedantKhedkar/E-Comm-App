import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Link, Stack } from 'expo-router';
import { COLORS } from '../src/constants/colors';
import { TYPOGRAPHY } from '../src/constants/typography';
import { SPACING } from '../src/constants/spacing';
import { ScreenContainer } from '../src/components/ScreenContainer';

export default function NotFoundScreen() {
  return (
    <ScreenContainer backgroundColor={COLORS.background} statusBarStyle="dark" edges={['top', 'bottom']}>
      <Stack.Screen options={{ title: 'Page Not Found' }} />
      <View style={styles.container}>
        <Text style={styles.title}>This screen doesn't exist.</Text>
        <Link href="/(tabs)" style={styles.link}>
          <Text style={styles.linkText}>Go to Home Screen</Text>
        </Link>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
    backgroundColor: COLORS.background,
  },
  title: {
    ...TYPOGRAPHY.headlineSm,
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  link: {
    marginTop: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  linkText: {
    ...TYPOGRAPHY.labelLg,
    color: COLORS.primaryContainer,
    fontWeight: '700',
  },
});
