import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  Linking,
  Modal,
  Clipboard,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  ArrowLeft,
  Package,
  Truck,
  CheckCircle2,
  XCircle,
  Phone,
  ShieldCheck,
  Clock,
  MapPin,
  CreditCard,
  Copy,
  Check,
  AlertTriangle,
  X,
  Sparkles,
  FileText,
  RotateCcw,
  PenLine,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { SHADOWS } from '../../src/constants/shadows';
import { Badge } from '../../src/components/Badge';
import { Button } from '../../src/components/Button';
import { Divider } from '../../src/components/Divider';
import { ScreenContainer } from '../../src/components/ScreenContainer';
import { formatINR } from '../../src/utils/formatters';
import { useOrderStore } from '../../src/store/orderStore';

const CANCELLATION_REASONS = [
  'Found a better price / alternative elsewhere',
  'Delivery time is longer than expected',
  'Placed order by mistake',
  'Need to change delivery address or contact number',
  'Payment or coupon applied incorrectly',
  'Other reason',
];

export default function OrderDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const { getOrderById, fetchOrderById, cancelOrder, currentOrder } = useOrderStore();
  const order = getOrderById(id) || (currentOrder?.id === id || currentOrder?.orderNumber === id ? currentOrder : null);

  React.useEffect(() => {
    if (id) {
      fetchOrderById(id).catch(() => {});
      const interval = setInterval(() => {
        fetchOrderById(id).catch(() => {});
      }, 30000);
      return () => clearInterval(interval);
    }
  }, [id]);

  const [cancelModalVisible, setCancelModalVisible] = useState(false);
  const [selectedReason, setSelectedReason] = useState(CANCELLATION_REASONS[0]);
  const [copiedAwb, setCopiedAwb] = useState(false);

  if (!order) {
    return (
      <ScreenContainer backgroundColor={COLORS.background} statusBarStyle="dark" edges={['top', 'bottom']}>
        <View style={styles.notFoundScreen}>
          <Package size={48} color={COLORS.textSecondary} />
          <Text style={styles.notFoundTitle}>Order Not Found</Text>
          <Text style={styles.notFoundSub}>
            We couldn't locate order reference #{id}
          </Text>
          <Button
            title="Back to Orders"
            variant="primary"
            size="md"
            onPress={() => router.replace('/orders')}
          />
        </View>
      </ScreenContainer>
    );
  }

  const isDelivered = order.status === 'DELIVERED';
  const isCancelled = order.status === 'CANCELLED';
  const canCancel = !isDelivered && !isCancelled;

  const handleCopyAwb = () => {
    if (order.awbNumber) {
      Clipboard.setString(order.awbNumber);
      setCopiedAwb(true);
      setTimeout(() => setCopiedAwb(false), 2000);
    }
  };

  const handleConfirmCancel = async () => {
    try {
      await cancelOrder(order.id, selectedReason);
      setCancelModalVisible(false);
    } catch (err) {
      alert(err.message || 'Failed to cancel order');
    }
  };

  const handleCallPartner = () => {
    if (order.deliveryExecutive?.phone) {
      Linking.openURL(`tel:${order.deliveryExecutive.phone.replace(/\s+/g, '')}`);
    }
  };

  return (
    <ScreenContainer backgroundColor={COLORS.surfaceCard} statusBarStyle="dark" edges={['top', 'bottom']}>
      <View style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          accessibilityLabel="Go back"
        >
          <ArrowLeft size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerTitleCol}>
          <Text style={styles.headerTitle}>Order #{order.id}</Text>
          <Text style={styles.headerSub}>Placed on {order.orderDate}</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Status Hero Banner */}
        <View style={styles.statusHeroCard}>
          <View style={styles.heroTopRow}>
            <View style={styles.heroStatusCol}>
              <Text style={styles.heroStatusLabel}>{order.statusLabel}</Text>
              <Text style={styles.heroExpectedText}>
                {isDelivered
                  ? 'Delivered to your doorstep'
                  : isCancelled
                  ? 'Order Cancelled'
                  : `Expected by ${order.expectedDelivery}`}
              </Text>
            </View>
            <Badge
              label={order.statusLabel}
              variant={isDelivered ? 'success' : isCancelled ? 'error' : 'primary'}
              size="md"
            />
          </View>

          {/* Secure 4-Digit OTP Box (Only shown for active non-delivered orders) */}
          {canCancel && order.deliveryOtp ? (
            <View style={styles.otpCard}>
              <View style={styles.otpHeader}>
                <ShieldCheck size={16} color={COLORS.primary} />
                <Text style={styles.otpHeaderTitle}>DOORSTEP DELIVERY OTP</Text>
              </View>

              <View style={styles.otpRow}>
                {order.deliveryOtp.split('').map((digit, i) => (
                  <View key={i} style={styles.otpBox}>
                    <Text style={styles.otpDigit}>{digit}</Text>
                  </View>
                ))}
              </View>

              <Text style={styles.otpHelperText}>
                Share this secure OTP with your assigned partner only after inspecting the package.
              </Text>
            </View>
          ) : null}
        </View>

        {/* Assigned Delivery Partner Card */}
        {order.deliveryExecutive && !isCancelled ? (
          <View style={styles.partnerCard}>
            <View style={styles.partnerTopRow}>
              <Image
                source={{ uri: order.deliveryExecutive.avatar }}
                style={styles.partnerAvatar}
              />
              <View style={styles.partnerInfo}>
                <View style={styles.partnerNameRow}>
                  <Text style={styles.partnerName}>
                    {order.deliveryExecutive.name}
                  </Text>
                  <View style={styles.verifiedPill}>
                    <Text style={styles.verifiedPillText}>VERIFIED</Text>
                  </View>
                </View>
                <Text style={styles.partnerRole}>
                  Bharat Dedicated Logistics • {order.deliveryExecutive.rating} ★
                </Text>
              </View>

              <TouchableOpacity
                style={styles.callPartnerBtn}
                onPress={handleCallPartner}
                activeOpacity={0.8}
              >
                <Phone size={16} color={COLORS.onPrimary} />
                <Text style={styles.callPartnerBtnText}>Call</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : null}

        {/* Fulfillment Timeline */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionHeading}>FULFILLMENT TIMELINE</Text>
          <Divider marginVertical={SPACING.sm} />

          <View style={styles.timelineContainer}>
            {order.timeline.map((step, idx) => {
              const isLast = idx === order.timeline.length - 1;
              return (
                <View key={idx} style={styles.timelineItem}>
                  <View style={styles.timelineTrack}>
                    <View
                      style={[
                        styles.timelineDot,
                        step.completed && styles.timelineDotCompleted,
                        step.current && styles.timelineDotCurrent,
                      ]}
                    >
                      {step.completed ? (
                        <Check size={12} color={COLORS.onTertiary} />
                      ) : null}
                    </View>
                    {!isLast ? (
                      <View
                        style={[
                          styles.timelineConnector,
                          step.completed && styles.timelineConnectorCompleted,
                        ]}
                      />
                    ) : null}
                  </View>

                  <View style={styles.timelineContent}>
                    <View style={styles.timelineHeaderRow}>
                      <Text
                        style={[
                          styles.timelineStepTitle,
                          step.current && styles.timelineStepTitleCurrent,
                        ]}
                      >
                        {step.title}
                      </Text>
                      <Text style={styles.timelineStepDate}>{step.date}</Text>
                    </View>
                    <Text style={styles.timelineStepDesc}>
                      {step.description}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>

          {/* Courier & AWB Strip */}
          <View style={styles.courierStrip}>
            <View style={styles.courierMeta}>
              <Text style={styles.courierName}>{order.courierPartner}</Text>
              <Text style={styles.awbText}>AWB: {order.awbNumber}</Text>
            </View>

            <TouchableOpacity
              style={styles.copyAwbBtn}
              onPress={handleCopyAwb}
              activeOpacity={0.8}
            >
              {copiedAwb ? (
                <>
                  <Check size={12} color={COLORS.tertiary} />
                  <Text style={styles.copiedAwbText}>Copied</Text>
                </>
              ) : (
                <>
                  <Copy size={12} color={COLORS.primary} />
                  <Text style={styles.copyAwbText}>Copy AWB</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Items Ordered List */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionHeading}>
            ITEMS IN THIS ORDER ({order.items.length})
          </Text>
          <Divider marginVertical={SPACING.sm} />

          {order.items.map((item, idx) => (
            <View key={idx} style={styles.itemRow}>
              <Image source={{ uri: item.image }} style={styles.itemThumb} />
              <View style={styles.itemInfo}>
                <Text style={styles.itemBrand}>{item.brand}</Text>
                <Text style={styles.itemTitle}>{item.title}</Text>
                <Text style={styles.itemVariant}>
                  {item.variantLabel || 'Standard Edition'}
                </Text>
                <View style={styles.itemPriceRow}>
                  <Text style={styles.itemPriceText}>
                    {formatINR(item.price)}
                  </Text>
                  <Text style={styles.itemQtyText}>Qty: {item.quantity}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Delivery Address */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionHeading}>DELIVERY ADDRESS</Text>
          <Divider marginVertical={SPACING.sm} />

          <View style={styles.addressRow}>
            <MapPin size={18} color={COLORS.primary} style={styles.addressPinIcon} />
            <View style={styles.addressInfo}>
              <Text style={styles.addressName}>
                {order.shippingAddress.name} ({order.shippingAddress.type || 'HOME'})
              </Text>
              <Text style={styles.addressBody}>
                {order.shippingAddress.addressLine1}
                {order.shippingAddress.addressLine2
                  ? `, ${order.shippingAddress.addressLine2}`
                  : ''}
              </Text>
              <Text style={styles.addressBody}>
                {order.shippingAddress.city}, {order.shippingAddress.state} -{' '}
                {order.shippingAddress.pincode}
              </Text>
              <Text style={styles.addressPhone}>
                Phone: {order.shippingAddress.phone}
              </Text>
            </View>
          </View>
        </View>

        {/* Payment Summary */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionHeading}>PAYMENT & BILLING</Text>
          <Divider marginVertical={SPACING.sm} />

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Payment Mode</Text>
            <Text style={styles.billValue}>{order.paymentMethod.title}</Text>
          </View>

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Payment Status</Text>
            <Badge
              label={order.paymentMethod.isPaid ? 'PAID ONLINE' : 'PAY ON DELIVERY'}
              variant={order.paymentMethod.isPaid ? 'success' : 'warning'}
              size="sm"
            />
          </View>

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Total MRP</Text>
            <Text style={styles.billValue}>
              {formatINR(order.pricing.totalMrp)}
            </Text>
          </View>

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Product Discount</Text>
            <Text style={styles.discountValue}>
              - {formatINR(order.pricing.discount)}
            </Text>
          </View>

          {order.pricing.couponDiscount ? (
            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Coupon Discount</Text>
              <Text style={styles.discountValue}>
                - {formatINR(order.pricing.couponDiscount)}
              </Text>
            </View>
          ) : null}

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Delivery Charges</Text>
            <Text style={styles.freeValue}>
              {order.pricing.deliveryFee === 0
                ? 'FREE'
                : formatINR(order.pricing.deliveryFee)}
            </Text>
          </View>

          <Divider marginVertical={SPACING.xs + 2} />

          <View style={styles.billRow}>
            <Text style={styles.totalLabel}>Grand Total</Text>
            <Text style={styles.totalValue}>
              {formatINR(order.pricing.grandTotal)}
            </Text>
          </View>

          <Divider marginVertical={SPACING.sm} />

          {/* Download Invoice Link */}
          <TouchableOpacity
            style={styles.invoiceBtn}
            onPress={() =>
              router.push({
                pathname: '/orders/invoice',
                params: { id: order.id },
              })
            }
          >
            <FileText size={16} color={COLORS.primary} />
            <Text style={styles.invoiceBtnText}>View Official Tax Invoice (GST)</Text>
          </TouchableOpacity>
        </View>

        {/* Post-Delivery Actions: Review & Return */}
        {isDelivered ? (
          <View style={styles.deliveredActionsCard}>
            <Button
              title="Rate & Review Product"
              variant="secondary"
              size="md"
              onPress={() =>
                router.push({
                  pathname: '/reviews/write',
                  params: {
                    productId: order.items[0]?.productId || 'prod_banarasi_saree_01',
                  },
                })
              }
              leftIcon={<PenLine size={16} color={COLORS.onSecondary} />}
            />
            <View style={{ height: SPACING.sm }} />
            <Button
              title="Return / Exchange Item"
              variant="outline"
              size="md"
              onPress={() =>
                router.push({
                  pathname: '/orders/return',
                  params: { orderId: order.id },
                })
              }
              leftIcon={<RotateCcw size={16} color={COLORS.textPrimary} />}
            />
          </View>
        ) : null}

        {/* Cancelled State: View Refund Status */}
        {isCancelled ? (
          <View style={styles.cancelledActionsCard}>
            <Button
              title="View Live Refund Status"
              variant="primary"
              size="md"
              onPress={() =>
                router.push({
                  pathname: '/orders/refund-status',
                  params: {
                    orderId: order.id,
                    refundAmount: order.pricing.grandTotal,
                  },
                })
              }
              leftIcon={<CheckCircle2 size={16} color={COLORS.onPrimary} />}
            />
          </View>
        ) : null}

        {/* Cancellation CTA (if eligible) */}
        {canCancel ? (
          <View style={styles.cancelSection}>
            <Button
              title="Cancel This Order"
              variant="outline"
              size="md"
              onPress={() => setCancelModalVisible(true)}
              leftIcon={<AlertTriangle size={18} color={COLORS.error} />}
            />
          </View>
        ) : null}
      </ScrollView>

      {/* Cancel Order Modal */}
      <Modal
        visible={cancelModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setCancelModalVisible(false)}
        statusBarTranslucent={Platform.OS === 'android'}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { paddingBottom: Math.max(insets.bottom, SPACING.lg) }]}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleRow}>
                <AlertTriangle size={20} color={COLORS.error} />
                <Text style={styles.modalTitle}>Cancel Order</Text>
              </View>
              <TouchableOpacity
                onPress={() => setCancelModalVisible(false)}
                style={styles.modalCloseBtn}
              >
                <X size={20} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalSub}>
              Please let us know why you wish to cancel this order:
            </Text>

            <ScrollView style={styles.reasonsList} showsVerticalScrollIndicator={false}>
              {CANCELLATION_REASONS.map((reason) => {
                const isSelected = selectedReason === reason;
                return (
                  <TouchableOpacity
                    key={reason}
                    style={[
                      styles.reasonOption,
                      isSelected && styles.reasonOptionSelected,
                    ]}
                    onPress={() => setSelectedReason(reason)}
                  >
                    <View
                      style={[
                        styles.radioCircle,
                        isSelected && styles.radioCircleSelected,
                      ]}
                    >
                      {isSelected ? <View style={styles.radioDot} /> : null}
                    </View>
                    <Text
                      style={[
                        styles.reasonText,
                        isSelected && styles.reasonTextSelected,
                      ]}
                    >
                      {reason}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <View style={styles.modalActionsRow}>
              <View style={styles.halfBtn}>
                <Button
                  title="Keep Order"
                  variant="outline"
                  size="md"
                  onPress={() => setCancelModalVisible(false)}
                />
              </View>
              <View style={styles.halfBtn}>
                <Button
                  title="Confirm Cancel"
                  variant="primary"
                  size="md"
                  onPress={handleConfirmCancel}
                />
              </View>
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
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.screenPadding,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
    backgroundColor: COLORS.surfaceCard,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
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
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  scrollContent: {
    padding: SPACING.screenPadding,
    paddingBottom: SPACING.xl * 2,
  },
  statusHeroCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOWS.level1,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  heroStatusCol: {
    flex: 1,
  },
  heroStatusLabel: {
    ...TYPOGRAPHY.headlineSm,
    color: COLORS.textPrimary,
  },
  heroExpectedText: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  otpCard: {
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: RADIUS.md,
    padding: SPACING.sm + 4,
    marginTop: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.primaryFixed,
    alignItems: 'center',
  },
  otpHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: SPACING.xs + 2,
  },
  otpHeaderTitle: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.primary,
    fontWeight: '800',
    letterSpacing: 1,
  },
  otpRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginVertical: SPACING.xs,
  },
  otpBox: {
    width: 44,
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceCard,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.level1,
  },
  otpDigit: {
    ...TYPOGRAPHY.headlineMd,
    color: COLORS.primary,
    fontWeight: '800',
  },
  otpHelperText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontSize: 11,
    textAlign: 'center',
    marginTop: SPACING.xs,
    paddingHorizontal: SPACING.sm,
  },
  partnerCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOWS.level1,
  },
  partnerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  partnerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.surfaceContainerLow,
    marginRight: SPACING.sm + 2,
  },
  partnerInfo: {
    flex: 1,
  },
  partnerNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  partnerName: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  verifiedPill: {
    backgroundColor: COLORS.savingsBg,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  verifiedPillText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.tertiary,
    fontSize: 9,
    fontWeight: '800',
  },
  partnerRole: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  callPartnerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.tertiary,
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    gap: 6,
  },
  callPartnerBtnText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.onTertiary,
    fontWeight: '700',
  },
  sectionCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOWS.level1,
  },
  sectionHeading: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  timelineContainer: {
    paddingVertical: SPACING.xs,
  },
  timelineItem: {
    flexDirection: 'row',
    minHeight: 52,
  },
  timelineTrack: {
    alignItems: 'center',
    width: 24,
    marginRight: SPACING.sm,
  },
  timelineDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineDotCompleted: {
    backgroundColor: COLORS.tertiary,
  },
  timelineDotCurrent: {
    borderWidth: 2,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryFixed,
  },
  timelineConnector: {
    flex: 1,
    width: 2,
    backgroundColor: COLORS.surfaceContainerHigh,
    marginVertical: 2,
  },
  timelineConnectorCompleted: {
    backgroundColor: COLORS.tertiary,
  },
  timelineContent: {
    flex: 1,
    paddingBottom: SPACING.sm,
  },
  timelineHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timelineStepTitle: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
  },
  timelineStepTitleCurrent: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  timelineStepDate: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  timelineStepDesc: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  courierStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surfaceContainerLow,
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
    marginTop: SPACING.xs,
  },
  courierMeta: {
    flex: 1,
  },
  courierName: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  awbText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  copyAwbBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceCard,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
    gap: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  copyAwbText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.primary,
    fontWeight: '700',
  },
  copiedAwbText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.tertiary,
    fontWeight: '700',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.xs + 2,
  },
  itemThumb: {
    width: 60,
    height: 60,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceContainerLow,
    marginRight: SPACING.sm + 2,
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
  itemVariant: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  itemPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: 4,
  },
  itemPriceText: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  itemQtyText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  addressPinIcon: {
    marginRight: SPACING.sm,
    marginTop: 2,
  },
  addressInfo: {
    flex: 1,
  },
  addressName: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '700',
    marginBottom: 2,
  },
  addressBody: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textPrimary,
    lineHeight: 18,
  },
  addressPhone: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 4,
  },
  billLabel: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textSecondary,
  },
  billValue: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
  },
  discountValue: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.savingsText,
    fontWeight: '700',
  },
  freeValue: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.savingsText,
    fontWeight: '700',
  },
  totalLabel: {
    ...TYPOGRAPHY.headlineSm,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  totalValue: {
    ...TYPOGRAPHY.headlineSm,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  invoiceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 6,
  },
  invoiceBtnText: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.primary,
    fontWeight: '700',
  },
  deliveredActionsCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  cancelledActionsCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  cancelSection: {
    marginTop: SPACING.sm,
  },
  notFoundScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.screenPadding,
    backgroundColor: COLORS.background,
    gap: SPACING.md,
  },
  notFoundTitle: {
    ...TYPOGRAPHY.headlineMd,
    color: COLORS.textPrimary,
  },
  notFoundSub: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.surfaceCard,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    padding: SPACING.screenPadding,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  modalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalTitle: {
    ...TYPOGRAPHY.headlineSm,
    color: COLORS.textPrimary,
  },
  modalCloseBtn: {
    padding: SPACING.xs,
  },
  modalSub: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  reasonsList: {
    maxHeight: 260,
  },
  reasonOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm + 2,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.xs + 2,
  },
  reasonOptionSelected: {
    borderColor: COLORS.error,
    backgroundColor: '#FEF2F2',
  },
  radioCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: COLORS.outline,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  radioCircleSelected: {
    borderColor: COLORS.error,
  },
  radioDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.error,
  },
  reasonText: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textPrimary,
    flex: 1,
  },
  reasonTextSelected: {
    color: COLORS.error,
    fontWeight: '600',
  },
  modalActionsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
  },
  halfBtn: {
    flex: 1,
  },
});
