import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Heart,
  ShoppingBag,
  Trash2,
  Sparkles,
  ArrowRight,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { SHADOWS } from '../../src/constants/shadows';
import { Header } from '../../src/components/Header';
import { PriceText } from '../../src/components/PriceText';
import { Button } from '../../src/components/Button';
import { EmptyState } from '../../src/components/EmptyState';
import { Badge } from '../../src/components/Badge';
import { useWishlistStore } from '../../src/store/wishlistStore';
import { useCartStore } from '../../src/store/cartStore';

export default function WishlistScreen() {
  const router = useRouter();
  const { items, removeFromWishlist } = useWishlistStore();
  const addToCart = useCartStore((state) => state.addToCart);

  const handleMoveToCart = (product) => {
    addToCart(product, product.variants?.[0], 1);
    removeFromWishlist(product.id);
  };

  return (
    <View style={styles.screen}>
      <Header
        title="My Wishlist"
        subtitle={`${items.length} Saved ${items.length === 1 ? 'Item' : 'Items'}`}
      />

      {items.length === 0 ? (
        <EmptyState
          icon={<Heart size={44} color={COLORS.primaryContainer} />}
          title="Your Wishlist is Empty"
          description="Explore our authentic Indian retail collections and save your favorite handloom and lifestyle products."
          actionTitle="Explore Catalog"
          onActionPress={() => router.push('/(tabs)')}
        />
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.grid}>
            {items.map((prod) => {
              const imageUri = prod.images?.[0] || 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500&q=80';
              return (
                <View key={prod.id} style={styles.gridItem}>
                  <View style={styles.card}>
                    {/* Image Container */}
                    <TouchableOpacity
                      activeOpacity={0.9}
                      onPress={() =>
                        router.push({
                          pathname: '/product-details',
                          params: { id: prod.id },
                        })
                      }
                      style={styles.imageContainer}
                    >
                      <Image source={{ uri: imageUri }} style={styles.image} />

                      {/* Remove Button */}
                      <TouchableOpacity
                        style={styles.removeBtn}
                        onPress={() => removeFromWishlist(prod.id)}
                        accessibilityLabel="Remove from Wishlist"
                      >
                        <Heart size={16} color={COLORS.error} fill={COLORS.error} />
                      </TouchableOpacity>
                    </TouchableOpacity>

                    {/* Content */}
                    <View style={styles.content}>
                      <Text style={styles.brand} numberOfLines={1}>
                        {prod.brand || 'Bharat Retail'}
                      </Text>

                      <TouchableOpacity
                        onPress={() =>
                          router.push({
                            pathname: '/product-details',
                            params: { id: prod.id },
                          })
                        }
                      >
                        <Text style={styles.title} numberOfLines={2}>
                          {prod.title}
                        </Text>
                      </TouchableOpacity>

                      <View style={styles.priceRow}>
                        <PriceText price={prod.price} mrp={prod.mrp} size="card" />
                      </View>

                      <View style={styles.btnWrap}>
                        <Button
                          title="Move to Cart"
                          variant="secondary"
                          size="sm"
                          onPress={() => handleMoveToCart(prod)}
                          leftIcon={<ShoppingBag size={14} color={COLORS.onSecondary} />}
                        />
                      </View>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: SPACING.screenPadding,
    paddingBottom: SPACING.xl * 2,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridItem: {
    width: '48.5%',
    marginBottom: SPACING.md,
  },
  card: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.level1,
  },
  imageContainer: {
    width: '100%',
    height: 170,
    backgroundColor: COLORS.surfaceContainerLow,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  removeBtn: {
    position: 'absolute',
    top: SPACING.xs,
    right: SPACING.xs,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.level1,
  },
  content: {
    padding: SPACING.sm,
  },
  brand: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.secondary,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  title: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    minHeight: 34,
    marginTop: 2,
    marginBottom: 4,
  },
  priceRow: {
    marginBottom: SPACING.xs + 2,
  },
  btnWrap: {
    marginTop: 2,
  },
});
