import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Modal,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ArrowLeft,
  SlidersHorizontal,
  ArrowUpDown,
  LayoutGrid,
  List as ListIcon,
  Check,
  X,
  Heart,
  ShoppingBag,
  Star,
  RotateCcw,
  Search,
} from 'lucide-react-native';
import { COLORS } from '../src/constants/colors';
import { TYPOGRAPHY } from '../src/constants/typography';
import { SPACING } from '../src/constants/spacing';
import { RADIUS } from '../src/constants/radius';
import { ProductCard } from '../src/components/ProductCard';
import { Skeleton } from '../src/components/Skeleton';
import { EmptyState } from '../src/components/EmptyState';
import { ScreenContainer } from '../src/components/ScreenContainer';
import { productService } from '../src/services/productService';
import { useCartStore } from '../src/store/cartStore';
import { useWishlistStore } from '../src/store/wishlistStore';

const { width, height } = Dimensions.get('window');

const SORT_OPTIONS = [
  { id: 'relevance', label: 'Popularity / Relevance' },
  { id: 'price_asc', label: 'Price: Low to High' },
  { id: 'price_desc', label: 'Price: High to Low' },
  { id: 'rating', label: 'Rating: High to Low' },
  { id: 'newest', label: 'Newest Arrivals' },
];

const PRICE_BUCKETS = [
  { id: 'all', label: 'All Prices', min: null, max: null },
  { id: 'under_1000', label: 'Under ₹1,000', min: 0, max: 1000 },
  { id: '1000_5000', label: '₹1,000 - ₹5,000', min: 1000, max: 5000 },
  { id: '5000_15000', label: '₹5,000 - ₹15,000', min: 5000, max: 15000 },
  { id: 'above_15000', label: 'Above ₹15,000', min: 15000, max: null },
];

const RATING_OPTIONS = [
  { id: 'all', label: 'Any Rating', minRating: null },
  { id: '4_star', label: '4★ & above', minRating: 4.0 },
  { id: '3_star', label: '3★ & above', minRating: 3.0 },
];

export default function ProductListingScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const categorySlug = params.categorySlug;
  const subCategorySlug = params.subCategorySlug;
  const categoryName = params.categoryName || params.title;
  const searchQuery = params.search;

  const { items: cartItems = [], addToCart } = useCartStore();
  const { items: wishlist = [], toggleWishlist, isInWishlist } = useWishlistStore();

  // Display mode: 'grid' | 'list'
  const [viewMode, setViewMode] = useState('grid');

  // Products & Loading
  const [products, setProducts] = useState([]);
  const [availableBrands, setAvailableBrands] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Active Sorting & Filtering State
  const [sortBy, setSortBy] = useState('relevance');
  const [selectedPriceBucket, setSelectedPriceBucket] = useState('all');
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [selectedRating, setSelectedRating] = useState('all');
  const [inStockOnly, setInStockOnly] = useState(false);

  // Modals state
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Draft Filter state inside Filter Bottom Sheet
  const [filterActiveTab, setFilterActiveTab] = useState('price'); // 'price' | 'brand' | 'rating' | 'availability'
  const [draftPriceBucket, setDraftPriceBucket] = useState('all');
  const [draftBrands, setDraftBrands] = useState([]);
  const [draftRating, setDraftRating] = useState('all');
  const [draftInStock, setDraftInStock] = useState(false);

  // Load brands on mount / category change
  useEffect(() => {
    productService.getAvailableBrands(categorySlug).then(setAvailableBrands);
  }, [categorySlug]);

  // Fetch products based on active filters
  const fetchFilteredProducts = async () => {
    setIsLoading(true);
    try {
      const bucket = PRICE_BUCKETS.find((b) => b.id === selectedPriceBucket);
      const ratingOpt = RATING_OPTIONS.find((r) => r.id === selectedRating);

      const data = await productService.getProducts({
        categorySlug,
        subCategorySlug,
        search: searchQuery,
        sortBy,
        minPrice: bucket?.min,
        maxPrice: bucket?.max,
        minRating: ratingOpt?.minRating,
        inStockOnly,
        brands: selectedBrands,
      });
      setProducts(data);
    } catch (err) {
      setProducts([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFilteredProducts();
  }, [
    categorySlug,
    subCategorySlug,
    searchQuery,
    sortBy,
    selectedPriceBucket,
    selectedBrands,
    selectedRating,
    inStockOnly,
  ]);

  // Open Filter Sheet & sync draft with active
  const openFilterSheet = () => {
    setDraftPriceBucket(selectedPriceBucket);
    setDraftBrands([...selectedBrands]);
    setDraftRating(selectedRating);
    setDraftInStock(inStockOnly);
    setIsFilterOpen(true);
  };

  // Apply draft filters
  const applyFilters = () => {
    setSelectedPriceBucket(draftPriceBucket);
    setSelectedBrands([...draftBrands]);
    setSelectedRating(draftRating);
    setInStockOnly(draftInStock);
    setIsFilterOpen(false);
  };

  // Clear all filters
  const clearAllFilters = () => {
    setSelectedPriceBucket('all');
    setSelectedBrands([]);
    setSelectedRating('all');
    setInStockOnly(false);
    setDraftPriceBucket('all');
    setDraftBrands([]);
    setDraftRating('all');
    setDraftInStock(false);
  };

  // Calculate total active filter count
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (selectedPriceBucket !== 'all') count++;
    if (selectedBrands.length > 0) count += selectedBrands.length;
    if (selectedRating !== 'all') count++;
    if (inStockOnly) count++;
    return count;
  }, [selectedPriceBucket, selectedBrands, selectedRating, inStockOnly]);

  const currentSortLabel =
    SORT_OPTIONS.find((s) => s.id === sortBy)?.label || 'Popularity';

  const handleProductPress = (product) => {
    router.push({
      pathname: '/product-details',
      params: { id: product.id, title: product.title },
    });
  };

  const pageTitle = searchQuery
    ? `Results for "${searchQuery}"`
    : categoryName || 'All Products';

  return (
    <ScreenContainer backgroundColor="#FFFFFF" statusBarStyle="dark" edges={['top', 'bottom']}>
      <View style={styles.screen}>
        {/* 1. Header Bar */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
            hitSlop={12}
            activeOpacity={0.7}
          >
            <ArrowLeft size={22} color="#0B1C30" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {pageTitle}
            </Text>
            <Text style={styles.headerCount}>{products.length} Items Available</Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => router.push('/search')}
            activeOpacity={0.7}
          >
            <Search size={20} color="#0B1C30" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => router.push('/(tabs)/wishlist')}
            activeOpacity={0.7}
          >
            <Heart size={20} color="#0B1C30" />
            {(wishlist?.length || 0) > 0 && (
              <View style={styles.badgeCount}>
                <Text style={styles.badgeCountText}>{wishlist.length}</Text>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => router.push('/(tabs)/cart')}
            activeOpacity={0.7}
          >
            <ShoppingBag size={20} color="#0B1C30" />
            {(cartItems?.length || 0) > 0 && (
              <View style={styles.badgeCount}>
                <Text style={styles.badgeCountText}>{cartItems.length}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* 2. Sticky Action Toolbar: Sort, Filter, Grid/List */}
      <View style={styles.toolbar}>
        {/* Sort Trigger */}
        <TouchableOpacity
          style={styles.toolBtn}
          onPress={() => setIsSortOpen(true)}
          activeOpacity={0.7}
        >
          <ArrowUpDown size={15} color="#1E40AF" />
          <Text style={styles.toolBtnText} numberOfLines={1}>
            Sort: <Text style={styles.toolBtnBold}>{currentSortLabel}</Text>
          </Text>
        </TouchableOpacity>

        {/* Filter Trigger */}
        <TouchableOpacity
          style={[styles.toolBtn, activeFilterCount > 0 && styles.filterBtnActive]}
          onPress={openFilterSheet}
          activeOpacity={0.7}
        >
          <SlidersHorizontal size={15} color={activeFilterCount > 0 ? '#1E40AF' : '#475569'} />
          <Text style={[styles.toolBtnText, activeFilterCount > 0 && styles.filterTextActive]}>
            Filter
          </Text>
          {activeFilterCount > 0 && (
            <View style={styles.filterPill}>
              <Text style={styles.filterPillText}>{activeFilterCount}</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* View Mode Toggle */}
        <TouchableOpacity
          style={styles.viewToggleBtn}
          onPress={() => setViewMode((prev) => (prev === 'grid' ? 'list' : 'grid'))}
          activeOpacity={0.7}
        >
          {viewMode === 'grid' ? (
            <ListIcon size={18} color="#0B1C30" />
          ) : (
            <LayoutGrid size={18} color="#0B1C30" />
          )}
        </TouchableOpacity>
      </View>

      {/* 3. Active Filter Chips Row */}
      {activeFilterCount > 0 && (
        <View style={styles.activeFiltersRow}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterChipsContent}>
            {selectedPriceBucket !== 'all' && (
              <View style={styles.activeChip}>
                <Text style={styles.activeChipText}>
                  {PRICE_BUCKETS.find((b) => b.id === selectedPriceBucket)?.label}
                </Text>
                <TouchableOpacity onPress={() => setSelectedPriceBucket('all')} hitSlop={6}>
                  <X size={12} color="#1E40AF" />
                </TouchableOpacity>
              </View>
            )}

            {selectedBrands.map((brand) => (
              <View key={brand} style={styles.activeChip}>
                <Text style={styles.activeChipText}>{brand}</Text>
                <TouchableOpacity
                  onPress={() => setSelectedBrands((prev) => prev.filter((b) => b !== brand))}
                  hitSlop={6}
                >
                  <X size={12} color="#1E40AF" />
                </TouchableOpacity>
              </View>
            ))}

            {selectedRating !== 'all' && (
              <View style={styles.activeChip}>
                <Text style={styles.activeChipText}>
                  {RATING_OPTIONS.find((r) => r.id === selectedRating)?.label}
                </Text>
                <TouchableOpacity onPress={() => setSelectedRating('all')} hitSlop={6}>
                  <X size={12} color="#1E40AF" />
                </TouchableOpacity>
              </View>
            )}

            {inStockOnly && (
              <View style={styles.activeChip}>
                <Text style={styles.activeChipText}>In Stock</Text>
                <TouchableOpacity onPress={() => setInStockOnly(false)} hitSlop={6}>
                  <X size={12} color="#1E40AF" />
                </TouchableOpacity>
              </View>
            )}

            <TouchableOpacity style={styles.clearAllBtn} onPress={clearAllFilters} activeOpacity={0.7}>
              <Text style={styles.clearAllText}>Clear All</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      )}

      {/* 4. Product Catalog Area */}
      <ScrollView
        contentContainerStyle={styles.catalogScroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Stitch Screen 15: Loading Skeleton State */}
        {isLoading && (
          <View style={viewMode === 'grid' ? styles.gridWrap : styles.listWrap}>
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <View
                key={i}
                style={
                  viewMode === 'grid'
                    ? { width: (width - SPACING.lg * 2 - SPACING.md) / 2, marginBottom: 12 }
                    : { width: '100%', marginBottom: 12 }
                }
              >
                <Skeleton
                  width="100%"
                  height={viewMode === 'grid' ? 240 : 120}
                  borderRadius={RADIUS.md}
                />
              </View>
            ))}
          </View>
        )}

        {/* Empty Filter / Search State */}
        {!isLoading && products.length === 0 && (
          <View style={styles.emptyWrap}>
            <EmptyState
              title="No Products Match Your Criteria"
              description="Try relaxing your filters or exploring different categories in our authentic Indian store."
              actionLabel="Reset All Filters"
              onAction={clearAllFilters}
            />
          </View>
        )}

        {/* Loaded Product Cards */}
        {!isLoading && products.length > 0 && (
          <View style={viewMode === 'grid' ? styles.gridWrap : styles.listWrap}>
            {products.map((item) => (
              <View
                key={item.id}
                style={
                  viewMode === 'grid'
                    ? { width: (width - SPACING.lg * 2 - SPACING.md) / 2 }
                    : { width: '100%' }
                }
              >
                <ProductCard
                  product={item}
                  layout={viewMode}
                  onPress={() => handleProductPress(item)}
                  onWishlistToggle={() => toggleWishlist(item)}
                  isWishlisted={isInWishlist(item.id)}
                  onAddToCart={() => addToCart(item)}
                />
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* 5. Stitch Screen 13: Sort Bottom Sheet */}
      <Modal
        visible={isSortOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsSortOpen(false)}
        statusBarTranslucent={Platform.OS === 'android'}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setIsSortOpen(false)}
        >
          <View
            style={[styles.sortSheetContainer, { paddingBottom: Math.max(insets.bottom, 16) }]}
            onStartShouldSetResponder={() => true}
          >
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Sort Products By</Text>
              <TouchableOpacity onPress={() => setIsSortOpen(false)} hitSlop={10}>
                <X size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <View style={styles.sortList}>
              {SORT_OPTIONS.map((opt) => {
                const isSelected = sortBy === opt.id;
                return (
                  <TouchableOpacity
                    key={opt.id}
                    style={[styles.sortOptionRow, isSelected && styles.sortOptionSelected]}
                    onPress={() => {
                      setSortBy(opt.id);
                      setIsSortOpen(false);
                    }}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.sortOptionText,
                        isSelected && styles.sortOptionTextSelected,
                      ]}
                    >
                      {opt.label}
                    </Text>
                    {isSelected && <Check size={18} color="#1E40AF" strokeWidth={2.5} />}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* 6. Stitch Screen 12: Filter Bottom Sheet (Two-Column Architecture) */}
      <Modal
        visible={isFilterOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setIsFilterOpen(false)}
        statusBarTranslucent={Platform.OS === 'android'}
      >
        <View style={styles.filterModalOverlay}>
          <View style={[styles.filterSheetContainer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
            {/* Filter Header */}
            <View style={styles.filterSheetHeader}>
              <View>
                <Text style={styles.sheetTitle}>Filter Products</Text>
                <Text style={styles.filterSubCount}>{products.length} Matching Items</Text>
              </View>
              <TouchableOpacity onPress={() => setIsFilterOpen(false)} hitSlop={10}>
                <X size={22} color="#0B1C30" />
              </TouchableOpacity>
            </View>

            {/* Two-Column Filter Body */}
            <View style={styles.filterBody}>
              {/* Left Tabs Column */}
              <View style={styles.filterLeftRail}>
                <TouchableOpacity
                  style={[
                    styles.filterTab,
                    filterActiveTab === 'price' && styles.filterTabActive,
                  ]}
                  onPress={() => setFilterActiveTab('price')}
                >
                  <Text
                    style={[
                      styles.filterTabText,
                      filterActiveTab === 'price' && styles.filterTabTextActive,
                    ]}
                  >
                    Price Range
                  </Text>
                  {draftPriceBucket !== 'all' && <View style={styles.tabBadgeDot} />}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.filterTab,
                    filterActiveTab === 'brand' && styles.filterTabActive,
                  ]}
                  onPress={() => setFilterActiveTab('brand')}
                >
                  <Text
                    style={[
                      styles.filterTabText,
                      filterActiveTab === 'brand' && styles.filterTabTextActive,
                    ]}
                  >
                    Brand
                  </Text>
                  {draftBrands.length > 0 && <View style={styles.tabBadgeDot} />}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.filterTab,
                    filterActiveTab === 'rating' && styles.filterTabActive,
                  ]}
                  onPress={() => setFilterActiveTab('rating')}
                >
                  <Text
                    style={[
                      styles.filterTabText,
                      filterActiveTab === 'rating' && styles.filterTabTextActive,
                    ]}
                  >
                    Rating
                  </Text>
                  {draftRating !== 'all' && <View style={styles.tabBadgeDot} />}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.filterTab,
                    filterActiveTab === 'availability' && styles.filterTabActive,
                  ]}
                  onPress={() => setFilterActiveTab('availability')}
                >
                  <Text
                    style={[
                      styles.filterTabText,
                      filterActiveTab === 'availability' && styles.filterTabTextActive,
                    ]}
                  >
                    Availability
                  </Text>
                  {draftInStock && <View style={styles.tabBadgeDot} />}
                </TouchableOpacity>
              </View>

              {/* Right Options Column */}
              <ScrollView style={styles.filterRightContent} showsVerticalScrollIndicator={false}>
                {/* Price Options */}
                {filterActiveTab === 'price' && (
                  <View style={styles.optionsList}>
                    {PRICE_BUCKETS.map((bucket) => {
                      const isSelected = draftPriceBucket === bucket.id;
                      return (
                        <TouchableOpacity
                          key={bucket.id}
                          style={styles.optionRow}
                          onPress={() => setDraftPriceBucket(bucket.id)}
                          activeOpacity={0.7}
                        >
                          <Text
                            style={[
                              styles.optionLabel,
                              isSelected && styles.optionLabelSelected,
                            ]}
                          >
                            {bucket.label}
                          </Text>
                          <View
                            style={[
                              styles.radioCircle,
                              isSelected && styles.radioCircleSelected,
                            ]}
                          >
                            {isSelected && <View style={styles.radioInnerDot} />}
                          </View>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}

                {/* Brand Options */}
                {filterActiveTab === 'brand' && (
                  <View style={styles.optionsList}>
                    {availableBrands.map((brand) => {
                      const isChecked = draftBrands.includes(brand);
                      return (
                        <TouchableOpacity
                          key={brand}
                          style={styles.optionRow}
                          onPress={() => {
                            if (isChecked) {
                              setDraftBrands(draftBrands.filter((b) => b !== brand));
                            } else {
                              setDraftBrands([...draftBrands, brand]);
                            }
                          }}
                          activeOpacity={0.7}
                        >
                          <Text
                            style={[
                              styles.optionLabel,
                              isChecked && styles.optionLabelSelected,
                            ]}
                          >
                            {brand}
                          </Text>
                          <View
                            style={[
                              styles.checkboxBox,
                              isChecked && styles.checkboxBoxChecked,
                            ]}
                          >
                            {isChecked && <Check size={14} color="#FFFFFF" strokeWidth={3} />}
                          </View>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}

                {/* Rating Options */}
                {filterActiveTab === 'rating' && (
                  <View style={styles.optionsList}>
                    {RATING_OPTIONS.map((opt) => {
                      const isSelected = draftRating === opt.id;
                      return (
                        <TouchableOpacity
                          key={opt.id}
                          style={styles.optionRow}
                          onPress={() => setDraftRating(opt.id)}
                          activeOpacity={0.7}
                        >
                          <View style={styles.ratingLabelRow}>
                            <Text
                              style={[
                                styles.optionLabel,
                                isSelected && styles.optionLabelSelected,
                              ]}
                            >
                              {opt.label}
                            </Text>
                          </View>
                          <View
                            style={[
                              styles.radioCircle,
                              isSelected && styles.radioCircleSelected,
                            ]}
                          >
                            {isSelected && <View style={styles.radioInnerDot} />}
                          </View>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}

                {/* Availability Options */}
                {filterActiveTab === 'availability' && (
                  <View style={styles.optionsList}>
                    <TouchableOpacity
                      style={styles.optionRow}
                      onPress={() => setDraftInStock(!draftInStock)}
                      activeOpacity={0.7}
                    >
                      <Text
                        style={[
                          styles.optionLabel,
                          draftInStock && styles.optionLabelSelected,
                        ]}
                      >
                        In Stock Items Only
                      </Text>
                      <View
                        style={[
                          styles.checkboxBox,
                          draftInStock && styles.checkboxBoxChecked,
                        ]}
                      >
                        {draftInStock && <Check size={14} color="#FFFFFF" strokeWidth={3} />}
                      </View>
                    </TouchableOpacity>
                  </View>
                )}
              </ScrollView>
            </View>

            {/* Filter Bottom Action Bar */}
            <View style={styles.filterActionBar}>
              <TouchableOpacity
                style={styles.filterResetBtn}
                onPress={() => {
                  setDraftPriceBucket('all');
                  setDraftBrands([]);
                  setDraftRating('all');
                  setDraftInStock(false);
                }}
                activeOpacity={0.7}
              >
                <RotateCcw size={14} color="#64748B" />
                <Text style={styles.filterResetText}>Reset</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.filterApplyBtn}
                onPress={applyFilters}
                activeOpacity={0.8}
              >
                <Text style={styles.filterApplyText}>Apply Filters</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    flex: 1,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 16,
    color: '#0F172A',
  },
  headerCount: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: '#64748B',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  badgeCount: {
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
  badgeCountText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 9,
    color: '#FFFFFF',
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xs,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    gap: SPACING.sm,
  },
  toolBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 12,
    backgroundColor: '#F1F5F9',
    borderRadius: RADIUS.md,
    flex: 1,
  },
  filterBtnActive: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  toolBtnText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 12,
    color: '#334155',
  },
  toolBtnBold: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: '#1E40AF',
  },
  filterTextActive: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: '#1E40AF',
  },
  filterPill: {
    backgroundColor: '#1E40AF',
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterPillText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 10,
    color: '#FFFFFF',
  },
  viewToggleBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeFiltersRow: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  filterChipsContent: {
    paddingHorizontal: SPACING.lg,
    gap: 6,
    alignItems: 'center',
  },
  activeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingVertical: 4,
    paddingLeft: 10,
    paddingRight: 6,
    borderRadius: RADIUS.full,
  },
  activeChipText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 12,
    color: '#1E40AF',
  },
  clearAllBtn: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  clearAllText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    color: '#DC2626',
  },
  catalogScroll: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING['3xl'],
  },
  gridWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  listWrap: {
    gap: SPACING.sm,
  },
  emptyWrap: {
    marginTop: SPACING.xl,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  sortSheetContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING['2xl'],
    gap: SPACING.md,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingBottom: SPACING.sm,
  },
  sheetTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 16,
    color: '#0F172A',
  },
  sortList: {
    gap: 2,
  },
  sortOptionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 13,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.md,
  },
  sortOptionSelected: {
    backgroundColor: '#EFF6FF',
  },
  sortOptionText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 14,
    color: '#334155',
  },
  sortOptionTextSelected: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: '#1E40AF',
  },
  // Filter Modal
  filterModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  filterSheetContainer: {
    height: height * 0.75,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
  },
  filterSheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  filterSubCount: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  filterBody: {
    flex: 1,
    flexDirection: 'row',
  },
  filterLeftRail: {
    width: 124,
    backgroundColor: '#F8FAFC',
    borderRightWidth: 1,
    borderRightColor: '#E2E8F0',
  },
  filterTab: {
    paddingVertical: 14,
    paddingHorizontal: SPACING.md,
    borderLeftWidth: 3,
    borderLeftColor: 'transparent',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  filterTabActive: {
    backgroundColor: '#FFFFFF',
    borderLeftColor: '#1E40AF',
  },
  filterTabText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 13,
    color: '#64748B',
  },
  filterTabTextActive: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: '#0B1C30',
  },
  tabBadgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#1E40AF',
  },
  filterRightContent: {
    flex: 1,
    padding: SPACING.md,
  },
  optionsList: {
    gap: SPACING.xs,
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  optionLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 13,
    color: '#1E293B',
  },
  optionLabelSelected: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: '#1E40AF',
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#94A3B8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioCircleSelected: {
    borderColor: '#1E40AF',
  },
  radioInnerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#1E40AF',
  },
  checkboxBox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#94A3B8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxBoxChecked: {
    backgroundColor: '#1E40AF',
    borderColor: '#1E40AF',
  },
  ratingLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  filterActionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    gap: SPACING.md,
  },
  filterResetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.md,
    backgroundColor: '#F1F5F9',
  },
  filterResetText: {
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    fontSize: 13,
    color: '#475569',
  },
  filterApplyBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    backgroundColor: '#1E40AF',
  },
  filterApplyText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 14,
    color: '#FFFFFF',
  },
});
