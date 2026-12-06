import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Platform, Alert } from 'react-native';
import { Tabs, useRouter, useSegments, useRootNavigationState } from 'expo-router';
import { Home, LayoutGrid, Heart, ShoppingBag, User } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { RADIUS } from '../../src/constants/radius';
import { useCartStore } from '../../src/store/cartStore';
import { useAuthStore } from '../../src/store/authStore';

export default function TabLayout() {
  const router = useRouter();
  const segments = useSegments();
  const rootNavState = useRootNavigationState();
  const navReady = Boolean(rootNavState?.key);
  const currentGroup = segments[0] || '';
  const insets = useSafeAreaInsets();

  const totalCartCount = useCartStore((state) => state.getTotalCount());
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const userRole = useAuthStore((s) => s.user?.role ?? null);
  const isRestoringSession = useAuthStore((s) => s.isRestoringSession);
  const logout = useAuthStore((s) => s.logout);
  const mismatchHandledRef = useRef(false);

  useEffect(() => {
    if (!navReady || currentGroup !== '(tabs)' || isRestoringSession) {
      return;
    }

    const isRoleMismatch = Boolean(
      isAuthenticated && userRole && userRole !== 'CUSTOMER'
    );

    if (isRoleMismatch && !mismatchHandledRef.current) {
      mismatchHandledRef.current = true;
      logout().finally(() => {
        Alert.alert(
          'Access Denied',
          'This session is not authorized for customer screens. You have been logged out.'
        );
        router.replace('/(auth)/login');
      });
    } else if (!isRoleMismatch) {
      mismatchHandledRef.current = false;
    }
  }, [navReady, currentGroup, isRestoringSession, isAuthenticated, userRole]);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primaryContainer,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: [styles.tabBar, { paddingBottom: Math.max(insets.bottom, 10), height: Platform.OS === 'ios' ? 60 + insets.bottom : 56 + insets.bottom }],
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarItemStyle: styles.tabBarItem,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <Home
              size={22}
              color={color}
              strokeWidth={focused ? 2.25 : 1.75}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="categories"
        options={{
          title: 'Categories',
          tabBarIcon: ({ color, focused }) => (
            <LayoutGrid
              size={22}
              color={color}
              strokeWidth={focused ? 2.25 : 1.75}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="wishlist"
        options={{
          title: 'Wishlist',
          tabBarIcon: ({ color, focused }) => (
            <Heart
              size={22}
              color={color}
              strokeWidth={focused ? 2.25 : 1.75}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: 'Cart',
          tabBarIcon: ({ color, focused }) => (
            <View style={styles.cartIconWrapper}>
              <ShoppingBag
                size={22}
                color={color}
                strokeWidth={focused ? 2.25 : 1.75}
              />
              {totalCartCount > 0 ? (
                <View style={styles.cartBadge}>
                  <Text style={styles.cartBadgeText}>
                    {totalCartCount > 99 ? '99+' : totalCartCount}
                  </Text>
                </View>
              ) : null}
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: 'Account',
          tabBarIcon: ({ color, focused }) => (
            <User
              size={22}
              color={color}
              strokeWidth={focused ? 2.25 : 1.75}
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    paddingTop: 8,
    backgroundColor: COLORS.surfaceCard,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    elevation: 8,
    shadowColor: '#0B1C30',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
  },
  tabBarLabel: {
    ...TYPOGRAPHY.labelXs,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600',
    marginTop: 2,
  },
  tabBarItem: {
    paddingVertical: 2,
  },
  cartIconWrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBadge: {
    position: 'absolute',
    top: -4,
    right: -10,
    backgroundColor: COLORS.secondaryContainer,
    borderRadius: RADIUS.full,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  cartBadgeText: {
    color: COLORS.onSecondary,
    fontSize: 9,
    fontWeight: '700',
  },
});
