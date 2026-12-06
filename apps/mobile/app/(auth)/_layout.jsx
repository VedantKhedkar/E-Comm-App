import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments, useRootNavigationState } from 'expo-router';
import { COLORS } from '../../src/constants/colors';
import { useAuthStore } from '../../src/store/authStore';

export default function AuthLayout() {
  const router = useRouter();
  const segments = useSegments();
  const rootNavState = useRootNavigationState();
  const navReady = Boolean(rootNavState?.key);
  const currentGroup = segments[0] || '';
  const currentScreen = segments[1] || '';

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const userRole = useAuthStore((s) => s.user?.role ?? null);
  const isRestoringSession = useAuthStore((s) => s.isRestoringSession);

  useEffect(() => {
    if (!navReady || currentGroup !== '(auth)' || isRestoringSession) return;
    if (isAuthenticated && currentScreen !== 'email-verification') {
      const target = userRole === 'DELIVERY_PARTNER' ? '/(delivery)' : '/(tabs)';
      if (router.canDismiss()) router.dismissAll();
      router.replace(target);
    }
  }, [navReady, currentGroup, currentScreen, isRestoringSession, isAuthenticated, userRole]);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: COLORS.background },
      }}
    >
      <Stack.Screen name="splash" />
      <Stack.Screen name="onboarding" />
      <Stack.Screen name="login" />
      <Stack.Screen name="otp" />
      <Stack.Screen name="register" />
      <Stack.Screen name="email-verification" />
    </Stack>
  );
}
