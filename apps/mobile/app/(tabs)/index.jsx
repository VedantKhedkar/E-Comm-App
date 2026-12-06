import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  RefreshControl,
  ActivityIndicator,
  Modal,
  TextInput,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  MapPin,
  Zap,
  ArrowRight,
  Flame,
  Clock,
  Sparkles,
  Award,
  CreditCard,
  Percent,
  ChevronRight,
  Smartphone,
  Home as HomeIcon,
  Heart,
  TrendingUp,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { APP_CONFIG } from '../../src/constants/config';
import { SearchBar } from '../../src/components/SearchBar';
import { SectionHeader } from '../../src/components/SectionHeader';
import { ProductCard } from '../../src/components/ProductCard';
import { Badge } from '../../src/components/Badge';
import { Skeleton } from '../../src/components/Skeleton';
import { ErrorState } from '../../src/components/ErrorState';
import { productService } from '../../src/services/productService';
import { bannerService } from '../../src/services/bannerService';
import { categoryService } from '../../src/services/categoryService';
import { useCartStore } from '../../src/store/cartStore';
import { useWishlistStore } from '../../src/store/wishlistStore';
import { useAuthStore } from '../../src/store/authStore';
import { pincodeService } from '../../src/services/pincodeService';
import { ScreenContainer } from '../../src/components/ScreenContainer';

const { width } = Dimensions.get('window');

const CATEGORY_ICON_MAP = {
  Smartphone: Smartphone,
  Sparkles: Sparkles,
  Home: HomeIcon,
  Heart: Heart,
  TrendingUp: TrendingUp,
};

export default function HomeScreen() {
  const router = useRouter();
  const addToCart = useCartStore((state) => state.addToCart);
  const { toggleWishlist, isInWishlist } = useWishlistStore();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const getAddresses = useAuthStore((s) => s.getAddresses);
  const guestLocation = useAuthStore((s) => s.guestLocation);
  const setGuestLocation = useAuthStore((s) => s.setGuestLocation);

  const addresses = typeof getAddresses === 'function' ? getAddresses() : [];
  const defaultAddress = addresses.find((a) => a.isDefault) || addresses[0] || null;

  const [pincodeModalVisible, setPincodeModalVisible] = useState(false);
  const [pincodeInput, setPincodeInput] = useState(guestLocation?.pincode || '');
  const [pincodeError, setPincodeError] = useState('');
  const [checkingPincode, setCheckingPincode] = useState(false);

  // Async data states
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const [banners, setBanners] = useState([]);
  const [categories, setCategories] = useState([]);
  const [flashDeals, setFlashDeals] = useState([]);
  const [dealsOfTheDay, setDealsOfTheDay] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [adStrips, setAdStrips] = useState([]);

  // Carousel state
  const [activeSlide, setActiveSlide] = useState(0);
  const bannerScrollRef = useRef(null);

  // Flash sale countdown timer state
  const [timeLeft, setTimeLeft] = useState({ hours: 4, minutes: 28, seconds: 15 });

  const loadHomeData = async () => {
    try {
      setError(null);
      const [
        loadedBanners,
        loadedCategories,
        loadedFlashDeals,
        loadedDeals,
        loadedNewArrivals,
        loadedBestSellers,
        loadedAdStrips,
      ] = await Promise.all([
        bannerService.getHeroBanners(),
        categoryService.getCategories(),
        productService.getFlashDeals(),
        productService.getDealsOfTheDay(),
        productService.getNewArrivals(),
        productService.getBestSellers(),
        bannerService.getAdStrips(),
      ]);

      setBanners(loadedBanners);
      setCategories(loadedCategories);
      setFlashDeals(loadedFlashDeals);
      setDealsOfTheDay(loadedDeals);
      setNewArrivals(loadedNewArrivals);
      setBestSellers(loadedBestSellers);
      setAdStrips(loadedAdStrips);
    } catch (err) {
      setError(err.message || 'Failed to load store catalog');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadHomeData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadHomeData();
  };

  // Real-time ticking flash sale countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        }
        return { hours: 0, minutes: 0, seconds: 0 };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Auto-sliding carousel interval
  useEffect(() => {
    if (banners.length <= 1) return;
    const carouselTimer = setInterval(() => {
      setActiveSlide((prev) => {
        const next = (prev + 1) % banners.length;
        if (bannerScrollRef.current) {
          bannerScrollRef.current.scrollTo({
            x: next * (width - SPACING.lg * 2),
            animated: true,
          });
        }
        return next;
      });
    }, 4500);

    return () => clearInterval(carouselTimer);
  }, [banners.length]);

  const handleProductPress = (product) => {
    router.push({
      pathname: '/product-details',
      params: { id: product.id, title: product.title },
    });
  };

  const handleCategoryPress = (category) => {
    router.push({
      pathname: '/plp',
      params: { categorySlug: category.slug, categoryName: category.name },
    });
  };

  const handleDeliverBarPress = () => {
    if (isAuthenticated) {
      router.push('/account/addresses');
    } else {
      setPincodeError('');
      setPincodeModalVisible(true);
    }
  };

  const handleCheckGuestPincode = async () => {
    setPincodeError('');
    setCheckingPincode(true);
    try {
      const res = await pincodeService.checkServiceability(pincodeInput);
      if (!res.serviceable) {
        setPincodeError(res.message || 'Delivery not available for this pincode');
        return;
      }
      setGuestLocation({
        pincode: res.pincode,
        city: res.city,
        state: res.state,
        estimatedDelivery: res.estimatedDelivery,
        serviceable: true,
      });
      setPincodeModalVisible(false);
    } finally {
      setCheckingPincode(false);
    }
  };

  const formatDigits = (val) => (val < 10 ? `0${val}` : `${val}`);

  if (isLoading) {
    return (
      <ScreenContainer backgroundColor="#FFFFFF" statusBarStyle="dark" edges={['top']}>
        <View style={styles.screen}>
          {/* Deliver Bar Skeleton */}
        <View style={styles.deliverBar}>
          <Skeleton width={140} height={20} />
          <Skeleton width={80} height={24} borderRadius={RADIUS.full} />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Search bar skeleton */}
          <View style={styles.searchSection}>
            <Skeleton width="100%" height={48} borderRadius={RADIUS.full} />
          </View>

          {/* Banner Skeleton */}
          <View style={{ marginHorizontal: SPACING.lg, marginBottom: SPACING.lg }}>
            <Skeleton width="100%" height={170} borderRadius={RADIUS.lg} />
          </View>

          {/* Category Scroller Skeleton */}
          <View style={{ flexDirection: 'row', gap: 12, paddingHorizontal: SPACING.lg, marginBottom: SPACING.xl }}>
            {[1, 2, 3, 4].map((i) => (
              <View key={i} style={{ alignItems: 'center', gap: 8 }}>
                <Skeleton width={56} height={56} circle />
                <Skeleton width={48} height={12} />
              </View>
            ))}
          </View>

          {/* Product Grid Skeleton */}
          <View style={{ paddingHorizontal: SPACING.lg, gap: 12 }}>
            <Skeleton width={160} height={24} />
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <Skeleton width={(width - 44) / 2} height={230} borderRadius={RADIUS.md} />
              <Skeleton width={(width - 44) / 2} height={230} borderRadius={RADIUS.md} />
            </View>
          </View>
        </ScrollView>
        </View>
      </ScreenContainer>
    );
  }

  if (error) {
    return (
      <ScreenContainer backgroundColor="#F8FAFC" statusBarStyle="dark" edges={['top']}>
        <View style={styles.screen}>
          <ErrorState
            title="Could Not Connect to Catalog"
            message={error}
            onRetry={loadHomeData}
          />
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer backgroundColor="#FFFFFF" statusBarStyle="dark" edges={['top']}>
      <View style={styles.screen}>
        {/* 1. Sticky Deliver-To Bar */}
      <TouchableOpacity style={styles.deliverBar} onPress={handleDeliverBarPress} activeOpacity={0.8}>
        <View style={styles.deliverLeft}>
          <MapPin size={16} color={COLORS.primaryContainer} style={styles.pinIcon} />
          <View>
            <Text style={styles.deliverLabel}>Deliver to</Text>
            <Text style={styles.deliverAddress} numberOfLines={1}>
              {isAuthenticated
                ? defaultAddress
                  ? `${defaultAddress.pincode} • ${defaultAddress.city}, ${defaultAddress.state}`
                  : 'Add delivery address'
                : guestLocation?.pincode
                ? `${guestLocation.pincode} • ${guestLocation.city}`
                : 'Set delivery pincode'}
            </Text>
          </View>
        </View>

        <View style={styles.expressPill}>
          <Zap size={12} color={COLORS.tertiaryContainer} fill={COLORS.tertiaryContainer} />
          <Text style={styles.expressText}>
            {guestLocation?.estimatedDelivery || 'Check SLA'}
          </Text>
        </View>
      </TouchableOpacity>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* 2. Interactive Search Bar (navigates to Search screen) */}
        <TouchableOpacity
          style={styles.searchSection}
          activeOpacity={0.9}
          onPress={() => router.push('/search')}
        >
          <SearchBar
            value=""
            editable={false}
            pointerEvents="none"
            placeholder={`Search ${APP_CONFIG.appName} products, brands...`}
          />
        </TouchableOpacity>

        {/* 3. Auto-Sliding Hero Carousel */}
        {banners.length > 0 && (
          <View style={styles.carouselContainer}>
            <ScrollView
              ref={bannerScrollRef}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={(e) => {
                const slideWidth = width - SPACING.lg * 2;
                const offset = e.nativeEvent.contentOffset.x;
                const idx = Math.round(offset / slideWidth);
                setActiveSlide(idx);
              }}
              style={styles.bannerScroller}
            >
              {banners.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.bannerSlide, { backgroundColor: item.backgroundColor }]}
                  activeOpacity={0.9}
                  onPress={() => {
                    router.push({
                      pathname: '/plp',
                      params: { categorySlug: item.targetCategory, title: item.title },
                    });
                  }}
                >
                  <View style={styles.bannerInfo}>
                    <View style={styles.bannerBadge}>
                      <Text style={styles.bannerBadgeText}>{item.badge}</Text>
                    </View>
                    <Text style={styles.bannerSlideTitle}>{item.title}</Text>
                    <Text style={styles.bannerHeadline} numberOfLines={2}>
                      {item.headline}
                    </Text>
                    <View style={styles.couponPill}>
                      <Percent size={12} color="#FD761A" />
                      <Text style={styles.couponPillText}>Use {item.couponCode}</Text>
                    </View>
                  </View>

                  <View style={styles.bannerImageContainer}>
                    <Image
                      source={{ uri: item.imageUrl }}
                      style={styles.bannerImage}
                      resizeMode="cover"
                    />
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Pagination Dots */}
            <View style={styles.dotsRow}>
              {banners.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.dot,
                    activeSlide === index ? styles.dotActive : styles.dotInactive,
                  ]}
                />
              ))}
            </View>
          </View>
        )}

        {/* 5. Category Icon Scroller */}
        <View style={styles.categoriesSection}>
          <SectionHeader
            title="Explore Categories"
            actionText="View All"
            onActionPress={() => router.push('/(tabs)/categories')}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesContent}
          >
            {categories.map((cat) => {
              const IconComponent = CATEGORY_ICON_MAP[cat.iconName] || Smartphone;
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={styles.categoryItem}
                  activeOpacity={0.7}
                  onPress={() => handleCategoryPress(cat)}
                >
                  <View style={styles.categoryIconCircle}>
                    <IconComponent size={24} color="#1E40AF" />
                  </View>
                  <Text style={styles.categoryName} numberOfLines={2}>
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* 6. Flash Sale Section with Real-Time Ticking Countdown */}
        {flashDeals.length > 0 && (
          <View style={styles.flashSection}>
            <View style={styles.flashHeaderRow}>
              <View style={styles.flashTitleGroup}>
                <View style={styles.flameIconBox}>
                  <Flame size={20} color="#FFFFFF" />
                </View>
                <View>
                  <Text style={styles.flashTitle}>Flash Sale</Text>
                  <Text style={styles.flashSubtitle}>Limited Stock Deals</Text>
                </View>
              </View>

              {/* Countdown Ticker */}
              <View style={styles.timerBadge}>
                <Clock size={14} color="#FD761A" />
                <Text style={styles.timerDigits}>
                  {formatDigits(timeLeft.hours)}:{formatDigits(timeLeft.minutes)}:
                  {formatDigits(timeLeft.seconds)}
                </Text>
              </View>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalProducts}
            >
              {flashDeals.map((prod) => (
                <View key={prod.id} style={styles.flashCardWrap}>
                  <ProductCard
                    product={prod}
                    onPress={() => handleProductPress(prod)}
                    onAddToCart={() => addToCart(prod)}
                    onToggleWishlist={() => toggleWishlist(prod)}
                    isWishlisted={isInWishlist(prod.id)}
                  />
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* 7. Advertisement Banner Strips */}
        {adStrips.length > 0 && (
          <View style={styles.adSection}>
            {adStrips.map((strip) => (
              <View
                key={strip.id}
                style={[
                  styles.adStripCard,
                  { backgroundColor: strip.bgColor, borderColor: strip.borderColor },
                ]}
              >
                <View style={styles.adLeft}>
                  <CreditCard size={20} color={strip.textColor} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.adTitle, { color: strip.textColor }]}>{strip.title}</Text>
                    <Text style={[styles.adSub, { color: strip.textColor }]}>{strip.subtitle}</Text>
                  </View>
                </View>
                <View style={styles.adCodeBadge}>
                  <Text style={styles.adCodeText}>{strip.code}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* 8. Deals of the Day Grid */}
        {dealsOfTheDay.length > 0 && (
          <View style={styles.gridSection}>
            <SectionHeader
              title="Deals of the Day"
              subtitle="Flat 35% to 55% Off Authentic Merchandise"
              actionText="See All"
              onActionPress={() => router.push('/plp')}
            />
            <View style={styles.productGrid}>
              {dealsOfTheDay.slice(0, 4).map((prod) => (
                <View key={prod.id} style={styles.gridCardCol}>
                  <ProductCard
                    product={prod}
                    onPress={() => handleProductPress(prod)}
                    onAddToCart={() => addToCart(prod)}
                    onToggleWishlist={() => toggleWishlist(prod)}
                    isWishlisted={isInWishlist(prod.id)}
                  />
                </View>
              ))}
            </View>
          </View>
        )}

        {/* 9. New Arrivals Section */}
        {newArrivals.length > 0 && (
          <View style={styles.horizontalSection}>
            <SectionHeader
              title="New Arrivals"
              subtitle="Fresh Harvest & Master Crafts"
              actionText="View All"
              onActionPress={() => router.push('/plp')}
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalProducts}
            >
              {newArrivals.map((prod) => (
                <View key={prod.id} style={styles.horizontalCardWrap}>
                  <ProductCard
                    product={prod}
                    onPress={() => handleProductPress(prod)}
                    onAddToCart={() => addToCart(prod)}
                    onToggleWishlist={() => toggleWishlist(prod)}
                    isWishlisted={isInWishlist(prod.id)}
                  />
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* 10. Best Sellers Section */}
        {bestSellers.length > 0 && (
          <View style={styles.gridSection}>
            <SectionHeader
              title="Best Sellers"
              subtitle="Highest Rated by Over 2,00,000 Patrons"
              actionText="View All"
              onActionPress={() => router.push('/plp')}
            />
            <View style={styles.productGrid}>
              {bestSellers.slice(0, 4).map((prod) => (
                <View key={prod.id} style={styles.gridCardCol}>
                  <ProductCard
                    product={prod}
                    onPress={() => handleProductPress(prod)}
                    onAddToCart={() => addToCart(prod)}
                    onToggleWishlist={() => toggleWishlist(prod)}
                    isWishlisted={isInWishlist(prod.id)}
                  />
                </View>
              ))}
            </View>
          </View>
        )}

        {/* 11. Bharat Direct Promise Footer */}
        <View style={styles.promiseCard}>
          <Text style={styles.promiseTitle}>The Bharat Direct Assurance</Text>
          <Text style={styles.promiseBody}>
            Every order ships from our verified single warehouse. Genuine artisan products, fair manufacturer prices, zero counterfeit marketplace sellers.
          </Text>
          <View style={styles.promiseBadges}>
            <View style={styles.promiseBadge}>
              <Award size={14} color="#059669" />
              <Text style={styles.promiseBadgeText}>100% Genuine</Text>
            </View>
            <View style={styles.promiseBadge}>
              <Zap size={14} color="#059669" />
              <Text style={styles.promiseBadgeText}>Fast Hub Dispatch</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <Modal
        visible={pincodeModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPincodeModalVisible(false)}
        statusBarTranslucent={Platform.OS === 'android'}
      >
        <TouchableOpacity
          style={{
            flex: 1,
            backgroundColor: 'rgba(11, 28, 48, 0.5)',
            justifyContent: 'center',
            padding: SPACING.lg,
          }}
          activeOpacity={1}
          onPress={() => setPincodeModalVisible(false)}
        >
          <View
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: RADIUS.xl,
              padding: SPACING.lg,
              gap: SPACING.sm,
            }}
            onStartShouldSetResponder={() => true}
          >
            <Text style={{ fontFamily: TYPOGRAPHY.fontFamily.bold, fontSize: 16, color: '#0F172A' }}>
              Set Delivery PIN Code
            </Text>
            <Text style={{ fontFamily: TYPOGRAPHY.fontFamily.regular, fontSize: 13, color: '#64748B' }}>
              Enter a 6-digit Indian PIN code to check delivery availability.
            </Text>
            <TextInput
              style={{
                borderWidth: 1,
                borderColor: '#CBD5E1',
                borderRadius: RADIUS.md,
                paddingHorizontal: SPACING.md,
                height: 44,
                fontSize: 15,
                color: '#0F172A',
              }}
              placeholder="e.g. 400050"
              keyboardType="number-pad"
              maxLength={6}
              value={pincodeInput}
              onChangeText={(t) => {
                setPincodeInput(t.replace(/\D/g, ''));
                if (pincodeError) setPincodeError('');
              }}
            />
            {pincodeError ? (
              <Text style={{ color: '#DC2626', fontSize: 12, fontFamily: TYPOGRAPHY.fontFamily.medium }}>
                {pincodeError}
              </Text>
            ) : null}
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 4 }}>
              <TouchableOpacity
                onPress={() => setPincodeModalVisible(false)}
                style={{ paddingHorizontal: 14, paddingVertical: 10 }}
              >
                <Text style={{ color: '#64748B', fontFamily: TYPOGRAPHY.fontFamily.semiBold }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleCheckGuestPincode}
                disabled={checkingPincode}
                style={{
                  backgroundColor: COLORS.primaryContainer,
                  paddingHorizontal: 18,
                  paddingVertical: 10,
                  borderRadius: RADIUS.md,
                }}
              >
                <Text style={{ color: '#FFFFFF', fontFamily: TYPOGRAPHY.fontFamily.bold }}>
                  {checkingPincode ? 'Checking...' : 'Apply'}
                </Text>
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
  deliverBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  deliverLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    flex: 1,
  },
  pinIcon: {
    marginTop: 2,
  },
  deliverLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 10,
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  deliverAddress: {
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    fontSize: 13,
    color: '#0F172A',
  },
  expressPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  expressText: {
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    fontSize: 11,
    color: '#059669',
  },
  scrollContent: {
    paddingBottom: SPACING['3xl'],
  },
  searchSection: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  carouselContainer: {
    marginBottom: SPACING.lg,
  },
  bannerScroller: {
    paddingHorizontal: SPACING.lg,
  },
  bannerSlide: {
    width: width - SPACING.lg * 2,
    height: 168,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    overflow: 'hidden',
    marginRight: SPACING.lg,
  },
  bannerInfo: {
    flex: 1,
    justifyContent: 'center',
    paddingRight: SPACING.sm,
  },
  bannerBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
    marginBottom: 6,
  },
  bannerBadgeText: {
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    fontSize: 10,
    color: '#FFFFFF',
  },
  bannerSlideTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 18,
    color: '#FFFFFF',
    lineHeight: 22,
    marginBottom: 2,
  },
  bannerHeadline: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.85)',
    lineHeight: 16,
    marginBottom: 8,
  },
  couponPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    alignSelf: 'flex-start',
  },
  couponPillText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: '#FD761A',
  },
  bannerImageContainer: {
    width: 108,
    height: 108,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginTop: SPACING.sm,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  dotActive: {
    width: 18,
    backgroundColor: '#1E40AF',
  },
  dotInactive: {
    width: 6,
    backgroundColor: '#CBD5E1',
  },
  categoriesSection: {
    marginBottom: SPACING.lg,
  },
  categoriesContent: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.md,
  },
  categoryItem: {
    alignItems: 'center',
    width: 76,
  },
  categoryIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  categoryName: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 11,
    color: '#1E293B',
    textAlign: 'center',
    lineHeight: 14,
  },
  flashSection: {
    backgroundColor: '#FFF7ED',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#FED7AA',
    paddingVertical: SPACING.md,
    marginBottom: SPACING.lg,
  },
  flashHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
  },
  flashTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  flameIconBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EA580C',
    justifyContent: 'center',
    alignItems: 'center',
  },
  flashTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 16,
    color: '#9A3412',
  },
  flashSubtitle: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: '#C2410C',
  },
  timerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#FDBA74',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },
  timerDigits: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#C2410C',
    letterSpacing: 1,
  },
  horizontalProducts: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.md,
  },
  flashCardWrap: {
    width: 170,
  },
  horizontalCardWrap: {
    width: 170,
  },
  adSection: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  adStripCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  adLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  adTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
  },
  adSub: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
  },
  adCodeBadge: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  adCodeText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: '#00288E',
  },
  gridSection: {
    marginBottom: SPACING.lg,
  },
  horizontalSection: {
    marginBottom: SPACING.lg,
  },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SPACING.lg,
    gap: SPACING.md,
  },
  gridCardCol: {
    width: (width - SPACING.lg * 2 - SPACING.md) / 2,
  },
  promiseCard: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.sm,
    padding: SPACING.lg,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  promiseTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 14,
    color: '#0F172A',
  },
  promiseBody: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: SPACING.xs,
  },
  promiseBadges: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  promiseBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  promiseBadgeText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 11,
    color: '#059669',
  },
});
