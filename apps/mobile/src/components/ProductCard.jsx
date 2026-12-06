import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Heart, Truck, ShoppingBag, ShieldCheck, ImageOff } from 'lucide-react-native';
import { COLORS } from '../constants/colors';
import { RADIUS } from '../constants/radius';
import { TYPOGRAPHY } from '../constants/typography';
import { SPACING } from '../constants/spacing';
import { SHADOWS } from '../constants/shadows';
import { PriceText } from './PriceText';
import { RatingStars } from './RatingStars';
import { Badge } from './Badge';
import { formatDiscount } from '../utils/formatters';

/**
 * Flagship Indian E-Commerce Product Card derived from Stitch UI specifications.
 * Supports both 'grid' and 'list' layout modes.
 */
export function ProductCard({
  product,
  onPress,
  onWishlistToggle,
  onToggleWishlist,
  isWishlisted = false,
  onAddToCart,
  layout = 'grid',
  style,
}) {
  if (!product) return null;

  const handleWishlist = onWishlistToggle || onToggleWishlist;

  const {
    title,
    brand,
    price,
    mrp,
    rating = 4.2,
    reviewsCount,
    reviewCount,
    images = [],
    deliveryEstimate = 'FREE Delivery Tomorrow',
    isAssured = false,
    stock = 10,
    inStock = true,
  } = product;

  const actualReviews = reviewsCount || reviewCount || 120;
  const isAvailable = stock > 0 && inStock;
  const discountText = formatDiscount(price, mrp);
  const [imgFailed, setImgFailed] = useState(false);
  const imageUrl = images[0] || '';

  if (layout === 'list') {
    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={onPress}
        style={[styles.listCard, style]}
        accessibilityRole="button"
      >
        <View style={[styles.listImageWrap, { backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center' }]}>
          {imageUrl && !imgFailed ? (
            <Image
              source={{ uri: imageUrl }}
              style={styles.listImage}
              resizeMode="contain"
              onError={() => setImgFailed(true)}
            />
          ) : (
            <ImageOff size={24} color="#94A3B8" />
          )}
          {discountText ? (
            <View style={styles.badgeTopLeft}>
              <Badge label={discountText} variant="success" size="sm" />
            </View>
          ) : null}
        </View>

        <View style={styles.listDetails}>
          <View style={styles.listTopRow}>
            {brand ? <Text style={styles.brandText}>{brand}</Text> : <View />}
            {handleWishlist && (
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={handleWishlist}
                hitSlop={8}
                style={styles.listWishlistBtn}
              >
                <Heart
                  size={18}
                  color={isWishlisted ? COLORS.errorAccent : '#94A3B8'}
                  fill={isWishlisted ? COLORS.errorAccent : 'transparent'}
                />
              </TouchableOpacity>
            )}
          </View>

          <Text style={styles.listTitleText} numberOfLines={2}>
            {title}
          </Text>

          <View style={styles.ratingRow}>
            <RatingStars rating={rating} count={actualReviews} size="sm" />
            {isAssured && (
              <View style={styles.assuredBadge}>
                <ShieldCheck size={10} color="#1E40AF" />
                <Text style={styles.assuredText}>Assured</Text>
              </View>
            )}
          </View>

          <View style={styles.listPriceRow}>
            <PriceText price={price} mrp={mrp} size="card" />
            {onAddToCart && isAvailable && (
              <TouchableOpacity
                style={styles.listAddBtn}
                onPress={onAddToCart}
                activeOpacity={0.8}
              >
                <ShoppingBag size={14} color="#FFFFFF" />
                <Text style={styles.listAddBtnText}>Add</Text>
              </TouchableOpacity>
            )}
          </View>

          {deliveryEstimate ? (
            <View style={styles.deliveryRow}>
              <Truck size={12} color="#059669" style={styles.deliveryIcon} />
              <Text style={styles.deliveryText} numberOfLines={1}>
                {deliveryEstimate}
              </Text>
            </View>
          ) : null}
        </View>
      </TouchableOpacity>
    );
  }

  // Grid layout (Default)
  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      style={[styles.card, style]}
      accessibilityRole="button"
      accessibilityLabel={`${title}, Price: ${price}`}
    >
      {/* Product Image Tray */}
      <View style={[styles.imageTray, { backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center' }]}>
        {imageUrl && !imgFailed ? (
          <Image
            source={{ uri: imageUrl }}
            style={styles.image}
            resizeMode="contain"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <ImageOff size={28} color="#94A3B8" />
        )}

        {/* Top-Left Discount Badge */}
        {discountText ? (
          <View style={styles.badgeTopLeft}>
            <Badge label={discountText} variant="success" size="sm" />
          </View>
        ) : null}

        {/* Top-Right Wishlist Heart */}
        {handleWishlist ? (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleWishlist}
            style={styles.wishlistBtn}
            accessibilityLabel={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            accessibilityRole="button"
          >
            <Heart
              size={18}
              color={isWishlisted ? COLORS.errorAccent : COLORS.textSecondary}
              fill={isWishlisted ? COLORS.errorAccent : 'transparent'}
            />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Product Details Block */}
      <View style={styles.detailsContainer}>
        {brand ? <Text style={styles.brandText}>{brand}</Text> : null}

        <Text style={styles.titleText} numberOfLines={2}>
          {title}
        </Text>

        {/* Rating Row */}
        <View style={styles.ratingRow}>
          <RatingStars rating={rating} count={actualReviews} size="sm" />
          {isAssured && (
            <View style={styles.assuredBadge}>
              <ShieldCheck size={10} color="#1E40AF" />
              <Text style={styles.assuredText}>Assured</Text>
            </View>
          )}
        </View>

        {/* Price Block */}
        <View style={styles.priceContainer}>
          <PriceText price={price} mrp={mrp} size="card" />
        </View>

        {/* Delivery Estimate Chip */}
        {deliveryEstimate ? (
          <View style={styles.deliveryRow}>
            <Truck size={12} color="#059669" style={styles.deliveryIcon} />
            <Text style={styles.deliveryText} numberOfLines={1}>
              {deliveryEstimate}
            </Text>
          </View>
        ) : null}

        {/* Add to Cart Quick CTA Button */}
        {onAddToCart ? (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={onAddToCart}
            style={[styles.addToCartBtn, !isAvailable && styles.addToCartDisabled]}
            disabled={!isAvailable}
          >
            <ShoppingBag size={14} color={isAvailable ? COLORS.onPrimary : '#94A3B8'} />
            <Text style={[styles.addToCartText, !isAvailable && styles.addToCartTextDisabled]}>
              {isAvailable ? 'Add to Cart' : 'Out of Stock'}
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: SPACING.md,
    ...SHADOWS.card,
  },
  imageTray: {
    width: '100%',
    height: 154,
    backgroundColor: '#F8FAFC',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.sm,
  },
  image: {
    width: '90%',
    height: '90%',
  },
  badgeTopLeft: {
    position: 'absolute',
    top: SPACING.xs,
    left: SPACING.xs,
    zIndex: 2,
  },
  wishlistBtn: {
    position: 'absolute',
    top: SPACING.xs,
    right: SPACING.xs,
    zIndex: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.subtle,
  },
  detailsContainer: {
    padding: SPACING.sm,
    backgroundColor: COLORS.surface,
    gap: 4,
  },
  brandText: {
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    fontSize: 11,
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  titleText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 13,
    color: '#0F172A',
    lineHeight: 18,
    minHeight: 36,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginVertical: 2,
  },
  assuredBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: RADIUS.sm,
  },
  assuredText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 9,
    color: '#1E40AF',
  },
  priceContainer: {
    marginVertical: 2,
  },
  deliveryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  deliveryIcon: {
    marginRight: 2,
  },
  deliveryText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: '#059669',
    flex: 1,
  },
  addToCartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#1E40AF',
    paddingVertical: 7,
    borderRadius: RADIUS.sm,
    marginTop: 6,
  },
  addToCartDisabled: {
    backgroundColor: '#E2E8F0',
  },
  addToCartText: {
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    fontSize: 12,
    color: '#FFFFFF',
  },
  addToCartTextDisabled: {
    color: '#94A3B8',
  },
  // List mode styles
  listCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: SPACING.sm,
    marginBottom: SPACING.sm,
    gap: SPACING.md,
    ...SHADOWS.subtle,
  },
  listImageWrap: {
    width: 104,
    height: 104,
    borderRadius: RADIUS.sm,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  listImage: {
    width: '90%',
    height: '90%',
  },
  listDetails: {
    flex: 1,
    justifyContent: 'center',
    gap: 3,
  },
  listTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  listWishlistBtn: {
    padding: 2,
  },
  listTitleText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 13,
    color: '#0F172A',
    lineHeight: 18,
  },
  listPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  listAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#1E40AF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.sm,
  },
  listAddBtnText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    color: '#FFFFFF',
  },
});
