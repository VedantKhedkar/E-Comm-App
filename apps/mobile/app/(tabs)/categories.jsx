import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronRight, ArrowRight, Sparkles, Smartphone, Home as HomeIcon, Heart } from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { Header } from '../../src/components/Header';
import { Skeleton } from '../../src/components/Skeleton';
import { categoryService } from '../../src/services/categoryService';

export default function CategoriesScreen() {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchCats() {
      try {
        const data = await categoryService.getCategories();
        setCategories(data);
        if (data.length > 0) {
          setSelectedCategory(data[0]);
        }
      } catch (err) {
        // Fallback
      } finally {
        setIsLoading(false);
      }
    }
    fetchCats();
  }, []);

  const handleSubcategoryPress = (sub) => {
    const subName = typeof sub === 'string' ? sub : sub?.name || '';
    const subSlug = typeof sub === 'string'
      ? sub.toLowerCase().replace(/[^a-z0-9]+/g, '-')
      : (sub?.slug || subName);

    router.push({
      pathname: '/plp',
      params: {
        categorySlug: selectedCategory.slug,
        categoryName: selectedCategory.name,
        subCategorySlug: subSlug,
        subCategoryName: subName,
      },
    });
  };

  const handleViewAllCategory = () => {
    if (!selectedCategory) return;
    router.push({
      pathname: '/plp',
      params: {
        categorySlug: selectedCategory.slug,
        categoryName: selectedCategory.name,
      },
    });
  };

  if (isLoading) {
    return (
      <View style={styles.screen}>
        <Header title="All Categories" subtitle="Browse curated departments" />
        <View style={styles.bodyContainer}>
          <View style={styles.sidebar}>
            {[1, 2, 3, 4, 5].map((i) => (
              <View key={`skel-cat-sidebar-${i}`} style={{ padding: 12, alignItems: 'center', gap: 6 }}>
                <Skeleton width={44} height={44} circle />
                <Skeleton width={50} height={10} />
              </View>
            ))}
          </View>
          <View style={styles.subContent}>
            <Skeleton width="100%" height={120} borderRadius={RADIUS.lg} />
            <View style={{ marginTop: 16, gap: 10 }}>
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={`skel-cat-sub-${i}`} width="100%" height={48} borderRadius={RADIUS.md} />
              ))}
            </View>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Header title="All Categories" subtitle="Curated departments & master crafts" />

      <View style={styles.bodyContainer}>
        {/* Left Category Rail */}
        <ScrollView
          style={styles.sidebar}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.sidebarContent}
        >
          {categories.map((cat, idx) => {
            const isSelected = selectedCategory?.id === cat.id;
            const catKey = cat?.id ? `cat-id-${cat.id}` : (cat?.slug ? `cat-slug-${cat.slug}` : `cat-idx-${idx}`);
            return (
              <TouchableOpacity
                key={catKey}
                onPress={() => setSelectedCategory(cat)}
                style={[
                  styles.sidebarItem,
                  isSelected && styles.sidebarItemSelected,
                ]}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.sidebarThumbWrapper,
                    isSelected && styles.sidebarThumbWrapperSelected,
                  ]}
                >
                  <Image source={{ uri: cat.imageUrl || cat.image }} style={styles.sidebarThumb} />
                </View>
                <Text
                  style={[
                    styles.sidebarItemText,
                    isSelected && styles.sidebarItemTextSelected,
                  ]}
                  numberOfLines={2}
                >
                  {cat.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Right Subcategory Canvas */}
        {selectedCategory && (
          <ScrollView
            style={styles.subContent}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.subScrollContent}
          >
            {/* Active Category Hero Card */}
            <TouchableOpacity
              style={styles.activeCategoryHero}
              onPress={handleViewAllCategory}
              activeOpacity={0.9}
            >
              <Image
                source={{ uri: selectedCategory.imageUrl || selectedCategory.image }}
                style={styles.activeCatImage}
                resizeMode="cover"
              />
              <View style={styles.activeCatOverlay}>
                <Text style={styles.activeCatTitle}>{selectedCategory.name}</Text>
                <Text style={styles.activeCatCount}>
                  {selectedCategory.itemCount || 0} Authentic Items • Tap to View All
                </Text>
              </View>
            </TouchableOpacity>

            {/* Quick Explore All Button */}
            <TouchableOpacity
              style={styles.viewAllPill}
              onPress={handleViewAllCategory}
              activeOpacity={0.8}
            >
              <Text style={styles.viewAllPillText}>Explore All in {selectedCategory.name}</Text>
              <ArrowRight size={14} color="#1E40AF" />
            </TouchableOpacity>

            {/* Subcategories List */}
            <Text style={styles.subheading}>Subcategories</Text>
            <View style={styles.subcategoryList}>
              {(selectedCategory.subcategories || []).map((sub, sIdx) => {
                const subName = typeof sub === 'string' ? sub : sub?.name || '';
                const subKey = typeof sub === 'string'
                  ? `sub-str-${selectedCategory.id || selectedCategory.slug}-${sub}-${sIdx}`
                  : `sub-obj-${sub?.id || sub?.slug || sIdx}`;
                return (
                  <TouchableOpacity
                    key={subKey}
                    style={styles.subItem}
                    onPress={() => handleSubcategoryPress(sub)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.subItemLeft}>
                      <View style={styles.subDot} />
                      <Text style={styles.subName}>{subName}</Text>
                    </View>
                    <ChevronRight size={16} color="#94A3B8" />
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  bodyContainer: {
    flex: 1,
    flexDirection: 'row',
  },
  sidebar: {
    width: 96,
    backgroundColor: '#F8FAFC',
    borderRightWidth: 1,
    borderRightColor: '#E2E8F0',
  },
  sidebarContent: {
    paddingVertical: SPACING.xs,
  },
  sidebarItem: {
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: 4,
    borderLeftWidth: 3,
    borderLeftColor: 'transparent',
  },
  sidebarItemSelected: {
    backgroundColor: '#FFFFFF',
    borderLeftColor: '#1E40AF',
  },
  sidebarThumbWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#E2E8F0',
    marginBottom: 4,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  sidebarThumbWrapperSelected: {
    borderColor: '#1E40AF',
  },
  sidebarThumb: {
    width: '100%',
    height: '100%',
  },
  sidebarItemText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 11,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 14,
  },
  sidebarItemTextSelected: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: '#0B1C30',
  },
  subContent: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  subScrollContent: {
    padding: SPACING.md,
    paddingBottom: SPACING['3xl'],
  },
  activeCategoryHero: {
    height: 116,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    marginBottom: SPACING.sm,
  },
  activeCatImage: {
    width: '100%',
    height: '100%',
  },
  activeCatOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 40, 142, 0.7)',
    justifyContent: 'flex-end',
    padding: SPACING.md,
  },
  activeCatTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 16,
    color: '#FFFFFF',
  },
  activeCatCount: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: '#E0E7FF',
    marginTop: 2,
  },
  viewAllPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    marginBottom: SPACING.md,
  },
  viewAllPillText: {
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    fontSize: 12,
    color: '#1E40AF',
  },
  subheading: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#0F172A',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: SPACING.xs,
  },
  subcategoryList: {
    gap: SPACING.xs,
  },
  subItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.sm,
    backgroundColor: '#F8FAFC',
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  subItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  subDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#1E40AF',
  },
  subName: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 13,
    color: '#1E293B',
    flex: 1,
  },
});
