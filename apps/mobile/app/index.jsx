import React from 'react';
import { Redirect } from 'expo-router';
import { useAuthStore } from '../src/store/authStore';

export default function RootIndex() {
  const { isAuthenticated, isGuest, hasSeenOnboarding } = useAuthStore();

  // If user hasn't seen onboarding or is unauthenticated non-guest, launch via splash
  if (!hasSeenOnboarding || (!isAuthenticated && !isGuest)) {
    return <Redirect href="/(auth)/splash" />;
  }

  return <Redirect href="/(tabs)" />;
}
