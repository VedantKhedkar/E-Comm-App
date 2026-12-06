import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  Clipboard,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  CheckCircle2,
  Sparkles,
  Copy,
  Check,
  ShoppingBag,
  Truck,
  MapPin,
  CreditCard,
  ArrowRight,
  Home,
  MessageSquare,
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
import { useOrderStore } from '../../src/store/orderStore';

export default function OrderSuccessScreen() {
  const router = useRouter();
  const { orderId } = useLocalSearchParams();
  const { getOrderById, orders } = useOrderStore();

  const order = getOrderById(orderId) || orders[0];
  const [copied, setCopied] = useState(false);

  const handleCopyOrderId = () => {
    if (order?.id) {
      Clipboard.setString(order.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <ScreenContainer backgroundColor={COLORS.surfaceCard} statusBarStyle="dark" edges={['top', 'bottom']}>
      <View style={styles.screen}>
        {/* Top Bar */}
      <View style={styles.topBar}>
        <View style={styles.certifiedBadge}>
          <CheckCircle2 size={16} color={COLORS.tertiary} />
          <Text style={styles.certifiedText}>Bharat Direct Store Certified</Text>
        </View>

        <TouchableOpacity
          onPress={() => router.replace('/(tabs)')}
          style={styles.closeBtn}
          accessibilityLabel="Close confirmation"
        >
          <Home size={20} color={COLORS.textSecondary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Radiant Emerald Hero Section */}
        <View style={styles.heroSection}>
          <View style={styles.radiantGlow}>
            <View style={styles.checkCircleOuter}>
              <View style={styles.checkCircleInner}>
                <Check size={40} color={COLORS.tertiaryFixed} strokeWidth={3} />
              </View>
            </View>
          </View>

          <View style={styles.confirmedPill}>
            <Sparkles size={14} color={COLORS.savingsText} />
            <Text style={styles.confirmedPillText}>Confirmed & Secured</Text>
          </View>

          <Text style={styles.heroTitle}>Order Successfully Placed!</Text>
          <Text style={styles.heroSub}>
            Thank you, {order?.shippingAddress?.name || 'Valued Patron'}! Your order has been registered directly with Bharat Central Hub.
          </Text>
        </View>

        {/* Live Atelier Status Stepper */}
        <View style={styles.statusCard}>
          <View style={styles.statusHeaderRow}>
            <View style={styles.statusDotRow}>
              <View style={styles.pulsingDot} />
              <Text style={styles.statusTitle}>Live Fulfillment Status</Text>
            </View>
            <Badge label="Express SLA" variant="primary" size="sm" />
          </View>

          <View style={styles.timelineRow}>
            <View style={styles.timelineStep}>
              <View style={[styles.timelineNode, styles.nodeActive]}>
                <Check size={14} color={COLORS.onTertiary} />
              </View>
              <Text style={styles.nodeLabelActive}>Confirmed</Text>
            </View>

            <View style={styles.timelineLine} />

            <View style={styles.timelineStep}>
              <View style={styles.timelineNode}>
                <Text style={styles.nodeNumber}>2</Text>
              </View>
              <Text style={styles.nodeLabel}>Inspection</Text>
            </View>

            <View style={styles.timelineLine} />

            <View style={styles.timelineStep}>
              <View style={styles.timelineNode}>
                <Text style={styles.nodeNumber}>3</Text>
              </View>
              <Text style={styles.nodeLabel}>Doorstep Delivery</Text>
            </View>
          </View>

          <View style={styles.smsNotice}>
            <MessageSquare size={16} color={COLORS.primary} />
            <Text style={styles.smsNoticeText}>
              Confirmation SMS & tracking link dispatched to{' '}
              <Text style={styles.smsBold}>
                {order?.shippingAddress?.phone || '+91 98765 43210'}
              </Text>
            </Text>
          </View>
        </View>

        {/* Order Reference Card */}
        <View style={styles.refCard}>
          <View style={styles.refRow}>
            <View>
              <Text style={styles.refLabel}>ORDER REFERENCE ID</Text>
              <Text style={styles.refValue}>#{order?.id || 'BHR-84920'}</Text>
            </View>

            <TouchableOpacity
              style={styles.copyBtn}
              onPress={handleCopyOrderId}
              activeOpacity={0.8}
            >
              {copied ? (
                <>
                  <Check size={14} color={COLORS.tertiary} />
                  <Text style={styles.copiedText}>Copied</Text>
                </>
              ) : (
                <>
                  <Copy size={14} color={COLORS.primary} />
                  <Text style={styles.copyBtnText}>Copy ID</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* Delivery & Payment Preview */}
          <View style={styles.metaDivider} />

          <View style={styles.metaRow}>
            <Truck size={16} color={COLORS.secondary} />
            <View style={styles.metaCol}>
              <Text style={styles.metaHeading}>Expected Delivery</Text>
              <Text style={styles.metaBody}>
                {order?.expectedDelivery || 'Estimated 2–4 business days'}
              </Text>
            </View>
          </View>

          <View style={styles.metaRow}>
            <MapPin size={16} color={COLORS.primary} />
            <View style={styles.metaCol}>
              <Text style={styles.metaHeading}>Delivery Address</Text>
              <Text style={styles.metaBody}>
                {order?.shippingAddress?.addressLine1}, {order?.shippingAddress?.city} -{' '}
                {order?.shippingAddress?.pincode}
              </Text>
            </View>
          </View>

          <View style={styles.metaRow}>
            <CreditCard size={16} color={COLORS.tertiary} />
            <View style={styles.metaCol}>
              <Text style={styles.metaHeading}>Payment Method</Text>
              <Text style={styles.metaBody}>
                {order?.paymentMethod?.title || 'Cash on Delivery (COD)'} •{' '}
                {formatINR(order?.pricing?.grandTotal || 14499)}
              </Text>
            </View>
          </View>
        </View>

        {/* Ordered Items Preview */}
        {order?.items && order.items.length > 0 ? (
          <View style={styles.itemsPreviewCard}>
            <Text style={styles.itemsPreviewHeading}>ORDERED ITEMS</Text>
            {order.items.map((item, idx) => (
              <View key={idx} style={styles.itemRow}>
                <Image source={{ uri: item.image }} style={styles.itemThumb} />
                <View style={styles.itemInfo}>
                  <Text style={styles.itemBrand}>{item.brand}</Text>
                  <Text style={styles.itemTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.itemMeta}>
                    Qty: {item.quantity} • {formatINR(item.price)}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        ) : null}

        {/* Action Buttons */}
        <View style={styles.actionButtonsCol}>
          <Button
            title="Track Order Live"
            variant="primary"
            size="lg"
            onPress={() =>
              router.push({
                pathname: '/orders/[id]',
                params: { id: order?.id || 'BHR-84920' },
              })
            }
            rightIcon={<ArrowRight size={20} color={COLORS.onPrimary} />}
          />

          <View style={styles.buttonSpacing} />

          <Button
            title="Continue Shopping"
            variant="outline"
            size="md"
            onPress={() => router.replace('/(tabs)')}
            leftIcon={<ShoppingBag size={18} color={COLORS.primary} />}
          />
        </View>
      </ScrollView>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.screenPadding,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xs,
    backgroundColor: COLORS.surfaceCard,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  certifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  certifiedText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.tertiary,
    fontWeight: '700',
  },
  closeBtn: {
    padding: SPACING.xs,
  },
  scrollContent: {
    padding: SPACING.screenPadding,
    paddingBottom: SPACING.xl * 2,
  },
  heroSection: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
  },
  radiantGlow: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#D1FAE5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  checkCircleOuter: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.tertiaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkCircleInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.tertiary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.savingsBg,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    gap: 4,
    marginBottom: SPACING.xs + 2,
  },
  confirmedPillText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.savingsText,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  heroTitle: {
    ...TYPOGRAPHY.headlineMd,
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 4,
  },
  heroSub: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingHorizontal: SPACING.md,
  },
  statusCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOWS.level1,
  },
  statusHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  statusDotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pulsingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.tertiary,
  },
  statusTitle: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xs,
    marginBottom: SPACING.md,
  },
  timelineStep: {
    alignItems: 'center',
    flex: 1,
  },
  timelineNode: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  nodeActive: {
    backgroundColor: COLORS.tertiary,
  },
  nodeNumber: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontWeight: '700',
  },
  nodeLabelActive: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.tertiary,
    fontWeight: '800',
    fontSize: 10,
  },
  nodeLabel: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontSize: 10,
  },
  timelineLine: {
    flex: 1,
    height: 2,
    backgroundColor: COLORS.surfaceContainerHigh,
    marginHorizontal: 4,
    marginTop: -16,
  },
  smsNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceContainerLow,
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
    gap: 8,
  },
  smsNoticeText: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textSecondary,
    fontSize: 12,
    flex: 1,
  },
  smsBold: {
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  refCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOWS.level1,
  },
  refRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceContainerLow,
    padding: SPACING.sm + 2,
    borderRadius: RADIUS.md,
  },
  refLabel: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontSize: 10,
    fontWeight: '700',
  },
  refValue: {
    ...TYPOGRAPHY.headlineSm,
    color: COLORS.textPrimary,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primaryFixed,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
    gap: 4,
  },
  copyBtnText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.primary,
    fontWeight: '700',
  },
  copiedText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.tertiary,
    fontWeight: '700',
  },
  metaDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.sm + 2,
  },
  metaRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
    alignItems: 'flex-start',
  },
  metaCol: {
    flex: 1,
  },
  metaHeading: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontWeight: '700',
    fontSize: 10,
    textTransform: 'uppercase',
  },
  metaBody: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textPrimary,
    marginTop: 1,
  },
  itemsPreviewCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  itemsPreviewHeading: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontWeight: '700',
    marginBottom: SPACING.sm,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.xs,
  },
  itemThumb: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surfaceContainerLow,
    marginRight: SPACING.sm,
  },
  itemInfo: {
    flex: 1,
  },
  itemBrand: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.secondary,
    fontWeight: '700',
  },
  itemTitle: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
  },
  itemMeta: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  actionButtonsCol: {
    marginTop: SPACING.sm,
  },
  buttonSpacing: {
    height: SPACING.sm,
  },
});
