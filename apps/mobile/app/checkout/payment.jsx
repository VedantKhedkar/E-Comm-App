import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  ShieldCheck,
  CreditCard,
  Banknote,
  Smartphone,
  Building2,
  CheckCircle2,
  Lock,
  Truck,
  Sparkles,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { SHADOWS } from '../../src/constants/shadows';
import { Button } from '../../src/components/Button';
import { Badge } from '../../src/components/Badge';
import { ScreenContainer } from '../../src/components/ScreenContainer';
import { formatINR } from '../../src/utils/formatters';
import { useCartStore } from '../../src/store/cartStore';
import { useAuthStore } from '../../src/store/authStore';
import { useOrderStore } from '../../src/store/orderStore';

export default function CheckoutPaymentScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const addressId = params.addressId;

  const {
    items,
    appliedCoupon,
    getSubtotal,
    getTotalMrp,
    getTotalSavings,
    getCouponDiscount,
    getDeliveryFee,
    getGrandTotal,
    clearCart,
  } = useCartStore();

  const { isAuthenticated, getAddresses } = useAuthStore();
  const addresses = typeof getAddresses === 'function' ? getAddresses() : [];
  const shippingAddress =
    addresses.find((a) => a.id === addressId) || addresses.find((a) => a.isDefault) || addresses[0] || null;

  const { placeOrder } = useOrderStore();

  const subtotal = getSubtotal();
  const totalMrp = getTotalMrp();
  const savings = getTotalSavings();
  const couponDiscount = getCouponDiscount();
  const deliveryFee = getDeliveryFee();
  const grandTotal = getGrandTotal();

  const [paymentMethod, setPaymentMethod] = useState('COD'); // COD only for Phase 12
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handlePlaceOrder = async () => {
    if (!isAuthenticated) {
      const msg = 'Please log in to place your order.';
      setErrorMessage(msg);
      Alert.alert('Login Required', msg, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Log In', onPress: () => router.push('/(auth)/login') },
      ]);
      return;
    }

    if (paymentMethod !== 'COD') {
      setErrorMessage('Online payment methods are coming soon. Please select Cash on Delivery (COD).');
      return;
    }

    if (!shippingAddress?.id) {
      const msg = 'Please select or add a valid delivery address before placing your order.';
      setErrorMessage(msg);
      Alert.alert('Address Required', msg);
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const created = await placeOrder({
        addressId: shippingAddress.id,
        paymentMethod: 'COD',
      });

      try {
        await clearCart();
      } catch (e) {}

      setIsSubmitting(false);

      router.replace({
        pathname: '/checkout/success',
        params: { orderId: created.id },
      });
    } catch (err) {
      setIsSubmitting(false);
      const msg = err.message || 'Failed to place order. Please try again.';
      setErrorMessage(msg);
      Alert.alert('Could Not Place Order', msg);
    }
  };

  return (
    <ScreenContainer backgroundColor={COLORS.surfaceCard} statusBarStyle="dark" edges={['top']}>
      <View style={styles.screen}>
        {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
            accessibilityLabel="Go back"
          >
            <ArrowLeft size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>

          <View style={styles.headerTitleCol}>
            <Text style={styles.headerTitle}>Payment Options</Text>
            <Text style={styles.headerSub}>Step 2 of 2: Payment</Text>
          </View>

          <View style={styles.secureBadge}>
            <ShieldCheck size={14} color={COLORS.tertiary} />
            <Text style={styles.secureText}>100% SECURE</Text>
          </View>
        </View>

        {/* 2-Step Progress Indicator */}
        <View style={styles.stepIndicator}>
          <View style={[styles.stepBar, styles.stepCompleted]} />
          <View style={[styles.stepBar, styles.stepActive]} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Payable Hero Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroRow}>
            <View>
              <Text style={styles.heroLabel}>TOTAL PAYABLE</Text>
              <View style={styles.priceRow}>
                <Text style={styles.heroPrice}>{formatINR(grandTotal || 14499)}</Text>
                {savings + couponDiscount > 0 ? (
                  <View style={styles.savedPill}>
                    <Text style={styles.savedPillText}>
                      Saved {formatINR(savings + couponDiscount)}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>

            <View style={styles.currencyIconWrap}>
              <Banknote size={24} color={COLORS.primary} />
            </View>
          </View>

          {/* Delivery destination preview */}
          <View style={styles.deliveryPreviewStrip}>
            <Truck size={16} color={COLORS.secondary} />
            <View style={styles.deliveryPreviewCol}>
              <Text style={styles.deliveryPreviewTitle} numberOfLines={1}>
                {shippingAddress
                  ? `Deliver to ${shippingAddress.name || shippingAddress.fullName}, ${shippingAddress.pincode}`
                  : 'No delivery address selected'}
              </Text>
              <Text style={styles.deliveryPreviewSub}>
                {shippingAddress
                  ? `${shippingAddress.city || ''}${shippingAddress.state ? `, ${shippingAddress.state}` : ''}`
                  : 'Tap back to select a delivery address'}
              </Text>
            </View>
          </View>
        </View>

        {errorMessage ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{errorMessage}</Text>
          </View>
        ) : null}

        {/* Section Heading */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeaderText}>SELECT PAYMENT OPTION</Text>
          <View style={styles.codActiveTag}>
            <Sparkles size={12} color={COLORS.tertiary} />
            <Text style={styles.codActiveText}>Doorstep Guarantee</Text>
          </View>
        </View>

        {/* Option 1: Cash on Delivery (COD) */}
        <TouchableOpacity
          style={[
            styles.paymentCard,
            paymentMethod === 'COD' && styles.paymentCardSelected,
          ]}
          onPress={() => setPaymentMethod('COD')}
          activeOpacity={0.9}
        >
          <View style={styles.optionRow}>
            <View
              style={[
                styles.radioOuter,
                paymentMethod === 'COD' && styles.radioOuterSelected,
              ]}
            >
              {paymentMethod === 'COD' ? <View style={styles.radioInner} /> : null}
            </View>

            <View style={styles.optionBody}>
              <View style={styles.optionTitleRow}>
                <Text style={styles.optionTitle}>Cash on Delivery (COD)</Text>
                <Badge label="POPULAR" variant="success" size="sm" />
              </View>

              <Text style={styles.optionSub}>
                Pay with Cash, UPI QR scanner or Card at your doorstep when your order arrives.
              </Text>

              {/* Doorstep open box inspection badge */}
              <View style={styles.openBoxBadge}>
                <ShieldCheck size={14} color={COLORS.tertiary} />
                <Text style={styles.openBoxText}>
                  Doorstep Open-Box Inspection Included
                </Text>
              </View>

              {/* Doorstep payment info line */}
              <View style={[styles.openBoxBadge, { marginTop: 6, backgroundColor: COLORS.surfaceContainerLow }]}>
                <ShieldCheck size={14} color={COLORS.primary} />
                <Text style={[styles.openBoxText, { color: COLORS.textPrimary }]}>
                  Pay with Cash or UPI QR scan at your doorstep upon delivery.
                </Text>
              </View>
            </View>
          </View>
        </TouchableOpacity>

        {/* Option 2: UPI (Coming soon) */}
        <TouchableOpacity
          style={[styles.paymentCard, { opacity: 0.65 }]}
          onPress={() => setErrorMessage('Online UPI gateway integration is coming soon. Please select Cash on Delivery.')}
          activeOpacity={0.7}
        >
          <View style={styles.optionRow}>
            <View style={styles.radioOuter} />

            <View style={styles.optionBody}>
              <View style={styles.optionTitleRow}>
                <Smartphone size={18} color={COLORS.textSecondary} style={styles.iconMargin} />
                <Text style={styles.optionTitle}>UPI / QR</Text>
                <Badge label="COMING SOON" variant="neutral" size="sm" />
              </View>
              <Text style={styles.optionSub}>
                Google Pay, PhonePe, Paytm, BHIM — Online gateway available soon
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Option 3: Credit / Debit / RuPay Cards (Coming soon) */}
        <TouchableOpacity
          style={[styles.paymentCard, { opacity: 0.65 }]}
          onPress={() => setErrorMessage('Online Card payment integration is coming soon. Please select Cash on Delivery.')}
          activeOpacity={0.7}
        >
          <View style={styles.optionRow}>
            <View style={styles.radioOuter} />

            <View style={styles.optionBody}>
              <View style={styles.optionTitleRow}>
                <CreditCard size={18} color={COLORS.textSecondary} style={styles.iconMargin} />
                <Text style={styles.optionTitle}>Credit / Debit Cards</Text>
                <Badge label="COMING SOON" variant="neutral" size="sm" />
              </View>
              <Text style={styles.optionSub}>
                RuPay, Visa, MasterCard with Indian 2FA OTP — Online gateway available soon
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Option 4: NetBanking (Coming soon) */}
        <TouchableOpacity
          style={[styles.paymentCard, { opacity: 0.65 }]}
          onPress={() => setErrorMessage('NetBanking gateway integration is coming soon. Please select Cash on Delivery.')}
          activeOpacity={0.7}
        >
          <View style={styles.optionRow}>
            <View style={styles.radioOuter} />

            <View style={styles.optionBody}>
              <View style={styles.optionTitleRow}>
                <Building2 size={18} color={COLORS.textSecondary} style={styles.iconMargin} />
                <Text style={styles.optionTitle}>NetBanking</Text>
                <Badge label="COMING SOON" variant="neutral" size="sm" />
              </View>
              <Text style={styles.optionSub}>
                All Major Indian Banks — Online gateway available soon
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Escrow & Trust Strip */}
        <View style={styles.trustFooter}>
          <Lock size={16} color={COLORS.tertiary} />
          <Text style={styles.trustFooterText}>
            Protected by 256-Bit SSL Encryption • RBI Compliant Escrow
          </Text>
        </View>
      </ScrollView>

      {/* Sticky Bottom CTA */}
      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <View style={styles.bottomPriceCol}>
          <Text style={styles.bottomPriceLabel}>Total Amount</Text>
          <Text style={styles.bottomPriceValue}>
            {formatINR(grandTotal || 14499)}
          </Text>
        </View>

        <View style={styles.bottomButtonCol}>
          <Button
            title={isSubmitting ? 'Securing Order...' : 'Place Order'}
            variant="secondary"
            size="md"
            loading={isSubmitting}
            onPress={handlePlaceOrder}
            rightIcon={!isSubmitting ? <CheckCircle2 size={18} color={COLORS.onSecondary} /> : null}
          />
        </View>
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
    backgroundColor: COLORS.surfaceCard,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingTop: SPACING.md,
    paddingHorizontal: SPACING.screenPadding,
    paddingBottom: SPACING.xs,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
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
    color: COLORS.primaryContainer,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  secureBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.savingsBg,
    paddingHorizontal: SPACING.xs + 4,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    gap: 4,
  },
  secureText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.tertiary,
    fontWeight: '700',
    fontSize: 10,
  },
  stepIndicator: {
    flexDirection: 'row',
    gap: SPACING.xs,
    paddingVertical: SPACING.xs + 2,
  },
  stepBar: {
    flex: 1,
    height: 4,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surfaceContainerHigh,
  },
  stepCompleted: {
    backgroundColor: COLORS.tertiary,
  },
  stepActive: {
    backgroundColor: COLORS.primary,
  },
  scrollContent: {
    padding: SPACING.screenPadding,
    paddingBottom: 110,
  },
  heroCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOWS.level1,
  },
  heroRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  heroLabel: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: 2,
  },
  heroPrice: {
    ...TYPOGRAPHY.priceHero,
    color: COLORS.textPrimary,
  },
  savedPill: {
    backgroundColor: COLORS.savingsBg,
    paddingHorizontal: SPACING.xs + 4,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  savedPillText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.savingsText,
    fontWeight: '700',
  },
  currencyIconWrap: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primaryFixed,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deliveryPreviewStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceContainerLow,
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
    gap: SPACING.sm,
  },
  deliveryPreviewCol: {
    flex: 1,
  },
  deliveryPreviewTitle: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  deliveryPreviewSub: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
  },
  errorBanner: {
    backgroundColor: '#FEE2E2',
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.sm,
  },
  errorBannerText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.error,
    fontWeight: '700',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  sectionHeaderText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  codActiveTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  codActiveText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.tertiary,
    fontWeight: '700',
  },
  paymentCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    marginBottom: SPACING.sm + 2,
    ...SHADOWS.level1,
  },
  paymentCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: '#FAF5FF',
  },
  optionRow: {
    flexDirection: 'row',
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.outline,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm + 2,
    marginTop: 2,
  },
  radioOuterSelected: {
    borderColor: COLORS.primary,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },
  optionBody: {
    flex: 1,
  },
  optionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  iconMargin: {
    marginRight: 6,
  },
  optionTitle: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '700',
    flex: 1,
  },
  optionSub: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 16,
    marginTop: 2,
  },
  openBoxBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.savingsBg,
    paddingHorizontal: SPACING.xs + 4,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
    gap: 4,
    alignSelf: 'flex-start',
    marginTop: SPACING.xs + 2,
  },
  openBoxText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.tertiary,
    fontWeight: '700',
    fontSize: 10,
  },
  captchaBox: {
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    marginTop: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  captchaHeading: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  captchaRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    alignItems: 'center',
  },
  captchaDisplay: {
    backgroundColor: COLORS.primaryFixed,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
  },
  captchaDigits: {
    ...TYPOGRAPHY.headlineSm,
    color: COLORS.primary,
    fontWeight: '800',
    letterSpacing: 4,
  },
  captchaInput: {
    flex: 1,
    height: 40,
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.sm + 2,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    letterSpacing: 2,
  },
  upiInputWrap: {
    marginTop: SPACING.sm,
  },
  inputField: {
    height: 42,
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textPrimary,
  },
  upiHelperText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textTertiary,
    fontSize: 10,
    marginTop: 4,
  },
  bankChipsRow: {
    flexDirection: 'row',
    gap: SPACING.xs,
    marginTop: SPACING.sm,
  },
  bankChip: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surfaceCard,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  bankChipSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryFixed,
  },
  bankChipText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontWeight: '700',
  },
  bankChipTextSelected: {
    color: COLORS.primary,
  },
  trustFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    gap: 6,
  },
  trustFooterText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontSize: 10,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.surfaceCard,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingHorizontal: SPACING.screenPadding,
    paddingVertical: SPACING.sm + 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...SHADOWS.level2,
  },
  bottomPriceCol: {
    flex: 1,
  },
  bottomPriceLabel: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
  },
  bottomPriceValue: {
    ...TYPOGRAPHY.priceHero,
    color: COLORS.textPrimary,
    fontSize: 20,
    lineHeight: 24,
  },
  bottomButtonCol: {
    flex: 1.4,
  },
});
