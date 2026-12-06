import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Search,
  ExternalLink,
  Smartphone,
  Layers,
  ShoppingBag,
  Package,
  User,
  Star,
  ShieldAlert,
  Palette,
  Truck,
} from 'lucide-react-native';
import { COLORS } from '../src/constants/colors';
import { TYPOGRAPHY } from '../src/constants/typography';
import { SPACING } from '../src/constants/spacing';
import { RADIUS } from '../src/constants/radius';
import { SHADOWS } from '../src/constants/shadows';
import { Badge } from '../src/components/Badge';
import { ScreenContainer } from '../src/components/ScreenContainer';

export default function ScreenIndex() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  if (typeof __DEV__ !== 'undefined' && !__DEV__) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: COLORS.surface }}>
        <Text style={{ fontSize: 18, fontWeight: '700', color: COLORS.onSurface }}>Developer Mode Required</Text>
        <Text style={{ fontSize: 14, color: COLORS.onSurfaceVariant, marginTop: 8, textAlign: 'center' }}>
          The Screen Index is only accessible in development builds.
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

  const screenGroups = [
    {
      category: '1. Onboarding & Authentication',
      icon: <Smartphone size={18} color={COLORS.primaryContainer} />,
      screens: [
        { name: 'Splash Screen', path: '/(auth)/splash', desc: 'Brand reveal & animation' },
        { name: 'Onboarding Carousel', path: '/(auth)/onboarding', desc: '3-slide intro with skip/get started' },
        { name: 'Mobile Login', path: '/(auth)/login', desc: '+91 phone number OTP authentication' },
        { name: 'OTP Verification', path: '/(auth)/otp', desc: '6-digit OTP entry with resend timer' },
        { name: 'Customer Registration', path: '/(auth)/register', desc: 'Full legal name, email & phone signup' },
        { name: 'Forgot Password / Reset', path: '/(auth)/forgot-password', desc: 'Credential recovery via OTP' },
      ],
    },
    {
      category: '2. Catalog & Discovery',
      icon: <ShoppingBag size={18} color={COLORS.primaryContainer} />,
      screens: [
        { name: 'Home / Bharat Storefront', path: '/(tabs)', desc: 'Hero banners, festival picks, deals' },
        { name: 'Explore / Categories', path: '/(tabs)/categories', desc: '2-tier hierarchy with subcategory grid' },
        { name: 'Search & Voice Assist', path: '/search', desc: 'Recent searches, trending terms, auto-complete' },
        { name: 'Product Listing (PLP)', path: '/plp?category=ethnic-wear', desc: 'Product grid with filters & sort' },
        { name: 'Product Details (PDP)', path: '/product-details?id=prod_banarasi_saree_01', desc: 'Image zoom, PIN code, specs, reviews' },
        { name: 'Wishlist & Saved Items', path: '/(tabs)/wishlist', desc: 'Hearted products with quick add-to-cart' },
      ],
    },
    {
      category: '3. Cart, Checkout & Payment',
      icon: <Layers size={18} color={COLORS.primaryContainer} />,
      screens: [
        { name: 'Shopping Bag / Cart', path: '/(tabs)/cart', desc: 'Price breakdown, coupon box, quantity steppers' },
        { name: 'Delivery Address Selection', path: '/checkout/shipping', desc: 'Address selector & new address sheet' },
        { name: 'Secure Payment Gateway', path: '/checkout/payment', desc: 'UPI, RuPay cards, NetBanking, COD' },
        { name: 'Order Confirmation', path: '/checkout/success?orderId=BHR-9981-ORD', desc: 'Instant confirmation & dispatch ETA' },
      ],
    },
    {
      category: '4. Orders & Post-Purchase Fulfillment',
      icon: <Package size={18} color={COLORS.primaryContainer} />,
      screens: [
        { name: 'Orders History', path: '/orders', desc: 'Filter by Delivered, In-Transit, Cancelled' },
        { name: 'Order Tracking Detail', path: '/orders/BHR-8821-ORD', desc: 'Delivery OTP, assigned partner, live timeline' },
        { name: 'Return & Exchange Request', path: '/orders/return?orderId=BHR-8821-ORD', desc: 'Doorstep pickup SLA & reason questionnaire' },
        { name: 'Refund Status Timeline', path: '/orders/refund-status?orderId=BHR-7712-ORD', desc: 'IMPS UTR reference & bank settlement tracking' },
        { name: 'Tax Invoice (GST-Compliant)', path: '/orders/invoice?id=BHR-8821-ORD', desc: 'Commercial invoice with HSN, 5% IGST, print mock' },
      ],
    },
    {
      category: '5. Reviews & Ratings',
      icon: <Star size={18} color={COLORS.primaryContainer} />,
      screens: [
        { name: 'Verified Patron Reviews', path: '/reviews?productId=prod_banarasi_saree_01', desc: '5-star breakdown, attribute tags, helpful voting' },
        { name: 'Write a Review & Upload', path: '/reviews/write?productId=prod_banarasi_saree_01', desc: 'Star rating, attribute chips, photo tray' },
      ],
    },
    {
      category: '6. Account, Support & Policies',
      icon: <User size={18} color={COLORS.primaryContainer} />,
      screens: [
        { name: 'Account Dashboard', path: '/(tabs)/account', desc: 'Profile summary, orders, menu links' },
        { name: 'Edit Profile & Photo', path: '/account/edit-profile', desc: 'Legal name, verified phone/email, gender' },
        { name: 'Saved Addresses', path: '/account/addresses', desc: 'Default badge, address cards, add modal' },
        { name: 'Notifications Center', path: '/account/notifications', desc: 'All / Orders / Offers filter tabs' },
        { name: 'Settings & Security', path: '/account/settings', desc: 'Biometric lock, cache clear, language picker' },
        { name: 'Support Tickets Hub', path: '/account/tickets', desc: 'Ticket thread, create ticket modal, customer chat' },
        { name: '24x7 Customer Care', path: '/account/support', desc: 'Support phone, email, direct grievance desk' },
        { name: 'Legal Policies & Grievance', path: '/account/policies', desc: 'Terms, DPDP Privacy, Returns, Grievance Officer' },
      ],
    },
    {
      category: '7. Delivery Partner Fleet App (Phase 05)',
      icon: <Truck size={18} color={COLORS.primaryContainer} />,
      screens: [
        { name: 'Partner Duty Login', path: '/(delivery-auth)/login', desc: 'Stitch 1: OTP authorization' },
        { name: 'Partner Duty Dashboard', path: '/(delivery)', desc: 'Stitch 2: Duty toggle, stat metrics, urgent task card' },
        { name: 'Assigned Orders Manifest', path: '/(delivery)/orders', desc: 'Stitch 3: Assigned, in-transit & delivered lists with reject modal' },
        { name: 'Dispatch Order Details', path: '/(delivery)/orders/BLX-ORD-982410', desc: 'Stitch 4: Hub pickup & dropoff coordinates, items list' },
        { name: 'Turn-by-Turn Navigation', path: '/(delivery)/navigation?orderId=BLX-ORD-982410', desc: 'Stitch 5: Live route simulation, external maps, customer call' },
        { name: 'Delivery Status Milestones', path: '/(delivery)/status-update?orderId=BLX-ORD-982410', desc: 'Stitch 6: 4-stage delivery timeline progression' },
        { name: 'Doorstep OTP Handover & COD', path: '/(delivery)/otp-handover?orderId=BLX-ORD-982410', desc: 'Stitch 7: 4-digit code verification, cash receipt checkbox, digital signature' },
        { name: 'Report Undelivered / Issue', path: '/(delivery)/failed-delivery?orderId=BLX-ORD-982410', desc: 'Stitch 8: Failure reasons radio, remarks, reschedule chips' },
        { name: 'Deliveries History & COD', path: '/(delivery)/history', desc: 'Stitch 9: Completed deliveries ledger & counter cash reconciliation' },
        { name: 'Partner Earnings & Payouts', path: '/(delivery)/earnings', desc: 'Stitch 10: Weekly earnings hero, base pay, distance bonus, UTR ledger' },
        { name: 'Fleet Profile & Vehicle', path: '/(delivery)/profile', desc: 'Stitch 11: Driver identity card, vehicle details, KYC documents status, sign out' },
      ],
    },
    {
      category: '8. Developer & Design System',
      icon: <Palette size={18} color={COLORS.primaryContainer} />,
      screens: [
        { name: 'Design System Gallery', path: '/design-system', desc: 'Visual catalog of all 20 theme components' },
      ],
    },
  ];

  const filteredGroups = screenGroups
    .map((grp) => ({
      ...grp,
      screens: grp.screens.filter(
        (s) =>
          s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.path.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    }))
    .filter((grp) => grp.screens.length > 0);

  return (
    <ScreenContainer backgroundColor="#FFFFFF" statusBarStyle="dark" edges={['top', 'bottom']}>
      <View style={styles.container}>
        {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <ArrowLeft size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerTitleCol}>
          <Text style={styles.headerTitle}>Customer Screen Index</Text>
          <Text style={styles.headerSubtitle}>
            Developer Directory • 42 Stitch Screens Mapped
          </Text>
        </View>
        <Badge label="Expo SDK 58" variant="success" size="sm" />
      </View>

      {/* Search Input */}
      <View style={styles.searchBox}>
        <Search size={18} color="#64748B" />
        <TextInput
          style={styles.searchInput}
          placeholder="Filter screens by title, path or feature..."
          placeholderTextColor="#94A3B8"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Screen List */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {filteredGroups.map((grp, gIdx) => (
          <View key={gIdx} style={styles.groupCard}>
            <View style={styles.groupHeader}>
              <View style={styles.groupIconCircle}>{grp.icon}</View>
              <Text style={styles.groupTitle}>{grp.category}</Text>
            </View>

            <View style={styles.screensList}>
              {grp.screens.map((item, sIdx) => (
                <TouchableOpacity
                  key={sIdx}
                  style={[
                    styles.screenRow,
                    sIdx !== grp.screens.length - 1 && styles.screenRowBorder,
                  ]}
                  onPress={() => router.push(item.path)}
                  activeOpacity={0.7}
                >
                  <View style={styles.screenTextCol}>
                    <Text style={styles.screenName}>{item.name}</Text>
                    <Text style={styles.screenDesc}>{item.desc}</Text>
                    <Text style={styles.screenPath}>{item.path}</Text>
                  </View>
                  <ExternalLink size={16} color={COLORS.primaryContainer} />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    gap: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.full,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitleCol: {
    flex: 1,
  },
  headerTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 18,
    color: '#0F172A',
  },
  headerSubtitle: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: SPACING.md,
    marginTop: SPACING.md,
    marginBottom: SPACING.xs,
    paddingHorizontal: SPACING.md,
    height: 44,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 14,
    color: '#0F172A',
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: 40,
    gap: SPACING.md,
  },
  groupCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    ...SHADOWS.level1,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    gap: 10,
  },
  groupIconCircle: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.sm,
    backgroundColor: '#EEF2FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  groupTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 14,
    color: '#1E293B',
  },
  screensList: {
    paddingHorizontal: SPACING.md,
  },
  screenRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    gap: 12,
  },
  screenRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  screenTextCol: {
    flex: 1,
  },
  screenName: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 14,
    color: '#0F172A',
  },
  screenDesc: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  screenPath: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 11,
    color: '#00288E',
    marginTop: 4,
  },
});
