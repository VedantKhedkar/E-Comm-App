import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  TextInput,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Star,
  Camera,
  Check,
  CheckCircle2,
  X,
  Coins,
  Send,
  HelpCircle,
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
import { useAuthStore } from '../../src/store/authStore';
import { productService } from '../../src/services/productService';
import { reviewService } from '../../src/lib/api/services/reviewService';

const RATING_LABELS = {
  0: 'Tap a star to rate',
  1: '1.0 - Needs Improvement',
  2: '2.0 - Below Expectations',
  3: '3.0 - Decent Quality',
  4: '4.0 - Very Good',
  5: '5.0 - Outstanding!',
};

export default function WriteReviewScreen() {
  const router = useRouter();
  const { productId, orderItemId, productName, productImage, deliveredAt } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const { addReview } = useReviewStore();
  const { user } = useAuthStore();

  const [productTitle, setProductTitle] = useState(productName || '');
  const [productThumb, setProductThumb] = useState(productImage || '');
  const [rating, setRating] = useState(0);
  const [headline, setHeadline] = useState('');
  const [reviewBody, setReviewBody] = useState('');
  const [recommend, setRecommend] = useState(true);

  // Generic attribute ratings
  const [productQuality, setProductQuality] = useState('Good');
  const [matchesDescription, setMatchesDescription] = useState('As Shown in Photos');
  const [packaging, setPackaging] = useState('Well Packaged');

  const [photos, setPhotos] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorText, setErrorText] = useState('');

  React.useEffect(() => {
    if (productId && (!productTitle || !productThumb)) {
      productService.getProductById(productId).then((p) => {
        if (p) {
          if (!productTitle) setProductTitle(p.title || p.name || '');
          if (!productThumb) setProductThumb(p.image || p.thumbnailUrl || '');
        }
      }).catch(() => {});
    }
  }, [productId]);

  const handleAddPhoto = () => {
    if (photos.length >= 5) {
      Alert.alert('Maximum Photos', 'You can upload up to 5 photos.');
      return;
    }
    // Simulate adding photo
    setPhotos([
      ...photos,
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80',
    ]);
  };

  const handleRemovePhoto = (index) => {
    setPhotos(photos.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async () => {
    if (rating < 1 || rating > 5) {
      setErrorText('Please select a star rating between 1 and 5.');
      return;
    }
    if (!headline.trim()) {
      setErrorText('Please enter a review headline.');
      return;
    }
    if (!reviewBody.trim()) {
      setErrorText('Please write your detailed feedback.');
      return;
    }

    setIsSubmitting(true);
    setErrorText('');

    try {
      if (orderItemId) {
        await reviewService.createReview({
          orderItemId,
          rating,
          title: headline.trim(),
          comment: reviewBody.trim(),
          images: photos,
        });
      }
      addReview({
        productId: productId || '',
        rating,
        title: headline.trim(),
        comment: reviewBody.trim(),
        author: user?.name || 'Customer',
        avatar: user?.avatarUrl,
        images: photos,
        attributes: {
          productQuality,
          matchesDescription,
          packaging,
        },
      });
      setIsSubmitting(false);
      router.back();
    } catch (err) {
      setIsSubmitting(false);
      setErrorText(err.message || 'Failed to submit review. Please try again.');
    }
  };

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
          <Text style={styles.headerTitle}>Rate & Review</Text>
          <Text style={styles.headerSub}>Verified Indian Patron Review</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Product Summary Mini Card */}
        <View style={styles.productCard}>
          {productThumb ? (
            <Image source={{ uri: productThumb }} style={styles.productThumb} />
          ) : (
            <View style={[styles.productThumb, { backgroundColor: '#F1F5F9' }]} />
          )}
          <View style={styles.productInfo}>
            <View style={styles.giBadge}>
              <Text style={styles.giBadgeText}>Verified Purchase</Text>
            </View>
            <Text style={styles.productTitle} numberOfLines={2}>
              {productTitle || 'Product Review'}
            </Text>
            {deliveredAt ? (
              <View style={styles.deliveredRow}>
                <CheckCircle2 size={12} color={COLORS.tertiary} />
                <Text style={styles.deliveredText}>
                  Delivered on {new Date(deliveredAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </Text>
              </View>
            ) : null}
          </View>
        </View>

        {/* Overall Star Rating Section */}
        <View style={styles.ratingCard}>
          <Text style={styles.ratingPrompt}>
            How would you rate this product?
          </Text>

          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((starVal) => (
              <TouchableOpacity
                key={starVal}
                onPress={() => setRating(starVal)}
                style={styles.starBtn}
                activeOpacity={0.7}
              >
                <Star
                  size={36}
                  color={starVal <= rating ? COLORS.secondary : COLORS.border}
                  fill={starVal <= rating ? COLORS.secondary : 'transparent'}
                />
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.ratingLabelPill}>
            <Text style={styles.ratingLabelText}>{RATING_LABELS[rating]}</Text>
          </View>
          <Text style={styles.tapNote}>Tap a star to adjust rating</Text>
        </View>

        {/* Detailed Attribute Ratings */}
        <View style={styles.attributesCard}>
          <Text style={styles.attrHeading}>Rate specific aspects</Text>
          <Text style={styles.attrSub}>
            Share quick details to help other shoppers.
          </Text>

          {/* Product Quality */}
          <Text style={styles.chipGroupLabel}>Product Quality</Text>
          <View style={styles.chipsRow}>
            {['Average', 'Good', 'Excellent'].map((opt) => (
              <TouchableOpacity
                key={opt}
                style={[
                  styles.chip,
                  productQuality === opt && styles.chipActive,
                ]}
                onPress={() => setProductQuality(opt)}
              >
                <Text
                  style={[
                    styles.chipText,
                    productQuality === opt && styles.chipTextActive,
                  ]}
                >
                  {opt}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Matches Description */}
          <Text style={styles.chipGroupLabel}>Matches Photos & Description</Text>
          <View style={styles.chipsRow}>
            {['As Shown in Photos', 'Slightly Different'].map((opt) => (
              <TouchableOpacity
                key={opt}
                style={[
                  styles.chip,
                  matchesDescription === opt && styles.chipActive,
                ]}
                onPress={() => setMatchesDescription(opt)}
              >
                <Text
                  style={[
                    styles.chipText,
                    matchesDescription === opt && styles.chipTextActive,
                  ]}
                >
                  {opt}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Packaging */}
          <Text style={styles.chipGroupLabel}>Packaging</Text>
          <View style={styles.chipsRow}>
            {['Well Packaged', 'Standard Packaging'].map((opt) => (
              <TouchableOpacity
                key={opt}
                style={[
                  styles.chip,
                  packaging === opt && styles.chipActive,
                ]}
                onPress={() => setPackaging(opt)}
              >
                <Text
                  style={[
                    styles.chipText,
                    packaging === opt && styles.chipTextActive,
                  ]}
                >
                  {opt}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Photo Upload Section */}
        <View style={styles.uploadCard}>
          <Text style={styles.attrHeading}>Add Photos</Text>
          <Text style={styles.attrSub}>
            Help other customers see the product up close.
          </Text>

          <View style={styles.photosGrid}>
            {photos.map((uri, idx) => (
              <View key={idx} style={styles.photoThumbWrap}>
                <Image source={{ uri }} style={styles.photoThumb} />
                <TouchableOpacity
                  style={styles.removePhotoBtn}
                  onPress={() => handleRemovePhoto(idx)}
                >
                  <X size={14} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            ))}

            {photos.length < 5 ? (
              <TouchableOpacity
                style={styles.addPhotoBtn}
                onPress={handleAddPhoto}
                activeOpacity={0.8}
              >
                <Camera size={24} color={COLORS.primary} />
                <Text style={styles.addPhotoText}>+ Add Photo</Text>
                <Text style={styles.photoLimitText}>Max 5</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        {/* Written Review Section */}
        <View style={styles.inputCard}>
          <Text style={styles.inputLabel}>Review Headline *</Text>
          <TextInput
            style={styles.textInput}
            placeholder="e.g. Royal drape, heirloom quality!"
            value={headline}
            onChangeText={setHeadline}
          />

          <View style={styles.bodyLabelRow}>
            <Text style={styles.inputLabel}>Detailed Feedback *</Text>
            <Text style={styles.charCount}>
              {reviewBody.length} / 1000 characters
            </Text>
          </View>
          <TextInput
            style={styles.textArea}
            placeholder="Write your honest review regarding the weave, handfeel, authenticity, packaging, and delivery..."
            value={reviewBody}
            onChangeText={setReviewBody}
            multiline={true}
            numberOfLines={5}
            maxLength={1000}
            textAlignVertical="top"
          />
        </View>

        {/* Buyer Recommendation Radio */}
        <View style={styles.recommendCard}>
          <Text style={styles.recommendPrompt}>
            Would you recommend this single-store product?
          </Text>
          <View style={styles.recommendRow}>
            <TouchableOpacity
              style={[
                styles.recommendOption,
                recommend && styles.recommendOptionActive,
              ]}
              onPress={() => setRecommend(true)}
            >
              <View
                style={[
                  styles.radioOuter,
                  recommend && styles.radioOuterActive,
                ]}
              >
                {recommend ? <View style={styles.radioInner} /> : null}
              </View>
              <Text
                style={[
                  styles.recommendText,
                  recommend && styles.recommendTextActive,
                ]}
              >
                Yes, absolutely
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.recommendOption,
                !recommend && styles.recommendOptionActive,
              ]}
              onPress={() => setRecommend(false)}
            >
              <View
                style={[
                  styles.radioOuter,
                  !recommend && styles.radioOuterActive,
                ]}
              >
                {!recommend ? <View style={styles.radioInner} /> : null}
              </View>
              <Text
                style={[
                  styles.recommendText,
                  !recommend && styles.recommendTextActive,
                ]}
              >
                No
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {errorText ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{errorText}</Text>
          </View>
        ) : null}
      </ScrollView>

      {/* Sticky Bottom Submit Button */}
      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <Button
          title={isSubmitting ? 'Submitting Review...' : 'Submit Review'}
          variant="primary"
          size="lg"
          loading={isSubmitting}
          onPress={handleSubmit}
          rightIcon={<Send size={18} color={COLORS.onPrimary} />}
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
    paddingBottom: 110,
  },
  productCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOWS.level1,
  },
  productThumb: {
    width: 64,
    height: 80,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceContainerLow,
    marginRight: SPACING.sm + 2,
  },
  productInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  giBadge: {
    backgroundColor: COLORS.surfaceContainerLow,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
    alignSelf: 'flex-start',
  },
  giBadgeText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.tertiary,
    fontSize: 10,
    fontWeight: '700',
  },
  productTitle: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  deliveredRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  deliveredText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  ratingCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    marginBottom: SPACING.md,
    ...SHADOWS.level1,
  },
  ratingPrompt: {
    ...TYPOGRAPHY.headlineSm,
    color: COLORS.textPrimary,
    textAlign: 'center',
    fontSize: 16,
  },
  starsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    my: SPACING.sm,
    marginVertical: SPACING.md,
  },
  starBtn: {
    padding: 2,
  },
  ratingLabelPill: {
    backgroundColor: COLORS.secondaryFixed,
    paddingHorizontal: SPACING.md,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    marginBottom: 4,
  },
  ratingLabelText: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.onSecondaryFixed,
    fontWeight: '700',
  },
  tapNote: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontSize: 10,
  },
  attributesCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOWS.level1,
  },
  attrHeading: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  attrSub: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 2,
    marginBottom: SPACING.sm,
  },
  chipGroupLabel: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textPrimary,
    fontWeight: '700',
    marginTop: SPACING.xs + 2,
    marginBottom: 6,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs + 2,
    marginBottom: SPACING.sm,
  },
  chip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceContainerLow,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: {
    backgroundColor: COLORS.primaryContainer,
    borderColor: COLORS.primaryContainer,
  },
  chipText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textPrimary,
  },
  chipTextActive: {
    color: COLORS.onPrimary,
    fontWeight: '700',
  },
  uploadCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOWS.level1,
  },
  rewardBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceContainerLow,
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
    gap: 8,
    marginBottom: SPACING.md,
  },
  rewardText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textPrimary,
  },
  rewardBold: {
    fontWeight: '700',
    color: COLORS.secondary,
  },
  photosGrid: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  photoThumbWrap: {
    width: 72,
    height: 72,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    position: 'relative',
  },
  photoThumb: {
    width: '100%',
    height: '100%',
  },
  removePhotoBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPhotoBtn: {
    width: 72,
    height: 72,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceContainerLow,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPhotoText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 10,
  },
  photoLimitText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontSize: 9,
  },
  inputCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOWS.level1,
  },
  inputLabel: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textPrimary,
    fontWeight: '700',
    marginBottom: 4,
  },
  textInput: {
    height: 44,
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  bodyLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  charCount: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  textArea: {
    minHeight: 100,
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  recommendCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOWS.level1,
  },
  recommendPrompt: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '700',
    marginBottom: SPACING.sm,
  },
  recommendRow: {
    gap: SPACING.xs + 2,
  },
  recommendOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.sm + 2,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceContainerLow,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  recommendOptionActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryFixed,
  },
  radioOuter: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: COLORS.outline,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  radioOuterActive: {
    borderColor: COLORS.primary,
  },
  radioInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
  },
  recommendText: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textPrimary,
  },
  recommendTextActive: {
    fontWeight: '700',
    color: COLORS.primary,
  },
  errorBanner: {
    backgroundColor: '#FEE2E2',
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.md,
  },
  errorText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.error,
    fontWeight: '700',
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
