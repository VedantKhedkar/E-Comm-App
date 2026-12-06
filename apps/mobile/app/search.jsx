import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Search as SearchIcon,
  Clock,
  TrendingUp,
  X,
  ChevronRight,
  Sparkles,
  ShoppingBag,
} from 'lucide-react-native';
import { COLORS } from '../src/constants/colors';
import { TYPOGRAPHY } from '../src/constants/typography';
import { SPACING } from '../src/constants/spacing';
import { RADIUS } from '../src/constants/radius';
import { SearchBar } from '../src/components/SearchBar';
import { ProductCard } from '../src/components/ProductCard';
import { EmptyState } from '../src/components/EmptyState';
import { Skeleton } from '../src/components/Skeleton';
import { ScreenContainer } from '../src/components/ScreenContainer';
import { useSearchStore } from '../src/store/searchStore';
import { productService } from '../src/services/productService';
import { useCartStore } from '../src/store/cartStore';
import { useWishlistStore } from '../src/store/wishlistStore';

const { width } = Dimensions.get('window');

const TRENDING_TAGS = [
  'Banarasi Saree',
  'Mixer Grinder 750W',
  'Noise Cancelling',
  'Darjeeling Tea',
  'Kumkumadi Tailam',
  'Automatic Watch',
];

export default function SearchScreen() {
  const router = useRouter();
  const { recentSearches, addRecentSearch, removeRecentSearch, clearRecentSearches } =
    useSearchStore();
  const addToCart = useCartStore((state) => state.addToCart);
  const { toggleWishlist, isInWishlist } = useWishlistStore();

  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [results, setResults] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  // Autocomplete suggestions as user types
  useEffect(() => {
    if (!query.trim()) {
      setSuggestions([]);
      if (!hasSearched) setResults([]);
      return;
    }

    let isMounted = true;
    productService.getSearchSuggestions(query).then((suggs) => {
      if (isMounted) setSuggestions(suggs);
    });

    return () => {
      isMounted = false;
    };
  }, [query]);

  const executeSearch = async (searchTerm) => {
    const term = (searchTerm || query).trim();
    if (!term) return;

    setQuery(term);
    addRecentSearch(term);
    setIsSearching(true);
    setHasSearched(true);
    setSuggestions([]);

    try {
      const items = await productService.getProducts({ search: term });
      setResults(items);
    } catch (err) {
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleProductPress = (product) => {
    router.push({
      pathname: '/product-details',
      params: { id: product.id, title: product.title },
    });
  };

  return (
    <ScreenContainer backgroundColor="#FFFFFF" statusBarStyle="dark" edges={['top', 'bottom']}>
      <View style={styles.screen}>
        {/* Top Search Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          hitSlop={12}
          activeOpacity={0.7}
        >
          <ArrowLeft size={22} color="#0B1C30" />
        </TouchableOpacity>

        <View style={styles.searchBarWrapper}>
          <SearchBar
            value={query}
            onChangeText={(text) => {
              setQuery(text);
              if (hasSearched && !text.trim()) {
                setHasSearched(false);
                setResults([]);
              }
            }}
            onClear={() => {
              setQuery('');
              setHasSearched(false);
              setResults([]);
              setSuggestions([]);
            }}
            placeholder="Search products, brands, crafts..."
            onSubmitEditing={() => executeSearch(query)}
            autoFocus
          />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Dynamic Typeahead Suggestions List */}
        {suggestions.length > 0 && !hasSearched && (
          <View style={styles.suggestionsContainer}>
            {suggestions.map((sugg, idx) => (
              <TouchableOpacity
                key={idx}
                style={styles.suggestionRow}
                onPress={() => executeSearch(sugg)}
                activeOpacity={0.7}
              >
                <View style={styles.suggestionLeft}>
                  <SearchIcon size={16} color="#6B7280" />
                  <Text style={styles.suggestionText}>{sugg}</Text>
                </View>
                <ChevronRight size={16} color="#9CA3AF" />
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Searching Skeleton Loader */}
        {isSearching && (
          <View style={styles.skeletonGrid}>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <Skeleton width={(width - 44) / 2} height={220} borderRadius={RADIUS.md} />
              <Skeleton width={(width - 44) / 2} height={220} borderRadius={RADIUS.md} />
            </View>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <Skeleton width={(width - 44) / 2} height={220} borderRadius={RADIUS.md} />
              <Skeleton width={(width - 44) / 2} height={220} borderRadius={RADIUS.md} />
            </View>
          </View>
        )}

        {/* Search Results Grid */}
        {hasSearched && !isSearching && results.length > 0 && (
          <View style={styles.resultsContainer}>
            <View style={styles.resultsHeader}>
              <Text style={styles.resultsCount}>
                Found <Text style={styles.countBold}>{results.length}</Text> authentic products
                for "{query}"
              </Text>
              <TouchableOpacity
                onPress={() =>
                  router.push({
                    pathname: '/plp',
                    params: { search: query },
                  })
                }
              >
                <Text style={styles.filterLink}>Filter & Sort</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.productGrid}>
              {results.map((prod) => (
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

        {/* Stitch Screen 14: Empty Search Results State */}
        {hasSearched && !isSearching && results.length === 0 && (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
              <SearchIcon size={44} color="#94A3B8" strokeWidth={1.8} />
            </View>
            <Text style={styles.emptyTitle}>No Products Found for "{query}"</Text>
            <Text style={styles.emptySubtitle}>
              We couldn't find any direct match in our single-store catalog. Try checking for typos or searching with broader keywords.
            </Text>

            <View style={styles.suggestedTagsBox}>
              <Text style={styles.suggestedHeading}>Try Searching Instead:</Text>
              <View style={styles.tagsWrap}>
                {TRENDING_TAGS.slice(0, 4).map((tag, idx) => (
                  <TouchableOpacity
                    key={idx}
                    style={styles.alternativeTag}
                    onPress={() => executeSearch(tag)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.alternativeTagText}>{tag}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <TouchableOpacity
              style={styles.clearSearchBtn}
              onPress={() => {
                setQuery('');
                setHasSearched(false);
              }}
              activeOpacity={0.8}
            >
              <Text style={styles.clearSearchBtnText}>Search Catalog Anew</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Stitch Screen 10: Default Discovery Mode (Recent + Trending) */}
        {!hasSearched && suggestions.length === 0 && (
          <View style={styles.discoverySection}>
            {/* Recent Searches */}
            {recentSearches.length > 0 && (
              <View style={styles.sectionBlock}>
                <View style={styles.sectionHeaderRow}>
                  <View style={styles.sectionTitleGroup}>
                    <Clock size={16} color="#4B5563" />
                    <Text style={styles.sectionTitle}>Recent Searches</Text>
                  </View>
                  <TouchableOpacity onPress={clearRecentSearches} hitSlop={8}>
                    <Text style={styles.clearAllText}>Clear All</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.recentTagsRow}>
                  {recentSearches.map((term, index) => (
                    <View key={index} style={styles.recentChip}>
                      <TouchableOpacity
                        onPress={() => executeSearch(term)}
                        activeOpacity={0.7}
                      >
                        <Text style={styles.recentChipText}>{term}</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => removeRecentSearch(term)}
                        hitSlop={8}
                        style={styles.removeTagBtn}
                      >
                        <X size={12} color="#6B7280" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Trending in Bharat */}
            <View style={styles.sectionBlock}>
              <View style={styles.sectionTitleGroup}>
                <TrendingUp size={16} color="#FD761A" />
                <Text style={styles.sectionTitle}>Trending in Bharat</Text>
              </View>

              <View style={styles.trendingList}>
                {TRENDING_TAGS.map((tag, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.trendingItem}
                    onPress={() => executeSearch(tag)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.trendingItemLeft}>
                      <Text style={styles.trendingRank}>0{index + 1}</Text>
                      <Text style={styles.trendingText}>{tag}</Text>
                    </View>
                    <ChevronRight size={14} color="#9CA3AF" />
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        )}
      </ScrollView>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchBarWrapper: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING['3xl'],
  },
  suggestionsContainer: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    marginBottom: SPACING.lg,
  },
  suggestionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    backgroundColor: '#FFFFFF',
  },
  suggestionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  suggestionText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 14,
    color: '#0F172A',
  },
  skeletonGrid: {
    gap: 12,
    marginTop: SPACING.sm,
  },
  resultsContainer: {
    gap: SPACING.md,
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  resultsCount: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 13,
    color: '#475569',
  },
  countBold: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: '#0F172A',
  },
  filterLink: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#1E40AF',
  },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  gridCardCol: {
    width: (width - SPACING.lg * 2 - SPACING.md) / 2,
  },
  discoverySection: {
    gap: SPACING.xl,
  },
  sectionBlock: {
    gap: SPACING.sm,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 14,
    color: '#0F172A',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  clearAllText: {
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    fontSize: 12,
    color: '#DC2626',
  },
  recentTagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  recentChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F1F5F9',
    paddingVertical: 6,
    paddingLeft: 12,
    paddingRight: 8,
    borderRadius: RADIUS.full,
  },
  recentChipText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 13,
    color: '#1E293B',
  },
  removeTagBtn: {
    padding: 2,
  },
  trendingList: {
    backgroundColor: '#F8FAFC',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  trendingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  trendingItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  trendingRank: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    color: '#FD761A',
  },
  trendingText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 13,
    color: '#0F172A',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
    paddingHorizontal: SPACING.md,
  },
  emptyIconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  emptyTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 18,
    color: '#0F172A',
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  emptySubtitle: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: SPACING.lg,
  },
  suggestedTagsBox: {
    width: '100%',
    backgroundColor: '#F8FAFC',
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.lg,
  },
  suggestedHeading: {
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    fontSize: 12,
    color: '#475569',
    marginBottom: SPACING.xs,
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  alternativeTag: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },
  alternativeTagText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 12,
    color: '#0F172A',
  },
  clearSearchBtn: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1.5,
    borderColor: '#1E40AF',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: RADIUS.md,
  },
  clearSearchBtnText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#1E40AF',
  },
});
