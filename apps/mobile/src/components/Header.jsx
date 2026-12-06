import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ChevronLeft, ShoppingBag, Heart, Search } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../constants/colors';
import { TYPOGRAPHY } from '../constants/typography';
import { SPACING } from '../constants/spacing';
import { RADIUS } from '../constants/radius';

/**
 * Top App Bar Header with title, back action, and quick eCommerce action icons.
 */
export function Header({
  title,
  subtitle,
  showBack = false,
  onBack,
  rightActions,
  onSearchPress,
  onWishlistPress,
  onCartPress,
  cartCount = 0,
  style,
}) {
  const insets = useSafeAreaInsets();
  const topPad = insets.top;

  return (
    <View style={[styles.header, { paddingTop: topPad, minHeight: 56 + topPad }, style]}>
      <View style={styles.leftContainer}>
        {showBack ? (
          <TouchableOpacity
            onPress={onBack}
            style={styles.backButton}
            accessibilityLabel="Go back"
            accessibilityRole="button"
          >
            <ChevronLeft size={24} color={COLORS.textPrimary} />
          </TouchableOpacity>
        ) : null}

        <View style={styles.titleContainer}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={styles.subtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>

      <View style={styles.rightContainer}>
        {rightActions || (
          <>
            {onSearchPress ? (
              <TouchableOpacity
                onPress={onSearchPress}
                style={styles.actionBtn}
                accessibilityLabel="Search"
                accessibilityRole="button"
              >
                <Search size={22} color={COLORS.textPrimary} />
              </TouchableOpacity>
            ) : null}

            {onWishlistPress ? (
              <TouchableOpacity
                onPress={onWishlistPress}
                style={styles.actionBtn}
                accessibilityLabel="Wishlist"
                accessibilityRole="button"
              >
                <Heart size={22} color={COLORS.textPrimary} />
              </TouchableOpacity>
            ) : null}

            {onCartPress ? (
              <TouchableOpacity
                onPress={onCartPress}
                style={styles.actionBtn}
                accessibilityLabel="Cart"
                accessibilityRole="button"
              >
                <View>
                  <ShoppingBag size={22} color={COLORS.textPrimary} />
                  {cartCount > 0 ? (
                    <View style={styles.cartBadge}>
                      <Text style={styles.cartBadgeText}>
                        {cartCount > 99 ? '99+' : cartCount}
                      </Text>
                    </View>
                  ) : null}
                </View>
              </TouchableOpacity>
            ) : null}
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.screenPadding,
    paddingBottom: 8,
    backgroundColor: COLORS.surfaceCard,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  leftContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  backButton: {
    padding: SPACING.xs,
    marginRight: SPACING.xs,
    marginLeft: -SPACING.xs,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    ...TYPOGRAPHY.headlineSm,
    fontSize: 18,
    lineHeight: 24,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  subtitle: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textMuted,
  },
  rightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionBtn: {
    padding: SPACING.xs,
    marginLeft: SPACING.sm,
  },
  cartBadge: {
    position: 'absolute',
    top: -5,
    right: -8,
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
