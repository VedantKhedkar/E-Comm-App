import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Platform,
  ScrollView,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ArrowLeft,
  Navigation,
  Compass,
  MapPin,
  Phone,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Truck,
  Building,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { SHADOWS } from '../../src/constants/shadows';
import { formatINR } from '../../src/utils/formatters';
import { useDeliveryStore } from '../../src/delivery/store/deliveryStore';
import { ScreenContainer } from '../../src/components/ScreenContainer';

export default function DeliveryNavigationScreen() {
  const router = useRouter();
  const { orderId } = useLocalSearchParams();
  const { getOrderById, updateDeliveryStep } = useDeliveryStore();

  const order = getOrderById(orderId) || useDeliveryStore.getState().getActiveOrder();

  if (!order) {
    return (
      <ScreenContainer backgroundColor="#F8FAFC" statusBarStyle="dark" edges={['top', 'bottom']}>
        <View style={styles.errorContainer}>
          <AlertCircle size={40} color="#DC2626" />
          <Text style={styles.errorTitle}>No Active Delivery Route Selected</Text>
          <TouchableOpacity
            style={styles.backBtnAction}
            onPress={() => router.replace('/(delivery)')}
          >
            <Text style={styles.backBtnActionText}>Back to Dashboard</Text>
          </TouchableOpacity>
        </View>
      </ScreenContainer>
    );
  }

  const handleCall = (phoneNumber) => {
    Linking.openURL(`tel:${phoneNumber.replace(/\s+/g, '')}`);
  };

  const handleOpenExternalMaps = () => {
    const lat = order.deliveryAddress.coordinates?.latitude || 19.0553;
    const lng = order.deliveryAddress.coordinates?.longitude || 72.8315;
    const label = encodeURIComponent(`${order.customerName} - ${order.deliveryAddress.addressLine1}`);
    const url =
      Platform.OS === 'ios'
        ? `maps:0,0?q=${label}@${lat},${lng}`
        : `geo:${lat},${lng}?q=${lat},${lng}(${label})`;

    Linking.canOpenURL(url).then((supported) => {
      if (supported) {
        Linking.openURL(url);
      } else {
        const browserUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
        Linking.openURL(browserUrl);
      }
    });
  };

  const handleArrivedAtLocation = () => {
    updateDeliveryStep(order.id, 3); // Reached Doorstep
    router.push({
      pathname: '/(delivery)/status-update',
      params: { orderId: order.id },
    });
  };

  return (
    <ScreenContainer backgroundColor="#00288E" statusBarStyle="light" edges={['top', 'bottom']}>
      <View style={styles.container}>
        {/* Top Navigation Instruction Banner */}
      <View style={styles.turnByTurnHeader}>
        <View style={styles.turnIconBox}>
          <Navigation size={28} color="#FFFFFF" style={{ transform: [{ rotate: '45deg' }] }} />
        </View>

        <View style={styles.turnTextCol}>
          <Text style={styles.turnDistance}>In 250 meters</Text>
          <Text style={styles.turnInstruction}>
            Turn Left onto Perry Cross Road
          </Text>
          <Text style={styles.turnSub}>
            Destination on right, near Mehboob Studio
          </Text>
        </View>

        <TouchableOpacity
          style={styles.headerBackBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <ArrowLeft size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Route Status Summary Pill */}
        <View style={styles.routeSummaryStrip}>
          <View style={styles.routeSummaryItem}>
            <Text style={styles.summaryLabel}>DISTANCE</Text>
            <Text style={styles.summaryValue}>{order.distanceKm} km</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.routeSummaryItem}>
            <Text style={styles.summaryLabel}>ESTIMATED TIME</Text>
            <Text style={styles.summaryValue}>{order.estimatedMinutes} mins</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.routeSummaryItem}>
            <Text style={styles.summaryLabel}>SPEED</Text>
            <Text style={styles.summaryValue}>28 km/h</Text>
          </View>
        </View>

        {/* Map Simulation Graphic Box */}
        <View style={styles.mapGraphicCard}>
          <View style={styles.mapMockBackground}>
            {/* Visual Road Lines Simulation */}
            <View style={styles.roadHorizontal} />
            <View style={styles.roadVertical} />
            <View style={styles.routePolyline} />

            {/* Rider Location Marker */}
            <View style={styles.riderPin}>
              <Truck size={14} color="#FFFFFF" />
            </View>

            {/* Destination Marker */}
            <View style={styles.destPin}>
              <MapPin size={16} color="#FFFFFF" />
            </View>

            <View style={styles.destInfoOverlay}>
              <Text style={styles.destOverlayTitle}>{order.customerName}</Text>
              <Text style={styles.destOverlayAddress} numberOfLines={1}>
                {order.deliveryAddress.addressLine1}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.externalMapsAction}
            onPress={handleOpenExternalMaps}
            activeOpacity={0.8}
          >
            <ExternalLink size={16} color="#00288E" />
            <Text style={styles.externalMapsActionText}>
              Launch Turn-by-Turn in Google Maps / Waze
            </Text>
          </TouchableOpacity>
        </View>

        {/* Dispatch Order Context Card */}
        <View style={styles.contextCard}>
          <View style={styles.contextHeader}>
            <View>
              <Text style={styles.contextOrderNumber}>{order.orderNumber}</Text>
              <Text style={styles.contextCustomerName}>{order.customerName}</Text>
            </View>
            <View style={order.isCod ? styles.codPill : styles.prepaidPill}>
              <Text style={order.isCod ? styles.codPillText : styles.prepaidPillText}>
                {order.isCod ? `COD: ${formatINR(order.codAmount)}` : 'Prepaid Online'}
              </Text>
            </View>
          </View>

          <Text style={styles.contextAddress}>
            {order.deliveryAddress.addressLine1}, {order.deliveryAddress.addressLine2}
          </Text>
          {order.deliveryAddress.landmark && (
            <Text style={styles.contextLandmark}>
              Landmark: {order.deliveryAddress.landmark}
            </Text>
          )}

          {/* Quick Contact Buttons */}
          <View style={styles.contactsRow}>
            <TouchableOpacity
              style={styles.contactBtn}
              onPress={() => handleCall(order.customerPhone)}
              activeOpacity={0.8}
            >
              <Phone size={16} color="#00288E" />
              <Text style={styles.contactBtnText}>Call Customer</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.contactBtn}
              onPress={() => handleCall(order.pickupHub.phone)}
              activeOpacity={0.8}
            >
              <Building size={16} color="#475569" />
              <Text style={styles.contactBtnSubText}>Call Hub</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Bottom Milestone Action */}
        <TouchableOpacity
          style={styles.arrivedBtn}
          onPress={handleArrivedAtLocation}
          activeOpacity={0.85}
        >
          <CheckCircle2 size={18} color="#FFFFFF" />
          <Text style={styles.arrivedBtnText}>
            I Have Arrived at Doorstep Location
          </Text>
        </TouchableOpacity>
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
  turnByTurnHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#00288E',
    paddingTop: SPACING.md,
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.md,
    gap: 12,
  },
  turnIconBox: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: '#1E40AF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  turnTextCol: {
    flex: 1,
  },
  turnDistance: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    color: '#93C5FD',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  turnInstruction: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 16,
    color: '#FFFFFF',
    marginTop: 2,
  },
  turnSub: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: '#BFDBFE',
    marginTop: 2,
  },
  headerBackBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: 40,
    gap: SPACING.md,
  },
  routeSummaryStrip: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    ...SHADOWS.level1,
  },
  routeSummaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 9,
    color: '#64748B',
    letterSpacing: 0.5,
  },
  summaryValue: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 16,
    color: '#0F172A',
    marginTop: 2,
  },
  summaryDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#E2E8F0',
  },
  mapGraphicCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    ...SHADOWS.level2,
  },
  mapMockBackground: {
    height: 220,
    backgroundColor: '#E2E8F0',
    position: 'relative',
    overflow: 'hidden',
  },
  roadHorizontal: {
    position: 'absolute',
    top: 90,
    left: 0,
    right: 0,
    height: 36,
    backgroundColor: '#CBD5E1',
    borderTopWidth: 2,
    borderBottomWidth: 2,
    borderColor: '#94A3B8',
  },
  roadVertical: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 120,
    width: 36,
    backgroundColor: '#CBD5E1',
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderColor: '#94A3B8',
  },
  routePolyline: {
    position: 'absolute',
    top: 105,
    left: 50,
    width: 220,
    height: 6,
    backgroundColor: '#2563EB',
    borderRadius: 3,
  },
  riderPin: {
    position: 'absolute',
    top: 98,
    left: 45,
    width: 28,
    height: 28,
    borderRadius: RADIUS.full,
    backgroundColor: '#1E40AF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  destPin: {
    position: 'absolute',
    top: 94,
    left: 250,
    width: 32,
    height: 32,
    borderRadius: RADIUS.full,
    backgroundColor: '#FD761A',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  destInfoOverlay: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    right: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    borderRadius: RADIUS.md,
    padding: 8,
  },
  destOverlayTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    color: '#FFFFFF',
  },
  destOverlayAddress: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 10,
    color: '#CBD5E1',
    marginTop: 2,
  },
  externalMapsAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    backgroundColor: '#EEF2FF',
  },
  externalMapsActionText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    color: '#00288E',
  },
  contextCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
    ...SHADOWS.level1,
  },
  contextHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  contextOrderNumber: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    color: '#00288E',
  },
  contextCustomerName: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 16,
    color: '#0F172A',
    marginTop: 2,
  },
  codPill: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  codPillText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: '#92400E',
  },
  prepaidPill: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  prepaidPillText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: '#15803D',
  },
  contextAddress: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 13,
    color: '#334155',
    lineHeight: 18,
  },
  contextLandmark: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 12,
    color: '#D97706',
  },
  contactsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  contactBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 42,
    borderRadius: RADIUS.md,
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: '#C7D2FE',
    gap: 6,
  },
  contactBtnText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    color: '#00288E',
  },
  contactBtnSubText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 12,
    color: '#475569',
  },
  arrivedBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 50,
    borderRadius: RADIUS.md,
    backgroundColor: '#FD761A',
    gap: 8,
    ...SHADOWS.level2,
  },
  arrivedBtnText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  errorContainer: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
    gap: 12,
  },
  errorTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 16,
    color: '#0F172A',
  },
  backBtnAction: {
    backgroundColor: '#00288E',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
  },
  backBtnActionText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#FFFFFF',
  },
});
