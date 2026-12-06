import React, { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { useRouter, useRootNavigationState } from 'expo-router';
import { useAuthStore } from '../src/store/authStore';

export default function RootIndex() {
  const router = useRouter();
  const rootNavState = useRootNavigationState();
  const navReady = Boolean(rootNavState?.key);
  const redirectedRef = useRef(false);

  useEffect(() => {
    if (!navReady || redirectedRef.current) return;
    redirectedRef.current = true;

    const { isAuthenticated, isGuest, hasSeenOnboarding, user } = useAuthStore.getState();

    // If user hasn't seen onboarding or is unauthenticated non-guest, launch via splash
    if (!hasSeenOnboarding || (!isAuthenticated && !isGuest)) {
      router.replace('/(auth)/splash');
    } else if (isAuthenticated && user?.role === 'DELIVERY_PARTNER') {
      router.replace('/(delivery)');
    } else {
      router.replace('/(tabs)');
    }
  }, [navReady]);

  return <View style={{ flex: 1, backgroundColor: '#FFFFFF' }} />;
}
