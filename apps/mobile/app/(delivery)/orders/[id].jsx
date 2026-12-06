import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ArrowLeft,
  Warehouse,
  MapPin,
  Phone,
  Package,
  CreditCard,
  Banknote,
  Compass,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react-native';
import { COLORS } from '../../../src/constants/colors';
import { TYPOGRAPHY } from '../../../src/constants/typography';
import { SPACING } from '../../../src/constants/spacing';
import { RADIUS } from '../../../src/constants/radius';
import { SHADOWS } from '../../../src/constants/shadows';
import { Badge } from '../../../src/components/Badge';
import { formatINR } from '../../../src/utils/formatters';
import { useDeliveryStore } from '../../../src/delivery/store/deliveryStore';
import { ScreenContainer } from '../../../src/components/ScreenContainer';

export default function DeliveryOrderDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { getOrderById, startDelivery } = useDeliveryStore();

  const order = getOrderById(id);

  if (!order) {
    return (
      <ScreenContainer backgroundColor="#F8FAFC" statusBarStyle="dark" edges={['top', 'bottom']}>
        <View style={styles.notFoundContainer}>
          <Package size={48} color="#94A3B8" />
          <Text style={styles.notFoundTitle}>Dispatch Order Not Found</Text>
          <TouchableOpacity
            style={styles.backBtnAction}
            onPress={() => router.back()}
          >
            <Text style={styles.backBtnActionText}>Back to Orders</Text>
          </TouchableOpacity>
        </View>
      </ScreenContainer>
    );
  }

  const handleCall = (phoneNumber) => {
    Linking.openURL(`tel:${phoneNumber.replace(/\s+/g, '')}`);
  };

  const handleOpenMaps = () => {
    const lat = order.deliveryAddress.coordinates?.latitude || 19.0553;
    const lng = order.deliveryAddress.coordinates?.longitude || 72.8315;
    const label = encodeURIComponent(order.customerName);
    const url =
      Platform.OS === 'ios'
        ? `maps:0,0?q=${label}@${lat},${lng}`
        : `geo:${lat},${lng}?q=${lat},${lng}(${label})`;

    Linking.canOpenURL(url).then((supported) => {
      if (supported) {
        Linking.openURL(url);
      } else {
        const browserUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
        Linking.openURL(browserUrl);
      }
    });
  };

  const handleStartDelivery = () => {
    startDelivery(order.id);
    router.push({
      pathname: '/(delivery)/navigation',
      params: { orderId: order.id },
    });
  };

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
          <ArrowLeft size={20} color="#0F172A" />
        </TouchableOpacity>
        <View style={styles.headerTitleCol}>
          <Text style={styles.headerTitle}>Dispatch Details</Text>
          <Text style={styles.orderNumberSub}>{order.orderNumber}</Text>
        </View>
        <Badge
          label={order.status.toUpperCase()}
          variant={
            order.status === 'delivered'
              ? 'success'
              : order.status === 'failed'
              ? 'error'
              : 'primary'
          }
          size="sm"
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Pickup Hub Details Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.iconCircleBlue}>
              <Warehouse size={18} color="#00288E" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardSubTitle}>ORIGIN / PICKUP HUB</Text>
              <Text style={styles.cardMainTitle}>{order.pickupHub.name}</Text>
            </View>
            <TouchableOpacity
              style={styles.callIconBtn}
              onPress={() => handleCall(order.pickupHub.phone)}
              activeOpacity={0.7}
            >
              <Phone size={15} color="#00288E" />
            </TouchableOpacity>
          </View>

          <Text style={styles.addressBodyText}>{order.pickupHub.address}</Text>
          <View style={styles.contactBar}>
            <Text style={styles.contactBarLabel}>Dispatcher:</Text>
            <Text style={styles.contactBarValue}>
              {order.pickupHub.contactPerson} ({order.pickupHub.phone})
            </Text>
          </View>
        </View>

        {/* Customer Dropoff Location Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.iconCircleOrange}>
              <MapPin size={18} color="#FD761A" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardSubTitle}>DESTINATION / CUSTOMER</Text>
              <Text style={styles.cardMainTitle}>{order.customerName}</Text>
            </View>
            <TouchableOpacity
              style={styles.callIconBtn}
              onPress={() => handleCall(order.customerPhone)}
              activeOpacity={0.7}
            >
              <Phone size={15} color="#00288E" />
            </TouchableOpacity>
          </View>

          <Text style={styles.addressBodyText}>
            {order.deliveryAddress.addressLine1}
          </Text>
          <Text style={styles.addressBodyText}>
            {order.deliveryAddress.addressLine2}, {order.deliveryAddress.city} - {order.deliveryAddress.pincode}
          </Text>
          {order.deliveryAddress.landmark && (
            <Text style={styles.landmarkText}>
              Landmark: {order.deliveryAddress.landmark}
            </Text>
          )}

          {order.specialInstructions && (
            <View style={styles.instructionBox}>
              <Text style={styles.instructionHeading}>Special Delivery Instructions:</Text>
              <Text style={styles.instructionText}>{order.specialInstructions}</Text>
            </View>
          )}

          <TouchableOpacity
            style={styles.openMapsBtn}
            onPress={handleOpenMaps}
            activeOpacity={0.8}
          >
            <ExternalLink size={15} color="#00288E" />
            <Text style={styles.openMapsBtnText}>
              Open in Google Maps / Navigation App
            </Text>
          </TouchableOpacity>
        </View>

        {/* Payment & Cash Collection Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View
              style={order.isCod ? styles.iconCircleYellow : styles.iconCircleGreen}
            >
              {order.isCod ? (
                <Banknote size={18} color="#B45309" />
              ) : (
                <CreditCard size={18} color="#15803D" />
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardSubTitle}>PAYMENT SETTLEMENT</Text>
              <Text style={styles.cardMainTitle}>{order.paymentMethod}</Text>
            </View>
          </View>

          {order.isCod ? (
            <View style={styles.codAlertBox}>
              <View style={styles.codAlertTop}>
                <AlertTriangle size={18} color="#B45309" />
                <Text style={styles.codAlertTitle}>CASH ON DELIVERY</Text>
              </View>
              <Text style={styles.codAmountBig}>
                Collect {formatINR(order.codAmount)}
              </Text>
              <Text style={styles.codAlertSub}>
                Strictly verify full cash payment before opening package seal or handing over.
              </Text>
            </View>
          ) : (
            <View style={styles.prepaidSuccessBox}>
              <CheckCircle2 size={18} color="#15803D" />
              <View style={{ flex: 1 }}>
                <Text style={styles.prepaidSuccessTitle}>Paid Online (₹0 Due)</Text>
                <Text style={styles.prepaidSuccessSub}>
                  No cash collection required. Verify 4-digit OTP at doorstep.
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Package Manifest Items */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.iconCircleBlue}>
              <Package size={18} color="#00288E" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardSubTitle}>PACKAGE CONTENTS</Text>
              <Text style={styles.cardMainTitle}>
                {order.items.length} Item(s) • ~{order.weightKg || 1.0} kg
              </Text>
            </View>
          </View>

          {order.items.map((item, idx) => (
            <View
              key={item.id}
              style={[
                styles.itemRow,
                idx !== order.items.length - 1 && styles.itemRowBorder,
              ]}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.itemTitle}>{item.title}</Text>
                <Text style={styles.itemVariant}>{item.variant}</Text>
                <Text style={styles.itemSku}>SKU: {item.sku}</Text>
              </View>
              <View style={styles.itemQtyPriceCol}>
                <Text style={styles.itemQty}>Qty: {item.quantity}</Text>
                <Text style={styles.itemPrice}>{formatINR(item.price)}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Action Controls */}
        <View style={styles.footerActions}>
          {order.status !== 'delivered' && order.status !== 'failed' && (
            <>
              <TouchableOpacity
                style={styles.primaryActionBtn}
                onPress={handleStartDelivery}
                activeOpacity={0.85}
              >
                <Compass size={18} color="#FFFFFF" />
                <Text style={styles.primaryActionBtnText}>
                  Start Live Navigation
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.secondaryActionBtn}
                onPress={() =>
                  router.push({
                    pathname: '/(delivery)/status-update',
                    params: { orderId: order.id },
                  })
                }
                activeOpacity={0.8}
              >
                <Text style={styles.secondaryActionBtnText}>
                  Update Delivery Milestones
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.failReportBtn}
                onPress={() =>
                  router.push({
                    pathname: '/(delivery)/failed-delivery',
                    params: { orderId: order.id },
                  })
                }
                activeOpacity={0.8}
              >
                <RotateCcw size={15} color="#DC2626" />
                <Text style={styles.failReportBtnText}>
                  Report Undelivered / Reschedule
                </Text>
              </TouchableOpacity>
            </>
          )}

          {order.status === 'delivered' && (
            <View style={styles.deliveredSummaryCard}>
              <CheckCircle2 size={24} color="#15803D" />
              <View style={{ flex: 1 }}>
                <Text style={styles.deliveredSummaryTitle}>Delivery Completed</Text>
                <Text style={styles.deliveredSummarySub}>
                  Package handed over at {order.deliveredAt}
                </Text>
              </View>
            </View>
          )}
        </View>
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
    width: 36,
    height: 36,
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
    fontSize: 16,
    color: '#0F172A',
  },
  orderNumberSub: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 12,
    color: '#00288E',
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: 40,
    gap: SPACING.md,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
    ...SHADOWS.level1,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconCircleBlue: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    backgroundColor: '#EEF2FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconCircleOrange: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    backgroundColor: '#FFF7ED',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconCircleYellow: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconCircleGreen: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    backgroundColor: '#DCFCE7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardSubTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 10,
    color: '#64748B',
    letterSpacing: 0.5,
  },
  cardMainTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 14,
    color: '#0F172A',
    marginTop: 2,
  },
  callIconBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    backgroundColor: '#EEF2FF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  addressBodyText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 13,
    color: '#334155',
    lineHeight: 18,
  },
  landmarkText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 12,
    color: '#D97706',
  },
  contactBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 8,
    borderRadius: RADIUS.sm,
    gap: 6,
  },
  contactBarLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 11,
    color: '#64748B',
  },
  contactBarValue: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: '#0F172A',
  },
  instructionBox: {
    backgroundColor: '#EFF6FF',
    padding: 10,
    borderRadius: RADIUS.md,
    borderLeftWidth: 3,
    borderLeftColor: '#00288E',
    gap: 2,
  },
  instructionHeading: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: '#00288E',
  },
  instructionText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: '#1E293B',
  },
  openMapsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 42,
    backgroundColor: '#EEF2FF',
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  openMapsBtnText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    color: '#00288E',
  },
  codAlertBox: {
    backgroundColor: '#FEF3C7',
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: '#FDE68A',
    gap: 4,
  },
  codAlertTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  codAlertTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: '#92400E',
    letterSpacing: 0.5,
  },
  codAmountBig: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 22,
    color: '#78350F',
    marginVertical: 2,
  },
  codAlertSub: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: '#92400E',
    lineHeight: 16,
  },
  prepaidSuccessBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    padding: 12,
    borderRadius: RADIUS.md,
    gap: 10,
  },
  prepaidSuccessTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#15803D',
  },
  prepaidSuccessSub: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: '#166534',
    marginTop: 2,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  itemRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  itemTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#0F172A',
  },
  itemVariant: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  itemSku: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 10,
    color: '#00288E',
    marginTop: 2,
  },
  itemQtyPriceCol: {
    alignItems: 'flex-end',
  },
  itemQty: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: '#64748B',
  },
  itemPrice: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#0F172A',
    marginTop: 2,
  },
  footerActions: {
    gap: 10,
    marginTop: 4,
  },
  primaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: '#FD761A',
    gap: 8,
    ...SHADOWS.level1,
  },
  primaryActionBtnText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  secondaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: '#00288E',
    gap: 8,
  },
  secondaryActionBtnText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#FFFFFF',
  },
  failReportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 40,
    borderRadius: RADIUS.md,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    gap: 6,
  },
  failReportBtnText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    color: '#DC2626',
  },
  deliveredSummaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    gap: 12,
  },
  deliveredSummaryTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 14,
    color: '#15803D',
  },
  deliveredSummarySub: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: '#166534',
    marginTop: 2,
  },
  notFoundContainer: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
    gap: 12,
  },
  notFoundTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 18,
    color: '#0F172A',
  },
  backBtnAction: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    backgroundColor: '#00288E',
  },
  backBtnActionText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#FFFFFF',
  },
});
