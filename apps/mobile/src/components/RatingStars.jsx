import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Star } from 'lucide-react-native';
import { COLORS } from '../constants/colors';
import { RADIUS } from '../constants/radius';
import { TYPOGRAPHY } from '../constants/typography';
import { SPACING } from '../constants/spacing';

/**
 * Flipkart-style Indian eCommerce rating indicator.
 * Supports compact pill badge ("4.3 ★") and full 5-star breakdown.
 */
export function RatingStars({
  rating = 0,
  count = 0,
  variant = 'badge', // 'badge' | 'stars'
  size = 'md', // 'sm' | 'md'
  showCount = true,
  style,
}) {
  const numericRating = Number(rating) || 0;

  // Rating badge background: Emerald green for >= 3.5, amber for < 3.5
  const badgeBg = numericRating >= 3.5 ? COLORS.tertiaryContainer : COLORS.secondaryContainer;

  if (variant === 'stars') {
    return (
      <View style={[styles.starsContainer, style]}>
        <View style={styles.starsRow}>
          {[1, 2, 3, 4, 5].map((starIndex) => {
            const isFilled = starIndex <= Math.round(numericRating);
            return (
              <Star
                key={starIndex}
                size={size === 'sm' ? 14 : 18}
                color={isFilled ? COLORS.secondaryAccent : COLORS.border}
                fill={isFilled ? COLORS.secondaryAccent : 'transparent'}
                style={styles.starIcon}
              />
            );
          })}
        </View>
        {showCount && count > 0 ? (
          <Text style={styles.countText}>({count.toLocaleString('en-IN')})</Text>
        ) : null}
      </View>
    );
  }

  // Compact Pill Badge (e.g. "4.3 ★")
  return (
    <View style={[styles.badgeContainer, style]}>
      <View style={[styles.badge, { backgroundColor: badgeBg }]}>
        <Text style={styles.badgeText}>{numericRating.toFixed(1)}</Text>
        <Star size={10} color={COLORS.onPrimary} fill={COLORS.onPrimary} style={styles.badgeStar} />
      </View>
      {showCount && count > 0 ? (
        <Text style={styles.countText}>({count.toLocaleString('en-IN')})</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  badgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.xs,
  },
  badgeText: {
    color: COLORS.onPrimary,
    fontSize: 11,
    fontWeight: '700',
    lineHeight: 14,
  },
  badgeStar: {
    marginLeft: 3,
  },
  countText: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textMuted,
    marginLeft: SPACING.xs + 2,
  },
  starsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starIcon: {
    marginRight: 2,
  },
});
