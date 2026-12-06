import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, initialWindowMetrics } from 'react-native-safe-area-context';
import { QueryClientProvider } from '@tanstack/react-query';
import { COLORS } from '../src/constants/colors';
import { queryClient } from '../src/lib/queryClient';

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <StatusBar style="dark" backgroundColor={COLORS.surfaceCard} />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: COLORS.background },
          }}
        >
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="(delivery)" options={{ headerShown: false }} />
          <Stack.Screen name="(delivery-auth)" options={{ headerShown: false }} />
          <Stack.Screen name="search" options={{ headerShown: false }} />
          <Stack.Screen name="plp" options={{ headerShown: false }} />
          <Stack.Screen name="product-details" options={{ headerShown: false }} />
          <Stack.Screen name="checkout/shipping" options={{ headerShown: false }} />
          <Stack.Screen name="checkout/payment" options={{ headerShown: false }} />
          <Stack.Screen name="checkout/success" options={{ headerShown: false }} />
          <Stack.Screen name="orders/index" options={{ headerShown: false }} />
          <Stack.Screen name="orders/[id]" options={{ headerShown: false }} />
          <Stack.Screen name="orders/return" options={{ headerShown: false }} />
          <Stack.Screen name="orders/refund-status" options={{ headerShown: false }} />
          <Stack.Screen name="orders/invoice" options={{ headerShown: false }} />
          <Stack.Screen name="reviews/index" options={{ headerShown: false }} />
          <Stack.Screen name="reviews/write" options={{ headerShown: false }} />
          <Stack.Screen name="account/addresses" options={{ headerShown: false }} />
          <Stack.Screen name="account/edit-profile" options={{ headerShown: false }} />
          <Stack.Screen name="account/notifications" options={{ headerShown: false }} />
          <Stack.Screen name="account/policies" options={{ headerShown: false }} />
          <Stack.Screen name="account/settings" options={{ headerShown: false }} />
          <Stack.Screen name="account/support" options={{ headerShown: false }} />
          <Stack.Screen name="account/tickets" options={{ headerShown: false }} />
          <Stack.Screen name="screen-index" options={{ headerShown: false }} />
          <Stack.Screen
            name="design-system"
            options={{
              headerShown: true,
              title: 'Design System Showcase',
              headerTintColor: COLORS.textPrimary,
              headerStyle: { backgroundColor: COLORS.surfaceCard },
            }}
          />
        </Stack>
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}
