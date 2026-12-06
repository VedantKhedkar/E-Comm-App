import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments, useRootNavigationState } from 'expo-router';
import { useAuthStore } from '../../src/store/authStore';

export default function DeliveryAuthLayout() {
  const router = useRouter();
  const segments = useSegments();
  const rootNavState = useRootNavigationState();
  const navReady = Boolean(rootNavState?.key);
  const currentGroup = segments[0] || '';

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const userRole = useAuthStore((s) => s.user?.role ?? null);
  const isRestoringSession = useAuthStore((s) => s.isRestoringSession);

  useEffect(() => {
    if (!navReady || currentGroup !== '(delivery-auth)' || isRestoringSession) return;
    if (isAuthenticated) {
      const target = userRole === 'DELIVERY_PARTNER' ? '/(delivery)' : '/(tabs)';
      if (router.canDismiss()) router.dismissAll();
      router.replace(target);
    }
  }, [navReady, currentGroup, isRestoringSession, isAuthenticated, userRole]);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#F8FAFC' },
      }}
    >
      <Stack.Screen name="login" />
    </Stack>
  );
}
