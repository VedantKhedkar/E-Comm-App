import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Star,
  ThumbsUp,
  CheckCircle2,
  PenLine,
  Filter,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { SHADOWS } from '../../src/constants/shadows';
import { Button } from '../../src/components/Button';
import { Badge } from '../../src/components/Badge';
import { ScreenContainer } from '../../src/components/ScreenContainer';
import { useReviewStore } from '../../src/store/reviewStore';

const RATING_FILTERS = [
  { id: 'ALL', label: 'All Reviews' },
  { id: '5', label: '5 ★' },
  { id: '4', label: '4 ★' },
  { id: '3', label: '3 ★' },
  { id: 'PHOTOS', label: 'With Photos' },
];

export default function ReviewsListScreen() {
  const router = useRouter();
  const { productId } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const { getReviewsByProduct, markHelpful } = useReviewStore();

  const reviews = getReviewsByProduct(productId);
  const [selectedFilter, setSelectedFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('HELPFUL'); // 'HELPFUL' | 'NEWEST' | 'HIGHEST'

  const filteredReviews = reviews
    .filter((r) => {
      if (selectedFilter === 'ALL') return true;
      if (selectedFilter === 'PHOTOS') return r.images && r.images.length > 0;
      return r.rating === parseInt(selectedFilter, 10);
    })
    .sort((a, b) => {
      if (sortBy === 'HELPFUL') return b.helpfulCount - a.helpfulCount;
      if (sortBy === 'HIGHEST') return b.rating - a.rating;
      return 0;
    });

  // Calculate average rating
  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
      : '4.8';

  return (
    <ScreenContainer backgroundColor={COLORS.surfaceCard} statusBarStyle="dark" edges={['top']}>
      <View style={styles.screen}>
        {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          accessibilityLabel="Go back"
        >
          <ArrowLeft size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerTitleCol}>
          <Text style={styles.headerTitle}>Ratings & Reviews</Text>
          <Text style={styles.headerSub}>
            {reviews.length} Verified Patron Reviews
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Rating Summary Hero Card */}
        <View style={styles.summaryCard}>
          <View style={styles.scoreCol}>
            <Text style={styles.scoreText}>{avgRating}</Text>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((i) => (
                <Star
                  key={i}
                  size={16}
                  color={COLORS.secondary}
                  fill={COLORS.secondary}
                />
              ))}
            </View>
            <Text style={styles.ratingCountText}>
              Based on {reviews.length * 128} verified purchases
            </Text>
          </View>

          <View style={styles.summaryDivider} />

          {/* Breakdown bars */}
          <View style={styles.breakdownCol}>
            {[
              { star: 5, pct: '84%' },
              { star: 4, pct: '12%' },
              { star: 3, pct: '3%' },
              { star: 2, pct: '1%' },
              { star: 1, pct: '0%' },
            ].map((b) => (
              <View key={b.star} style={styles.barRow}>
                <Text style={styles.barStarText}>{b.star}★</Text>
                <View style={styles.barTrack}>
                  <View style={[styles.barFill, { width: b.pct }]} />
                </View>
                <Text style={styles.barPctText}>{b.pct}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Filter Pills */}
        <View style={styles.filtersSection}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filtersScroll}
          >
            {RATING_FILTERS.map((f) => {
              const isSelected = selectedFilter === f.id;
              return (
                <TouchableOpacity
                  key={f.id}
                  style={[styles.filterChip, isSelected && styles.filterChipActive]}
                  onPress={() => setSelectedFilter(f.id)}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      isSelected && styles.filterChipTextActive,
                    ]}
                  >
                    {f.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Reviews List */}
        <View style={styles.reviewsList}>
          {filteredReviews.map((rev) => (
            <View key={rev.id} style={styles.reviewCard}>
              <View style={styles.cardTopRow}>
                <Image source={{ uri: rev.avatar }} style={styles.authorAvatar} />
                <View style={styles.authorCol}>
                  <Text style={styles.authorName}>{rev.author}</Text>
                  <Text style={styles.authorLocation}>
                    {rev.authorCity} • {rev.date}
                  </Text>
                </View>

                {rev.isVerifiedBuyer ? (
                  <View style={styles.verifiedBadge}>
                    <CheckCircle2 size={12} color={COLORS.tertiary} />
                    <Text style={styles.verifiedText}>VERIFIED</Text>
                  </View>
                ) : null}
              </View>

              {/* Star Rating Badge & Title */}
              <View style={styles.ratingTitleRow}>
                <View style={styles.ratingBadge}>
                  <Text style={styles.ratingBadgeText}>{rev.rating} ★</Text>
                </View>
                <Text style={styles.reviewTitleText}>{rev.title}</Text>
              </View>

              <Text style={styles.reviewBodyText}>{rev.comment}</Text>

              {/* Photos Gallery */}
              {rev.images && rev.images.length > 0 ? (
                <View style={styles.photoRow}>
                  {rev.images.map((img, idx) => (
                    <Image key={idx} source={{ uri: img }} style={styles.reviewPhoto} />
                  ))}
                </View>
              ) : null}

              {/* Helpful Voting */}
              <View style={styles.cardFooter}>
                <TouchableOpacity
                  style={styles.helpfulBtn}
                  onPress={() => markHelpful(rev.id)}
                  activeOpacity={0.8}
                >
                  <ThumbsUp size={14} color={COLORS.primary} />
                  <Text style={styles.helpfulText}>
                    Helpful ({rev.helpfulCount})
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Floating Write a Review CTA */}
      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <Button
          title="Write a Review"
          variant="secondary"
          size="md"
          onPress={() =>
            router.push({
              pathname: '/reviews/write',
              params: { productId: productId || 'prod_banarasi_saree_01' },
            })
          }
          leftIcon={<PenLine size={18} color={COLORS.onSecondary} />}
        />
      </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.screenPadding,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
    backgroundColor: COLORS.surfaceCard,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: {
    padding: SPACING.xs,
    marginRight: SPACING.xs,
  },
  headerTitleCol: {
    flex: 1,
  },
  headerTitle: {
    ...TYPOGRAPHY.headlineSm,
    color: COLORS.textPrimary,
  },
  headerSub: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  scrollContent: {
    padding: SPACING.screenPadding,
    paddingBottom: 100,
  },
  summaryCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOWS.level1,
  },
  scoreCol: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '40%',
  },
  scoreText: {
    ...TYPOGRAPHY.displayLg,
    color: COLORS.textPrimary,
    lineHeight: 44,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 2,
    marginVertical: 4,
  },
  ratingCountText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontSize: 10,
    textAlign: 'center',
    marginTop: 2,
  },
  summaryDivider: {
    width: 1,
    backgroundColor: COLORS.border,
    marginHorizontal: SPACING.sm,
  },
  breakdownCol: {
    flex: 1,
    justifyContent: 'center',
    gap: 4,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  barStarText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    width: 20,
    fontSize: 10,
  },
  barTrack: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.surfaceContainerLow,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: COLORS.secondary,
  },
  barPctText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    width: 28,
    fontSize: 10,
    textAlign: 'right',
  },
  filtersSection: {
    marginBottom: SPACING.md,
  },
  filtersScroll: {
    gap: SPACING.xs + 2,
  },
  filterChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surfaceCard,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterChipActive: {
    backgroundColor: COLORS.primaryFixed,
    borderColor: COLORS.primary,
  },
  filterChipText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  reviewsList: {
    gap: SPACING.sm + 2,
  },
  reviewCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.level1,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs + 2,
  },
  authorAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.surfaceContainerLow,
    marginRight: SPACING.sm,
  },
  authorCol: {
    flex: 1,
  },
  authorName: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  authorLocation: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.savingsBg,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
    gap: 2,
  },
  verifiedText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.tertiary,
    fontSize: 9,
    fontWeight: '800',
  },
  ratingTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: 4,
  },
  ratingBadge: {
    backgroundColor: COLORS.tertiary,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
  },
  ratingBadgeText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.onTertiary,
    fontWeight: '700',
    fontSize: 11,
  },
  reviewTitleText: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '700',
    flex: 1,
  },
  reviewBodyText: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textPrimary,
    lineHeight: 20,
    marginTop: 2,
  },
  photoRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  reviewPhoto: {
    width: 72,
    height: 72,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceContainerLow,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.xs + 2,
    marginTop: SPACING.sm,
  },
  helpfulBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 2,
  },
  helpfulText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.primary,
    fontWeight: '600',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.surfaceCard,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    padding: SPACING.screenPadding,
    ...SHADOWS.level2,
  },
});
