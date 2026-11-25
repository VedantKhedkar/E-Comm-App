import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import {
  Sparkles,
  ShoppingBag,
  Heart,
  Search,
  CheckCircle2,
  AlertTriangle,
  Info,
  Shield,
  Layers,
} from 'lucide-react-native';
import { COLORS } from '../src/constants/colors';
import { TYPOGRAPHY } from '../src/constants/typography';
import { SPACING } from '../src/constants/spacing';
import { RADIUS } from '../src/constants/radius';
import { APP_CONFIG } from '../src/constants/config';
import {
  Button,
  Input,
  SearchBar,
  Card,
  Badge,
  Chip,
  Header,
  Divider,
  Avatar,
  RatingStars,
  PriceText,
  QuantityStepper,
  SectionHeader,
  BottomSheet,
  ConfirmDialog,
  Toast,
  Skeleton,
  EmptyState,
  ErrorState,
  ProductCard,
} from '../src/components';
import { MOCK_PRODUCTS } from '../src/data/products';

export default function DesignSystemScreen() {
  const router = useRouter();

  if (typeof __DEV__ !== 'undefined' && !__DEV__) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: COLORS.surface }}>
        <Text style={{ fontSize: 18, fontWeight: '700', color: COLORS.onSurface }}>Developer Mode Required</Text>
        <Text style={{ fontSize: 14, color: COLORS.onSurfaceVariant, marginTop: 8, textAlign: 'center' }}>
          The Design System gallery is only accessible in development builds.
        </Text>
        <TouchableOpacity
          onPress={() => router.replace('/(tabs)')}
          style={{ marginTop: 20, paddingHorizontal: 20, paddingVertical: 10, backgroundColor: COLORS.primaryContainer, borderRadius: 8 }}
        >
          <Text style={{ color: '#FFFFFF', fontWeight: '600' }}>Return to Storefront</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Interactive test states for controls
  const [inputText, setInputText] = useState('400050');
  const [searchQuery, setSearchQuery] = useState('Titan Watch');
  const [selectedChip, setSelectedChip] = useState('Electronics');
  const [stepperVal, setStepperVal] = useState(2);
  const [isBottomSheetOpen, setIsBottomSheetOpen] = useState(false);
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(true);
  const [toastVariant, setToastVariant] = useState('success');

  const demoProduct = MOCK_PRODUCTS[0];

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Intro Header */}
      <View style={styles.introBlock}>
        <View style={styles.introBadgeRow}>
          <Badge label="Phase 01 Verification" variant="primary" size="md" />
          <Badge label="Inter / 16px Mobile Floor" variant="neutral" size="md" />
        </View>
        <Text style={styles.introTitle}>Stitch UI Design System</Text>
        <Text style={styles.introSub}>
          Single-Store Indian E-Commerce visual language. All 20 reusable UI components rendered below across all defined states.
        </Text>
      </View>

      {/* 1. BUTTONS */}
      <View style={styles.section}>
        <SectionHeader title="1. Button Variants & States" subtitle="Primary (Trust Indigo), Secondary (Buy Now Amber), Outline, Text" />
        
        <View style={styles.componentBox}>
          <Text style={styles.componentLabel}>Primary Action (Trust Indigo `#00288E` / `#1E40AF`)</Text>
          <Button
            title="Add to Cart"
            variant="primary"
            leftIcon={<ShoppingBag size={18} color={COLORS.onPrimary} />}
            onPress={() => {}}
            style={styles.gapBottom}
          />

          <Text style={styles.componentLabel}>Secondary Urgency (Buy Now Amber `#FD761A` / `#F97316`)</Text>
          <Button
            title="Buy Now (Instant Checkout)"
            variant="secondary"
            leftIcon={<Sparkles size={18} color={COLORS.onSecondary} />}
            onPress={() => {}}
            style={styles.gapBottom}
          />

          <Text style={styles.componentLabel}>Outline & Ghost Text</Text>
          <View style={styles.buttonRow}>
            <View style={styles.btnHalf}>
              <Button title="Save for Later" variant="outline" onPress={() => {}} />
            </View>
            <View style={styles.btnHalf}>
              <Button title="Learn More" variant="text" onPress={() => {}} />
            </View>
          </View>

          <Text style={styles.componentLabel}>Loading & Disabled States</Text>
          <View style={styles.buttonRow}>
            <View style={styles.btnHalf}>
              <Button title="Processing" variant="primary" loading onPress={() => {}} />
            </View>
            <View style={styles.btnHalf}>
              <Button title="Out of Stock" variant="primary" disabled onPress={() => {}} />
            </View>
          </View>
        </View>
      </View>

      {/* 2. FORM INPUTS */}
      <View style={styles.section}>
        <SectionHeader title="2. Input Fields" subtitle="Standard, Prefix (+91), Focus ring & Validation Error" />
        <View style={styles.componentBox}>
          <Input
            label="Delivery PIN Code (Auto-Lookup)"
            value={inputText}
            onChangeText={setInputText}
            placeholder="Enter 6-digit PIN"
            maxLength={6}
            keyboardType="number-pad"
            helperText="Deliverable to Mumbai (Bandra West), Maharashtra"
          />

          <Input
            label="Mobile Number (+91 Prefix)"
            placeholder="98201 23456"
            prefix="+91"
            keyboardType="phone-pad"
            maxLength={10}
          />

          <Input
            label="Validation Error State"
            value="invalid-email"
            error="Please enter a valid email address ending in .in or .com"
          />
        </View>
      </View>

      {/* 3. SEARCH BAR */}
      <View style={styles.section}>
        <SectionHeader title="3. SearchBar" subtitle="With quick clear, voice mic, and visual lens triggers" />
        <View style={styles.componentBox}>
          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            onClear={() => setSearchQuery('')}
            onMicPress={() => {}}
            onCameraPress={() => {}}
          />
        </View>
      </View>

      {/* 4. CARDS */}
      <View style={styles.section}>
        <SectionHeader title="4. Card Containers" subtitle="Level 1 Ambient Elevation, Flat, and Outlined" />
        <View style={styles.componentBox}>
          <Card variant="elevated" style={styles.gapBottom}>
            <Text style={styles.cardHeader}>Elevated Card (Level 1 Ambient Shadow)</Text>
            <Text style={styles.cardBody}>
              Pure white `#FFFFFF` surface container with 1px border `#E2E8F0` and subtle daylight diffusion.
            </Text>
          </Card>

          <Card variant="flat" style={styles.gapBottom}>
            <Text style={styles.cardHeader}>Flat Container (`surface-container-low`)</Text>
            <Text style={styles.cardBody}>Light `#EFF4FF` background for contrast trays and data widgets.</Text>
          </Card>

          <Card variant="outlined">
            <Text style={styles.cardHeader}>Outlined Card</Text>
            <Text style={styles.cardBody}>1px border `#CBD5E1` without drop shadow for secondary info.</Text>
          </Card>
        </View>
      </View>

      {/* 5. BADGES & STATUS PILLS */}
      <View style={styles.section}>
        <SectionHeader title="5. Badges & Status Pills" subtitle="Pill badges for discounts, stock, and delivery statuses" />
        <View style={styles.componentBox}>
          <View style={styles.badgeRow}>
            <Badge label="54% OFF" variant="success" size="md" />
            <Badge label="Only 2 Left" variant="warning" size="md" />
            <Badge label="Out of Stock" variant="error" size="md" />
            <Badge label="Bharat Assured" variant="primary" size="md" />
            <Badge label="Flash Deal" variant="secondary" size="md" />
          </View>
        </View>
      </View>

      {/* 6. CHIPS */}
      <View style={styles.section}>
        <SectionHeader title="6. Filter & Category Chips" subtitle="Interactive multi-select & removable filter chips" />
        <View style={styles.componentBox}>
          <View style={styles.chipRow}>
            {['Electronics', 'Ethnic Wear', 'Cookware', 'Ayurveda'].map((chip) => (
              <Chip
                key={chip}
                label={chip}
                selected={selectedChip === chip}
                onPress={() => setSelectedChip(chip)}
              />
            ))}
          </View>
        </View>
      </View>

      {/* 7. HEADER */}
      <View style={styles.section}>
        <SectionHeader title="7. App Bar Header" subtitle="Standard top navigation bar with back and cart badge" />
        <View style={styles.componentBox}>
          <Header
            title="Handloom Collection"
            subtitle="142 Authentic Sarees"
            showBack={true}
            onBack={() => {}}
            onSearchPress={() => {}}
            onWishlistPress={() => {}}
            onCartPress={() => {}}
            cartCount={2}
          />
        </View>
      </View>

      {/* 8. DIVIDER */}
      <View style={styles.section}>
        <SectionHeader title="8. Divider" subtitle="1px Slate 200 dividing rule" />
        <View style={styles.componentBox}>
          <Text style={styles.demoText}>Content Above Divider</Text>
          <Divider marginVertical={SPACING.sm} />
          <Text style={styles.demoText}>Content Below Divider</Text>
        </View>
      </View>

      {/* 9. AVATAR */}
      <View style={styles.section}>
        <SectionHeader title="9. Avatar" subtitle="Image avatars, fallback initials, and role sizes (sm, md, lg, xl)" />
        <View style={styles.componentBox}>
          <View style={styles.avatarRow}>
            <View style={styles.avatarItem}>
              <Avatar uri={APP_CONFIG.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80'} size="xl" />
              <Text style={styles.avatarLabel}>XL (72px)</Text>
            </View>
            <View style={styles.avatarItem}>
              <Avatar name="Aditya Sharma" size="lg" />
              <Text style={styles.avatarLabel}>LG (Initials)</Text>
            </View>
            <View style={styles.avatarItem}>
              <Avatar name="Priya Patel" size="md" />
              <Text style={styles.avatarLabel}>MD (40px)</Text>
            </View>
            <View style={styles.avatarItem}>
              <Avatar size="sm" />
              <Text style={styles.avatarLabel}>SM (Icon)</Text>
            </View>
          </View>
        </View>
      </View>

      {/* 10. RATING STARS */}
      <View style={styles.section}>
        <SectionHeader title="10. Rating Stars" subtitle="Flipkart-style pill badge and full 5-star rating displays" />
        <View style={styles.componentBox}>
          <View style={styles.ratingDemoRow}>
            <View>
              <Text style={styles.demoLabel}>Pill Badge (`4.8 ★`)</Text>
              <RatingStars rating={4.8} count={1420} variant="badge" />
            </View>
            <View>
              <Text style={styles.demoLabel}>Expanded 5-Star Row</Text>
              <RatingStars rating={4.5} count={2850} variant="stars" />
            </View>
          </View>
        </View>
      </View>

      {/* 11. PRICE TEXT */}
      <View style={styles.section}>
        <SectionHeader title="11. Indian Price Hierarchy" subtitle="Standard en-IN numbering grouping (₹1,29,999) with MRP strike & savings" />
        <View style={styles.componentBox}>
          <Text style={styles.demoLabel}>Hero Size (PDP Price Block)</Text>
          <PriceText price={11499} mrp={24999} size="hero" showSavings={true} style={styles.gapBottom} />

          <Text style={styles.demoLabel}>Card Size (Product Listing Tile)</Text>
          <PriceText price={8999} mrp={18500} size="card" style={styles.gapBottom} />

          <Text style={styles.demoLabel}>Compact Size (Cart / Invoice)</Text>
          <PriceText price={1250} mrp={1800} size="sm" />
        </View>
      </View>

      {/* 12. QUANTITY STEPPER */}
      <View style={styles.section}>
        <SectionHeader title="12. Quantity Stepper" subtitle="Cart counter with minus, trash threshold, and plus controls" />
        <View style={styles.componentBox}>
          <View style={styles.stepperDemoRow}>
            <QuantityStepper
              value={stepperVal}
              min={1}
              max={8}
              onChange={setStepperVal}
              onDelete={() => setStepperVal(1)}
              size="md"
            />
            <Text style={styles.stepperResult}>Selected: {stepperVal} units</Text>
          </View>
        </View>
      </View>

      {/* 13. SECTION HEADER */}
      <View style={styles.section}>
        <SectionHeader title="13. Section Header" subtitle="Standard catalog content title with View All action" />
        <View style={styles.componentBox}>
          <SectionHeader
            title="Festive Mega Deals"
            subtitle="Verified single-store discounts"
            actionText="Explore 42 Items"
            onActionPress={() => {}}
          />
        </View>
      </View>

      {/* 14. BOTTOM SHEET & 15. CONFIRM DIALOG */}
      <View style={styles.section}>
        <SectionHeader title="14 & 15. Overlays (Bottom Sheet & Dialog)" subtitle="Level 3 Elevation drawers & confirmation modals" />
        <View style={styles.componentBox}>
          <View style={styles.buttonRow}>
            <View style={styles.btnHalf}>
              <Button
                title="Open Bottom Sheet"
                variant="outline"
                onPress={() => setIsBottomSheetOpen(true)}
              />
            </View>
            <View style={styles.btnHalf}>
              <Button
                title="Open Confirm Dialog"
                variant="outline"
                onPress={() => setIsConfirmDialogOpen(true)}
              />
            </View>
          </View>
        </View>
      </View>

      {/* 16. TOAST NOTIFICATIONS */}
      <View style={styles.section}>
        <SectionHeader title="16. Toast Notifications" subtitle="Floating status notices for cart additions, errors, and offers" />
        <View style={styles.componentBox}>
          <Toast
            visible={true}
            variant="success"
            message="Item added to cart! Proceed to checkout for free delivery."
          />
          <Toast
            visible={true}
            variant="warning"
            message="Only 2 items left in stock for this color variant."
          />
          <Toast
            visible={true}
            variant="error"
            message="Pincode 999999 is outside our express service radius."
          />
        </View>
      </View>

      {/* 17. SKELETON LOADERS */}
      <View style={styles.section}>
        <SectionHeader title="17. Loading Skeletons" subtitle="Pulsing shimmer placeholders for cards, text lines, and avatars" />
        <View style={styles.componentBox}>
          <View style={styles.skeletonCardDemo}>
            <Skeleton width="100%" height={140} borderRadius={RADIUS.md} style={styles.gapBottom} />
            <Skeleton width="80%" height={18} borderRadius={RADIUS.xs} style={styles.gapBottom} />
            <Skeleton width="50%" height={14} borderRadius={RADIUS.xs} style={styles.gapBottom} />
            <View style={styles.skeletonRow}>
              <Skeleton circle width={36} height={36} />
              <Skeleton width="60%" height={14} borderRadius={RADIUS.xs} style={{ marginLeft: 12 }} />
            </View>
          </View>
        </View>
      </View>

      {/* 18. EMPTY STATE */}
      <View style={styles.section}>
        <SectionHeader title="18. Empty State" subtitle="Illustrated empty cart / search results state" />
        <View style={styles.componentBox}>
          <EmptyState
            title="No Orders Placed Yet"
            description="Your order history will appear here once you complete a purchase."
            actionTitle="Browse Catalog"
            onActionPress={() => {}}
          />
        </View>
      </View>

      {/* 19. ERROR STATE */}
      <View style={styles.section}>
        <SectionHeader title="19. Error State" subtitle="Service failure banner with retry action" />
        <View style={styles.componentBox}>
          <ErrorState
            title="Unable to Load Products"
            message="Please verify your internet connection and tap retry."
            onRetry={() => {}}
          />
        </View>
      </View>

      {/* 20. PRODUCT CARD */}
      <View style={styles.section}>
        <SectionHeader title="20. Flagship ProductCard" subtitle="Interactive Indian eCommerce tile with mock product data" />
        <View style={styles.productCardDemoWrapper}>
          <ProductCard
            product={demoProduct}
            isWishlisted={isWishlisted}
            onWishlistToggle={() => setIsWishlisted(!isWishlisted)}
            onAddToCart={() => {}}
          />
        </View>
      </View>

      {/* Bottom Sheet Component Mount */}
      <BottomSheet
        visible={isBottomSheetOpen}
        onClose={() => setIsBottomSheetOpen(false)}
        title="Pincode Delivery Check"
        subtitle="Verify express delivery SLA for your location"
      >
        <Input
          label="Enter 6-digit Pincode"
          value={inputText}
          onChangeText={setInputText}
          placeholder="e.g. 400050"
          maxLength={6}
          keyboardType="number-pad"
        />
        <Button
          title="Verify Delivery Service"
          variant="primary"
          onPress={() => setIsBottomSheetOpen(false)}
        />
      </BottomSheet>

      {/* Confirmation Dialog Mount */}
      <ConfirmDialog
        visible={isConfirmDialogOpen}
        onClose={() => setIsConfirmDialogOpen(false)}
        onConfirm={() => setIsConfirmDialogOpen(false)}
        title="Remove Item from Cart?"
        message="Are you sure you want to remove Heritage Chronograph Automatic Watch from your shopping bag?"
        confirmText="Remove"
        cancelText="Keep in Cart"
        isDestructive={true}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    padding: SPACING.screenPadding,
    paddingBottom: SPACING.xxl,
  },
  introBlock: {
    backgroundColor: COLORS.surfaceCard,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.lg,
  },
  introBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  introTitle: {
    ...TYPOGRAPHY.headlineMd,
    color: COLORS.primary,
    fontWeight: '800',
  },
  introSub: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  section: {
    marginBottom: SPACING.lg,
  },
  componentBox: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  componentLabel: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
    marginTop: 4,
  },
  gapBottom: {
    marginBottom: SPACING.sm + 4,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  btnHalf: {
    flex: 1,
  },
  cardHeader: {
    ...TYPOGRAPHY.headlineSm,
    fontSize: 16,
    color: COLORS.textPrimary,
    fontWeight: '700',
    marginBottom: 4,
  },
  cardBody: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textSecondary,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs + 2,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  demoText: {
    ...TYPOGRAPHY.bodyMd,
    color: COLORS.textPrimary,
  },
  demoLabel: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  avatarItem: {
    alignItems: 'center',
  },
  avatarLabel: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  ratingDemoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stepperDemoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepperResult: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textSecondary,
  },
  skeletonCardDemo: {
    padding: SPACING.xs,
  },
  skeletonRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  productCardDemoWrapper: {
    maxWidth: 240,
    alignSelf: 'center',
  },
});
