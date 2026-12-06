import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
  Share,
  Modal,
  TextInput,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ArrowLeft,
  Share2,
  Heart,
  ShoppingBag,
  Star,
  ShieldCheck,
  Truck,
  RotateCcw,
  BadgeCheck,
  Check,
  ChevronRight,
  ZoomIn,
  Tag,
  CreditCard,
  MapPin,
  Sparkles,
  Edit3,
} from 'lucide-react-native';
import { COLORS } from '../src/constants/colors';
import { TYPOGRAPHY } from '../src/constants/typography';
import { SPACING } from '../src/constants/spacing';
import { RADIUS } from '../src/constants/radius';
import { SHADOWS } from '../src/constants/shadows';
import { PriceText } from '../src/components/PriceText';
import { ScreenContainer } from '../src/components/ScreenContainer';
import { Badge } from '../src/components/Badge';
import { Button } from '../src/components/Button';
import { productService } from '../src/services/productService';
import { pincodeService } from '../src/services/pincodeService';
import { useCartStore } from '../src/store/cartStore';
import { useWishlistStore } from '../src/store/wishlistStore';
import { useAuthStore } from '../src/store/authStore';
import { reviewService } from '../src/lib/api/services/reviewService';
import { formatINR, formatDiscount } from '../src/utils/formatters';

const { width } = Dimensions.get('window');

export default function ProductDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const productId = params.id;
  const insets = useSafeAreaInsets();

  const { addToCart, items: cartItems } = useCartStore();
  const { toggleWishlist, isInWishlist } = useWishlistStore();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const getAddresses = useAuthStore((s) => s.getAddresses);
  const guestLocation = useAuthStore((s) => s.guestLocation);

  const addresses = typeof getAddresses === 'function' ? getAddresses() : [];
  const defaultAddress = addresses.find((a) => a.isDefault) || addresses[0] || null;
  const initialPin = defaultAddress?.pincode || guestLocation?.pincode || '';

  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [mainImageFailed, setMainImageFailed] = useState(false);

  // Variant selections
  const [selectedVariant, setSelectedVariant] = useState(null);

  // Pincode SLA checker state
  const [pincode, setPincode] = useState(initialPin);
  const [pincodeCity, setPincodeCity] = useState(
    defaultAddress ? `${defaultAddress.city || ''}${defaultAddress.state ? `, ${defaultAddress.state}` : ''}` : guestLocation?.city || ''
  );
  const [deliveryPromise, setDeliveryPromise] = useState(guestLocation?.estimatedDelivery || '');
  const [isPincodeModalOpen, setIsPincodeModalOpen] = useState(false);
  const [pincodeInput, setPincodeInput] = useState('');
  const [pincodeMessage, setPincodeMessage] = useState('');

  // Review eligibility
  const [reviewEligibility, setReviewEligibility] = useState({ eligible: false });

  // Added to cart feedback
  const [showAddedBanner, setShowAddedBanner] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function loadProduct() {
      setIsLoading(true);
      setMainImageFailed(false);
      try {
        const found = await productService.getProductById(productId);
        if (!mounted) return;
        setProduct(found);
        if (found?.variants?.length > 0) {
          setSelectedVariant(found.variants[0]);
        }
        if (found?.id && isAuthenticated) {
          reviewService.checkEligibility(found.id).then((elig) => {
            if (mounted && elig) setReviewEligibility(elig);
          }).catch(() => {});
        }
      } catch (err) {
        // Leave null if not found
      } finally {
        if (mounted) setIsLoading(false);
      }
    }
    loadProduct();
    return () => { mounted = false; };
  }, [productId, isAuthenticated]);

  useEffect(() => {
    if (!initialPin) return;
    pincodeService.checkServiceability(initialPin).then((info) => {
      if (info?.serviceable) {
        setPincode(initialPin);
        setPincodeCity(info.city || '');
        setDeliveryPromise(info.estimatedDelivery || '');
      }
    }).catch(() => {});
  }, [initialPin]);

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out ${product?.title} on BharatEcommerce!`,
      });
    } catch (e) {}
  };

  const handlePincodeSubmit = async () => {
    if (!pincodeInput || pincodeInput.length !== 6) {
      setPincodeMessage('Please enter a valid 6-digit PIN code');
      return;
    }
    const info = await pincodeService.checkServiceability(pincodeInput);
    if (info && info.serviceable) {
      setPincode(pincodeInput);
      setPincodeCity(info.city || '');
      setDeliveryPromise(info.estimatedDelivery || '');
      setPincodeMessage('');
      setIsPincodeModalOpen(false);
    } else {
      setPincodeMessage(info?.message || 'Delivery is not available for this pincode');
    }
  };

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, selectedVariant, 1);
    setShowAddedBanner(true);
    setTimeout(() => setShowAddedBanner(false), 2500);
  };

  const handleBuyNow = () => {
    if (!product) return;
    addToCart(product, selectedVariant, 1);
    router.push('/checkout/shipping');
  };

  if (isLoading || !product) {
    return (
      <ScreenContainer backgroundColor="#FFFFFF" statusBarStyle="dark" edges={['top', 'bottom']}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading authentic product details...</Text>
        </View>
      </ScreenContainer>
    );
  }

  const isWishlisted = isInWishlist(product.id);
  const images = Array.isArray(product.images) ? product.images.filter(Boolean) : [];
  const currentImage = images[selectedImageIndex] || images[0] || '';

  const currentPrice = selectedVariant ? selectedVariant.price : product.price;
  const currentMrp = selectedVariant ? selectedVariant.mrp : product.mrp;
  const discountText = formatDiscount(currentPrice, currentMrp);
  const savingsAmount = Math.max(0, currentMrp - currentPrice);

  const reviewsCount = Number(product.reviewCount ?? product.reviewsCount ?? 0);
  const ratingValue = Number(product.rating ?? 0);
  const activeStockStatus = selectedVariant?.stockStatus || product.stockStatus || 'IN_STOCK';
  const activeLowStockCount = selectedVariant?.stockCount ?? product.stockCount ?? null;
  const specsList = Array.isArray(product.specifications)
    ? product.specifications.filter((s) => s && (s.key || s.label) && s.value)
    : [];
  const offersList = Array.isArray(product.offers) ? product.offers : [];
  const ratingDistribution = Array.isArray(product.ratingDistribution) ? product.ratingDistribution : [];

  return (
    <ScreenContainer backgroundColor="#FFFFFF" statusBarStyle="dark" edges={['top']}>
      <View style={styles.screen}>
        {/* 1. Header Bar */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerBtn}
          onPress={() => router.back()}
          hitSlop={12}
          activeOpacity={0.7}
        >
          <ArrowLeft size={22} color="#0B1C30" />
        </TouchableOpacity>

        <Text style={styles.headerTitle} numberOfLines={1}>
          {product.brand || 'Bharat Collection'}
        </Text>

        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerBtn} onPress={handleShare} activeOpacity={0.7}>
            <Share2 size={20} color="#0B1C30" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerBtn}
            onPress={() => toggleWishlist(product)}
            activeOpacity={0.7}
          >
            <Heart
              size={20}
              color={isWishlisted ? COLORS.errorAccent : '#0B1C30'}
              fill={isWishlisted ? COLORS.errorAccent : 'transparent'}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerBtn}
            onPress={() => router.push('/(tabs)/cart')}
            activeOpacity={0.7}
          >
            <ShoppingBag size={20} color="#0B1C30" />
            {cartItems.length > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{cartItems.length}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Added to Bag Toast Feedback */}
      {showAddedBanner && (
        <View style={styles.toastBanner}>
          <BadgeCheck size={18} color="#FFFFFF" />
          <Text style={styles.toastText}>Item added to your shopping bag!</Text>
        </View>
      )}

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* 2. Hero Image Gallery */}
        <View style={styles.galleryContainer}>
          <View style={[styles.mainImageWrap, { backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center' }]}>
            {currentImage && !mainImageFailed ? (
              <Image
                source={{ uri: currentImage }}
                style={styles.mainImage}
                resizeMode="contain"
                onError={() => setMainImageFailed(true)}
              />
            ) : (
              <ShoppingBag size={48} color="#94A3B8" />
            )}

            {/* Floating Trust Tag */}
            {product.isFeatured ? (
              <View style={styles.floatingTrustTag}>
                <BadgeCheck size={14} color="#059669" />
                <Text style={styles.floatingTrustText}>Featured</Text>
              </View>
            ) : null}

            {/* Image Indicator */}
            <View style={styles.imageIndexPill}>
              <Text style={styles.imageIndexText}>
                {selectedImageIndex + 1} / {images.length}
              </Text>
            </View>
          </View>

          {/* Thumbnails Scroller */}
          {images.length > 1 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.thumbnailRow}>
              {images.map((img, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={[
                    styles.thumbnailWrap,
                    selectedImageIndex === idx && styles.thumbnailActive,
                  ]}
                  onPress={() => setSelectedImageIndex(idx)}
                  activeOpacity={0.8}
                >
                  <Image source={{ uri: img }} style={styles.thumbImage} resizeMode="cover" />
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>

        {/* 3. Product Title & Brand */}
        <View style={styles.productMetaCard}>
          {product.brand ? (
            <View style={styles.producerRow}>
              <Sparkles size={14} color="#1E40AF" />
              <Text style={styles.producerText}>{product.brand}</Text>
            </View>
          ) : null}

          <Text style={styles.productTitle}>{product.title}</Text>

          {/* Ratings & Social Proof */}
          <View style={styles.ratingRow}>
            {reviewsCount > 0 ? (
              <>
                <View style={styles.ratingPill}>
                  <Text style={styles.ratingScore}>{ratingValue.toFixed(1)}</Text>
                  <Star size={12} color="#FFFFFF" fill="#FFFFFF" />
                </View>
                <Text style={styles.ratingCountText}>{reviewsCount} {reviewsCount === 1 ? 'Rating' : 'Ratings'}</Text>
              </>
            ) : (
              <Text style={styles.ratingCountText}>No reviews yet</Text>
            )}
          </View>

          {/* Price Block */}
          <View style={styles.priceContainer}>
            {(activeStockStatus === 'LOW_STOCK' || activeStockStatus === 'OUT_OF_STOCK' || discountText) ? (
              <View style={styles.badgeRow}>
                {activeStockStatus === 'OUT_OF_STOCK' ? (
                  <Badge label="Out of Stock" variant="error" size="sm" />
                ) : activeStockStatus === 'LOW_STOCK' ? (
                  <Badge label={activeLowStockCount ? `Only ${activeLowStockCount} Left` : 'Low Stock'} variant="warning" size="sm" />
                ) : null}
                {discountText ? <Badge label={discountText} variant="success" size="sm" /> : null}
              </View>
            ) : null}

            <View style={styles.priceRow}>
              <Text style={styles.sellingPrice}>{formatINR(currentPrice)}</Text>
              {currentMrp > currentPrice ? (
                <Text style={styles.mrpText}>{formatINR(currentMrp)}</Text>
              ) : null}
              {discountText ? (
                <Text style={styles.discountPct}>{discountText}</Text>
              ) : null}
            </View>

            {savingsAmount > 0 && (
              <Text style={styles.savingsCallout}>
                Save {formatINR(savingsAmount)} (Inclusive of all taxes & GST)
              </Text>
            )}
          </View>
        </View>

        {/* 4. Variant Selector (only when > 1 variant) */}
        {product.variants && product.variants.length > 1 && (
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>
                Variant:{' '}
                <Text style={styles.variantHighlight}>
                  {selectedVariant ? (selectedVariant.color || selectedVariant.size || selectedVariant.name || 'Select') : 'Select'}
                </Text>
              </Text>
              {activeStockStatus === 'LOW_STOCK' && activeLowStockCount ? (
                <Text style={styles.stockWarning}>
                  Only {activeLowStockCount} left
                </Text>
              ) : activeStockStatus === 'OUT_OF_STOCK' ? (
                <Text style={[styles.stockWarning, { color: COLORS.error }]}>
                  Out of Stock
                </Text>
              ) : null}
            </View>

            <View style={styles.variantOptionsRow}>
              {product.variants.map((v) => {
                const isSelected = selectedVariant?.sku === v.sku;
                const label = v.color || v.size || v.name || v.title || v.sku;
                return (
                  <TouchableOpacity
                    key={v.sku || v.id}
                    style={[styles.variantChip, isSelected && styles.variantChipActive]}
                    onPress={() => setSelectedVariant(v)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.variantChipText, isSelected && styles.variantChipTextActive]}>
                      {label}
                    </Text>
                    {isSelected && <Check size={14} color="#1E40AF" strokeWidth={2.5} />}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {/* 5. Indian PIN Code SLA Checker & Guarantees */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Delivery & Assurance</Text>
          </View>

          {/* Pincode Selector Box */}
          <View style={styles.pincodeBox}>
            <View style={styles.pincodeLeft}>
              <MapPin size={18} color="#1E40AF" />
              <View>
                <Text style={styles.pincodeLabel}>
                  {pincode ? (
                    <>Deliver to: <Text style={styles.pincodeBold}>{pincode}</Text></>
                  ) : (
                    'Check Delivery Pincode'
                  )}
                </Text>
                {pincodeCity ? (
                  <Text style={styles.pincodeSub} numberOfLines={1}>{pincodeCity}</Text>
                ) : null}
              </View>
            </View>

            <TouchableOpacity
              style={styles.changePincodeBtn}
              onPress={() => {
                setPincodeInput(pincode);
                setPincodeMessage('');
                setIsPincodeModalOpen(true);
              }}
              activeOpacity={0.8}
            >
              <Text style={styles.changePincodeText}>{pincode ? 'Change' : 'Check'}</Text>
            </TouchableOpacity>
          </View>

          {/* Delivery Promise */}
          {deliveryPromise ? (
            <View style={styles.deliveryPromiseRow}>
              <Truck size={18} color="#059669" />
              <Text style={styles.deliveryPromiseText}>
                Estimated delivery in <Text style={styles.boldText}>{deliveryPromise}</Text>
              </Text>
            </View>
          ) : null}

          {/* Trust Pillars */}
          <View style={styles.trustPillarsGrid}>
            <View style={styles.trustCol}>
              <View style={styles.trustIconCircle}>
                <CreditCard size={18} color="#1E40AF" />
              </View>
              <Text style={styles.trustTitle}>Pay on Delivery</Text>
              <Text style={styles.trustSub}>Cash / UPI at Door</Text>
            </View>

            <View style={styles.trustCol}>
              <View style={styles.trustIconCircle}>
                <RotateCcw size={18} color="#1E40AF" />
              </View>
              <Text style={styles.trustTitle}>
                {product.returnWindowDays ? `${product.returnWindowDays} Days Return` : 'Easy Returns'}
              </Text>
              <Text style={styles.trustSub}>Doorstep Pickup</Text>
            </View>

            <View style={styles.trustCol}>
              <View style={styles.trustIconCircle}>
                <ShieldCheck size={18} color="#1E40AF" />
              </View>
              <Text style={styles.trustTitle}>100% Genuine</Text>
              <Text style={styles.trustSub}>Quality Verified</Text>
            </View>
          </View>
        </View>

        {/* 6. Offers Card (only when offers exist in DB) */}
        {offersList.length > 0 ? (
          <View style={styles.bankOfferCard}>
            <View style={styles.bankOfferHeader}>
              <Tag size={16} color="#B45309" />
              <Text style={styles.bankOfferTitle}>Available Offers</Text>
            </View>
            {offersList.map((off, i) => (
              <Text key={i} style={styles.bankOfferDesc}>
                {typeof off === 'string' ? off : off.description || off.title}
              </Text>
            ))}
          </View>
        ) : null}

        {/* 7. Product Details & Specifications (hidden if none) */}
        {specsList.length > 0 ? (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Product Specifications</Text>
            <View style={styles.specsList}>
              {specsList.map((spec, idx) => (
                <View key={idx} style={styles.specRow}>
                  <Text style={styles.specKey}>{spec.key || spec.label}</Text>
                  <Text style={styles.specVal}>{spec.value}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {/* 8. Customer Ratings & Reviews Overview */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Reviews & Ratings</Text>
          {reviewsCount > 0 ? (
            <View style={styles.reviewOverviewRow}>
              <View style={styles.scoreBox}>
                <Text style={styles.bigScore}>{ratingValue.toFixed(1)}</Text>
                <View style={{ flexDirection: 'row', gap: 2, marginVertical: 4 }}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      size={14}
                      color="#FD761A"
                      fill={s <= Math.round(ratingValue) ? '#FD761A' : 'transparent'}
                    />
                  ))}
                </View>
                <Text style={styles.totalReviewsSub}>{reviewsCount} {reviewsCount === 1 ? 'Rating' : 'Ratings'}</Text>
              </View>

              <View style={styles.ratingBarsCol}>
                {ratingDistribution.map((row) => (
                  <View key={row.star} style={styles.barLine}>
                    <Text style={styles.starNum}>{row.star} ★</Text>
                    <View style={styles.barTrack}>
                      <View style={[styles.barFill, { width: `${row.percent}%` }]} />
                    </View>
                    <Text style={styles.barPct}>{row.percent}%</Text>
                  </View>
                ))}
              </View>
            </View>
          ) : (
            <Text style={{ color: '#64748B', fontSize: 13, marginVertical: 8 }}>
              No reviews yet
            </Text>
          )}

          {/* Action Row for Reviews */}
          <View style={styles.reviewActionRow}>
            <TouchableOpacity
              style={styles.viewReviewsBtn}
              onPress={() => router.push({ pathname: '/reviews', params: { productId: product.id } })}
              activeOpacity={0.7}
            >
              <Text style={styles.viewReviewsText}>View All Reviews</Text>
              <ChevronRight size={16} color="#00288E" />
            </TouchableOpacity>

            {reviewEligibility?.eligible ? (
              <TouchableOpacity
                style={styles.writeReviewOutlineBtn}
                onPress={() => router.push({
                  pathname: '/reviews/write',
                  params: {
                    productId: product.id,
                    orderItemId: reviewEligibility.orderItemId,
                    productName: reviewEligibility.productName || product.title,
                    productImage: reviewEligibility.productImage || product.image,
                    deliveredAt: reviewEligibility.deliveredAt || '',
                  },
                })}
                activeOpacity={0.7}
              >
                <Edit3 size={15} color="#FD761A" />
                <Text style={styles.writeReviewOutlineText}>Write a Review</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
      </ScrollView>

      {/* 9. Sticky Bottom Action Bar */}
      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <TouchableOpacity
          style={styles.wishlistBarBtn}
          onPress={() => toggleWishlist(product)}
          activeOpacity={0.7}
        >
          <Heart
            size={22}
            color={isWishlisted ? COLORS.errorAccent : '#475569'}
            fill={isWishlisted ? COLORS.errorAccent : 'transparent'}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.addToCartBarBtn}
          onPress={handleAddToCart}
          activeOpacity={0.8}
        >
          <ShoppingBag size={18} color="#00288E" />
          <Text style={styles.addToCartText}>Add to Cart</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.buyNowBarBtn}
          onPress={handleBuyNow}
          activeOpacity={0.85}
        >
          <Text style={styles.buyNowText}>Buy Now</Text>
        </TouchableOpacity>
      </View>

      {/* 10. Change PIN Code Modal */}
      <Modal
        visible={isPincodeModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsPincodeModalOpen(false)}
        statusBarTranslucent={Platform.OS === 'android'}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setIsPincodeModalOpen(false)}
        >
          <View style={styles.pincodeModalBox} onStartShouldSetResponder={() => true}>
            <Text style={styles.modalTitle}>Check Delivery PIN Code</Text>
            <Text style={styles.modalSub}>
              Enter your 6-digit Indian PIN code to view accurate dispatch SLA and availability.
            </Text>

            <TextInput
              style={styles.pincodeInput}
              placeholder="e.g. 400050"
              keyboardType="number-pad"
              maxLength={6}
              value={pincodeInput}
              onChangeText={setPincodeInput}
              autoFocus
            />

            {pincodeMessage ? <Text style={styles.pincodeError}>{pincodeMessage}</Text> : null}

            <View style={styles.modalBtnRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setIsPincodeModalOpen(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalSubmitBtn}
                onPress={handlePincodeSubmit}
              >
                <Text style={styles.modalSubmitText}>Apply PIN</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  loadingText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 14,
    color: '#64748B',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  headerBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  headerTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 15,
    color: '#0F172A',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: SPACING.sm,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cartBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: '#EF4444',
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  cartBadgeText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 9,
    color: '#FFFFFF',
  },
  toastBanner: {
    position: 'absolute',
    top: 60,
    left: SPACING.lg,
    right: SPACING.lg,
    zIndex: 99,
    backgroundColor: '#059669',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    ...SHADOWS.level2,
  },
  toastText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#FFFFFF',
  },
  scrollContent: {
    paddingBottom: 100,
  },
  galleryContainer: {
    backgroundColor: '#FFFFFF',
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  mainImageWrap: {
    width: width,
    height: width * 0.85,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  mainImage: {
    width: '90%',
    height: '90%',
  },
  floatingTrustTag: {
    position: 'absolute',
    top: 12,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  floatingTrustText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: '#0F172A',
  },
  imageIndexPill: {
    position: 'absolute',
    bottom: 12,
    right: 16,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  imageIndexText: {
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    fontSize: 11,
    color: '#FFFFFF',
  },
  thumbnailRow: {
    paddingHorizontal: SPACING.lg,
    gap: 8,
    paddingTop: SPACING.sm,
  },
  thumbnailWrap: {
    width: 58,
    height: 58,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    backgroundColor: '#F8FAFC',
  },
  thumbnailActive: {
    borderColor: '#1E40AF',
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
  productMetaCard: {
    backgroundColor: '#FFFFFF',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    gap: 8,
  },
  producerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  producerText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    color: '#1E40AF',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  productTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 18,
    color: '#0F172A',
    lineHeight: 24,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginVertical: 4,
  },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#059669',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  ratingScore: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    color: '#FFFFFF',
  },
  ratingCountText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 12,
    color: '#64748B',
  },
  dotSeparator: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
  },
  verifiedText: {
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    fontSize: 12,
    color: '#059669',
  },
  priceContainer: {
    backgroundColor: '#F8FAFC',
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    marginTop: 6,
    gap: 6,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  sellingPrice: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 24,
    color: '#0F172A',
  },
  mrpText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 14,
    color: '#94A3B8',
    textDecorationLine: 'line-through',
  },
  discountPct: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 14,
    color: '#059669',
  },
  savingsCallout: {
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    fontSize: 12,
    color: '#059669',
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    padding: SPACING.lg,
    marginTop: SPACING.sm,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E2E8F0',
    gap: SPACING.md,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 14,
    color: '#0F172A',
  },
  variantHighlight: {
    color: '#1E40AF',
  },
  stockWarning: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: '#EA580C',
    backgroundColor: '#FFF7ED',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  variantOptionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  variantChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  variantChipActive: {
    borderColor: '#1E40AF',
    backgroundColor: '#EFF6FF',
  },
  variantChipText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 13,
    color: '#334155',
  },
  variantChipTextActive: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: '#1E40AF',
  },
  expressBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  expressBadgeText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: '#059669',
  },
  pincodeBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    padding: SPACING.md,
    borderRadius: RADIUS.md,
  },
  pincodeLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  pincodeLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 13,
    color: '#0F172A',
  },
  pincodeBold: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
  },
  pincodeSub: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  changePincodeBtn: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  changePincodeText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    color: '#1E40AF',
  },
  deliveryPromiseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  deliveryPromiseText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 13,
    color: '#0F172A',
  },
  boldText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: '#059669',
  },
  trustPillarsGrid: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  trustCol: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  trustIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  trustTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: '#0F172A',
    textAlign: 'center',
  },
  trustSub: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 9,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 1,
  },
  bankOfferCard: {
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    marginHorizontal: SPACING.lg,
    marginVertical: SPACING.sm,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    gap: 4,
  },
  bankOfferHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  bankOfferTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#92400E',
  },
  bankOfferDesc: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: '#B45309',
    lineHeight: 17,
  },
  specsList: {
    gap: 10,
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  specKey: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 13,
    color: '#64748B',
  },
  specVal: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 13,
    color: '#0F172A',
  },
  reviewOverviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.lg,
  },
  scoreBox: {
    alignItems: 'center',
    paddingRight: SPACING.md,
    borderRightWidth: 1,
    borderRightColor: '#E2E8F0',
  },
  bigScore: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 32,
    color: '#0F172A',
  },
  totalReviewsSub: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: '#64748B',
  },
  ratingBarsCol: {
    flex: 1,
    gap: 4,
  },
  barLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  starNum: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 11,
    color: '#64748B',
    width: 22,
  },
  barTrack: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E2E8F0',
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: '#FD761A',
    borderRadius: 3,
  },
  barPct: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 10,
    color: '#64748B',
    width: 26,
    textAlign: 'right',
  },
  reviewActionRow: {
    marginTop: SPACING.md,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  viewReviewsBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
  },
  viewReviewsText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 13,
    color: '#00288E',
  },
  writeReviewOutlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: '#FD761A',
    backgroundColor: '#FFF7ED',
  },
  writeReviewOutlineText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    color: '#FD761A',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    ...SHADOWS.level2,
  },
  wishlistBarBtn: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  addToCartBarBtn: {
    flex: 1,
    height: 48,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: '#00288E',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  addToCartText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 14,
    color: '#00288E',
  },
  buyNowBarBtn: {
    flex: 1.2,
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: '#FD761A', // Indian Saffron primary CTA
    alignItems: 'center',
    justifyContent: 'center',
  },
  buyNowText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  pincodeModalBox: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    gap: SPACING.sm,
  },
  modalTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 16,
    color: '#0F172A',
  },
  modalSub: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 13,
    color: '#64748B',
    lineHeight: 18,
  },
  pincodeInput: {
    height: 48,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 18,
    letterSpacing: 2,
    color: '#0F172A',
    marginVertical: 4,
  },
  pincodeError: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 12,
    color: '#DC2626',
  },
  modalBtnRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  modalCancelBtn: {
    flex: 1,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCancelText: {
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    fontSize: 13,
    color: '#475569',
  },
  modalSubmitBtn: {
    flex: 1,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: '#1E40AF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalSubmitText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#FFFFFF',
  },
});
