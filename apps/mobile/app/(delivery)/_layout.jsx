import React, { useEffect, useRef } from 'react';
import { Tabs, useRouter, useSegments, useRootNavigationState } from 'expo-router';
import { Platform, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  LayoutDashboard,
  Package,
  IndianRupee,
  User,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SHADOWS } from '../../src/constants/shadows';
import { useAuthStore } from '../../src/store/authStore';

export default function DeliveryLayout() {
  const router = useRouter();
  const segments = useSegments();
  const rootNavState = useRootNavigationState();
  const navReady = Boolean(rootNavState?.key);
  const currentGroup = segments[0] || '';
  const insets = useSafeAreaInsets();

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const userRole = useAuthStore((s) => s.user?.role ?? null);
  const isRestoringSession = useAuthStore((s) => s.isRestoringSession);
  const logout = useAuthStore((s) => s.logout);

  const handledTargetRef = useRef('');

  useEffect(() => {
    if (!navReady || currentGroup !== '(delivery)' || isRestoringSession) {
      return;
    }

    if (!isAuthenticated) {
      if (handledTargetRef.current !== 'login') {
        handledTargetRef.current = 'login';
        router.replace('/(delivery-auth)/login');
      }
      return;
    }

    if (userRole && userRole !== 'DELIVERY_PARTNER') {
      if (handledTargetRef.current !== 'mismatch') {
        handledTargetRef.current = 'mismatch';
        logout().finally(() => {
          Alert.alert(
            'Access Denied',
            'Customer accounts cannot access delivery partner screens. You have been logged out.'
          );
          router.replace('/(auth)/login');
        });
      }
      return;
    }

    handledTargetRef.current = '';
  }, [navReady, currentGroup, isRestoringSession, isAuthenticated, userRole]);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primaryContainer,
        tabBarInactiveTintColor: '#64748B',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#E2E8F0',
          height: Platform.OS === 'ios' ? 60 + insets.bottom : 56 + insets.bottom,
          paddingBottom: Math.max(insets.bottom, 10),
          paddingTop: 8,
          ...SHADOWS.level1,
        },
        tabBarLabelStyle: {
          fontFamily: TYPOGRAPHY.fontFamily.medium,
          fontSize: 11,
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, size }) => (
            <LayoutDashboard size={size || 22} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="orders"
        options={{
          title: 'Orders',
          tabBarIcon: ({ color, size }) => (
            <Package size={size || 22} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="earnings"
        options={{
          title: 'Earnings',
          tabBarIcon: ({ color, size }) => (
            <IndianRupee size={size || 22} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <User size={size || 22} color={color} />
          ),
        }}
      />

      {/* Hidden Stack Routes inside (delivery) */}
      <Tabs.Screen
        name="orders/[id]"
        options={{
          href: null,
          tabBarStyle: { display: 'none' },
        }}
      />
      <Tabs.Screen
        name="navigation"
        options={{
          href: null,
          tabBarStyle: { display: 'none' },
        }}
      />
      <Tabs.Screen
        name="status-update"
        options={{
          href: null,
          tabBarStyle: { display: 'none' },
        }}
      />
      <Tabs.Screen
        name="otp-handover"
        options={{
          href: null,
          tabBarStyle: { display: 'none' },
        }}
      />
      <Tabs.Screen
        name="failed-delivery"
        options={{
          href: null,
          tabBarStyle: { display: 'none' },
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          href: null,
          tabBarStyle: { display: 'none' },
        }}
      />
    </Tabs>
  );
}
