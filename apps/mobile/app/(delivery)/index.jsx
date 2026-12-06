import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Switch,
  Linking,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Truck,
  Bell,
  User,
  ShieldCheck,
  Package,
  MapPin,
  Phone,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  Compass,
  CheckCircle2,
  Clock,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { SHADOWS } from '../../src/constants/shadows';
import { Badge } from '../../src/components/Badge';
import { formatINR } from '../../src/utils/formatters';
import { useAuthStore } from '../../src/store/authStore';
import { useDeliveryStore } from '../../src/delivery/store/deliveryStore';
import { ScreenContainer } from '../../src/components/ScreenContainer';

export default function PartnerDashboardScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const {
    isOnline,
    toggleDuty,
    getActiveOrder,
    orders,
    earnings,
    refreshDashboard,
  } = useDeliveryStore();

  React.useEffect(() => {
    refreshDashboard?.();
  }, []);

  const activeOrder = getActiveOrder();
  const completedOrders = orders.filter((o) => o.status === 'delivered');
  const pendingOrders = orders.filter(
    (o) => o.status === 'assigned' || o.status === 'accepted' || o.status === 'in_transit'
  );

  const handleCallCustomer = (phone) => {
    Linking.openURL(`tel:${phone.replace(/\s+/g, '')}`);
  };

  return (
    <ScreenContainer backgroundColor="#FFFFFF" statusBarStyle="dark" edges={['top']}>
      <View style={styles.container}>
        {/* Top Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.headerIconBox}>
            <Truck size={20} color="#FFFFFF" />
          </View>
          <View>
            <View style={styles.brandRow}>
              <Text style={styles.brandTitle}>Bharat Luxe</Text>
              <View style={styles.partnerBadge}>
                <Text style={styles.partnerBadgeText}>PARTNER</Text>
              </View>
            </View>
            <Text style={styles.headerSub}>Fleet Logistics Hub</Text>
          </View>
        </View>

        <View style={styles.headerRight}>
          <TouchableOpacity
            style={[
              styles.dutyPill,
              isOnline ? styles.dutyPillOnline : styles.dutyPillOffline,
            ]}
            onPress={toggleDuty}
            activeOpacity={0.8}
          >
            <View
              style={[
                styles.dutyDot,
                isOnline ? styles.dutyDotOnline : styles.dutyDotOffline,
              ]}
            />
            <Text
              style={[
                styles.dutyText,
                isOnline ? styles.dutyTextOnline : styles.dutyTextOffline,
              ]}
            >
              {isOnline ? 'On-Duty' : 'Off-Duty'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.profileBtn}
            onPress={() => router.push('/(delivery)/profile')}
            activeOpacity={0.8}
          >
            <User size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Duty Control Card */}
        <View style={styles.card}>
          <View style={styles.dutyCardTopRow}>
            <View style={styles.dutyCardInfo}>
              <View style={styles.dutyStatusLine}>
                <View
                  style={[
                    styles.largePulseDot,
                    isOnline ? styles.pulseDotOnline : styles.pulseDotOffline,
                  ]}
                />
                <Text style={styles.dutyStatusHeading}>
                  Duty Status: {isOnline ? 'ONLINE' : 'OFFLINE'}
                </Text>
                {isOnline && (
                  <Badge label="Accepting Orders" variant="success" size="sm" />
                )}
              </View>
              <Text style={styles.hubLocationText}>
                Hub: {user?.hub || 'Assigned Delivery Hub'}
              </Text>
            </View>

            <Switch
              value={isOnline}
              onValueChange={toggleDuty}
              trackColor={{ false: '#CBD5E1', true: '#BFDBFE' }}
              thumbColor={isOnline ? '#1E40AF' : '#64748B'}
            />
          </View>

          <View style={styles.driverInfoBar}>
            <View style={styles.driverNameRow}>
              <Text style={styles.driverName}>{user?.name || 'Delivery Partner'}</Text>
              {user?.id ? (
                <View style={styles.driverIdTag}>
                  <Text style={styles.driverIdText}>#{user.id}</Text>
                </View>
              ) : null}
            </View>
            <View style={styles.verifiedRow}>
              <ShieldCheck size={14} color="#00563A" />
              <Text style={styles.verifiedText}>Verified Fleet Partner</Text>
            </View>
          </View>
        </View>

        {/* 3-Column Today's Summary Metrics */}
        <View style={styles.metricsRow}>
          {/* Today's Payout */}
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>TODAY'S PAYOUT</Text>
            <Text style={styles.metricValue}>
              {formatINR(earnings.todayPayout)}
            </Text>
            <View style={styles.bonusTag}>
              <Text style={styles.bonusTagText}>+₹{earnings.todayBonus} bonus</Text>
            </View>
          </View>

          {/* Deliveries Progress */}
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>DELIVERIES</Text>
            <Text style={styles.metricValue}>
              {completedOrders.length}{' '}
              <Text style={styles.metricSub}>/ {earnings.targetDeliveries}</Text>
            </Text>
            <View style={styles.progressBarBg}>
              <View
                style={[
                  styles.progressBarFill,
                  {
                    width: `${Math.min(
                      100,
                      Math.round(
                        (completedOrders.length / earnings.targetDeliveries) * 100
                      )
                    )}%`,
                  },
                ]}
              />
            </View>
            <Text style={styles.progressPctText}>
              {Math.round(
                (completedOrders.length / earnings.targetDeliveries) * 100
              )}
              % Complete
            </Text>
          </View>

          {/* Cash in Hand (COD) */}
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>CASH IN HAND</Text>
            <Text style={styles.metricValue} numberOfLines={1}>
              {formatINR(earnings.cashInHand)}
            </Text>
            <Text style={styles.cashLimitText}>Limit: ₹50K</Text>
            <Text style={styles.cashCapText}>63% safe cap</Text>
          </View>
        </View>

        {/* Urgent Priority Active Order Card */}
        {activeOrder ? (
          <View style={styles.urgentCard}>
            <View style={styles.urgentTopStripe} />

            <View style={styles.urgentHeader}>
              <View style={styles.urgentTagRow}>
                <AlertTriangle size={15} color="#D97706" />
                <Text style={styles.urgentTagText}>NEXT PRIORITY DELIVERY</Text>
              </View>
              <Text style={styles.orderNumberText}>{activeOrder.orderNumber}</Text>
            </View>

            <View style={styles.urgentBody}>
              <View style={styles.packageIconBox}>
                <Package size={24} color="#00288E" />
              </View>

              <View style={styles.urgentCustomerCol}>
                <Text style={styles.customerName}>{activeOrder.customerName}</Text>
                <View style={styles.addressLineRow}>
                  <MapPin size={14} color="#FD761A" />
                  <Text style={styles.addressLineText} numberOfLines={1}>
                    {activeOrder.deliveryAddress.addressLine2} •{' '}
                    <Text style={styles.distanceBold}>
                      {activeOrder.distanceKm} km away
                    </Text>
                  </Text>
                </View>

                <View style={styles.paymentMethodPillRow}>
                  {activeOrder.isCod ? (
                    <View style={styles.codPill}>
                      <Text style={styles.codPillText}>
                        Collect COD: {formatINR(activeOrder.codAmount)}
                      </Text>
                    </View>
                  ) : (
                    <View style={styles.prepaidPill}>
                      <Text style={styles.prepaidPillText}>
                        Prepaid • No Cash Collection
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.urgentActionsRow}>
              <TouchableOpacity
                style={styles.callCustomerBtn}
                onPress={() => handleCallCustomer(activeOrder.customerPhone)}
                activeOpacity={0.8}
              >
                <Phone size={16} color="#00288E" />
                <Text style={styles.callCustomerBtnText}>Call Customer</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.startDeliveryBtn}
                onPress={() =>
                  router.push({
                    pathname: '/(delivery)/navigation',
                    params: { orderId: activeOrder.id },
                  })
                }
                activeOpacity={0.85}
              >
                <Compass size={16} color="#FFFFFF" />
                <Text style={styles.startDeliveryBtnText}>Start Delivery</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.emptyTaskCard}>
            <CheckCircle2 size={32} color="#00563A" />
            <Text style={styles.emptyTaskTitle}>All Priority Orders Cleared</Text>
            <Text style={styles.emptyTaskSub}>
              Great work! Check the Orders tab to review incoming route manifests.
            </Text>
          </View>
        )}

        {/* Assigned Route Manifest Preview */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Today's Manifest Queue</Text>
          <TouchableOpacity onPress={() => router.push('/(delivery)/orders')}>
            <Text style={styles.viewAllLink}>View All ({pendingOrders.length})</Text>
          </TouchableOpacity>
        </View>

        {pendingOrders.slice(0, 3).map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.manifestCard}
            onPress={() =>
              router.push({
                pathname: '/(delivery)/orders/[id]',
                params: { id: item.id },
              })
            }
            activeOpacity={0.8}
          >
            <View style={styles.manifestLeft}>
              <View style={styles.manifestIconCircle}>
                <Clock size={16} color="#00288E" />
              </View>
              <View style={styles.manifestTextCol}>
                <Text style={styles.manifestCustomer}>{item.customerName}</Text>
                <Text style={styles.manifestAddress} numberOfLines={1}>
                  {item.deliveryAddress.addressLine1}, {item.deliveryAddress.city}
                </Text>
                <View style={styles.manifestMetaRow}>
                  <Text style={styles.manifestDistance}>
                    {item.distanceKm} km • {item.estimatedMinutes} mins
                  </Text>
                  <Text style={styles.manifestDot}>•</Text>
                  <Text style={styles.manifestPayment}>
                    {item.isCod ? `COD ${formatINR(item.codAmount)}` : 'Prepaid'}
                  </Text>
                </View>
              </View>
            </View>

            <ArrowRight size={18} color="#94A3B8" />
          </TouchableOpacity>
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
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerIconBox: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.md,
    backgroundColor: '#1E40AF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  brandTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 16,
    color: '#00288E',
  },
  partnerBadge: {
    backgroundColor: '#FD761A',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: RADIUS.full,
  },
  partnerBadgeText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 9,
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  headerSub: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 11,
    color: '#64748B',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dutyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  dutyPillOnline: {
    backgroundColor: '#DCFCE7',
  },
  dutyPillOffline: {
    backgroundColor: '#F1F5F9',
  },
  dutyDot: {
    width: 8,
    height: 8,
    borderRadius: RADIUS.full,
  },
  dutyDotOnline: {
    backgroundColor: '#16A34A',
  },
  dutyDotOffline: {
    backgroundColor: '#94A3B8',
  },
  dutyText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
  },
  dutyTextOnline: {
    color: '#15803D',
  },
  dutyTextOffline: {
    color: '#64748B',
  },
  profileBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    backgroundColor: '#00288E',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: 30,
    gap: SPACING.md,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.level1,
  },
  dutyCardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dutyCardInfo: {
    flex: 1,
  },
  dutyStatusLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  largePulseDot: {
    width: 10,
    height: 10,
    borderRadius: RADIUS.full,
  },
  pulseDotOnline: {
    backgroundColor: '#16A34A',
  },
  pulseDotOffline: {
    backgroundColor: '#94A3B8',
  },
  dutyStatusHeading: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#0F172A',
  },
  hubLocationText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
  },
  driverInfoBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.md,
    marginTop: 12,
  },
  driverNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  driverName: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#0F172A',
  },
  driverIdTag: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: RADIUS.sm,
  },
  driverIdText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 10,
    color: '#475569',
  },
  verifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  verifiedText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: '#00563A',
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  metricCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'space-between',
    ...SHADOWS.level1,
  },
  metricLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 9,
    color: '#64748B',
    letterSpacing: 0.5,
  },
  metricValue: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 17,
    color: '#0F172A',
    marginVertical: 4,
  },
  metricSub: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: '#64748B',
  },
  bonusTag: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
    alignSelf: 'flex-start',
  },
  bonusTagText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 9,
    color: '#15803D',
  },
  progressBarBg: {
    height: 4,
    backgroundColor: '#E2E8F0',
    borderRadius: RADIUS.full,
    overflow: 'hidden',
    marginTop: 4,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#1E40AF',
  },
  progressPctText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 9,
    color: '#64748B',
    marginTop: 2,
  },
  cashLimitText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 9,
    color: '#B45309',
  },
  cashCapText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 9,
    color: '#64748B',
  },
  urgentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    position: 'relative',
    ...SHADOWS.level2,
  },
  urgentTopStripe: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: '#FD761A',
  },
  urgentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  urgentTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  urgentTagText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: '#D97706',
    letterSpacing: 0.5,
  },
  orderNumberText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 11,
    color: '#64748B',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
  },
  urgentBody: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  packageIconBox: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  urgentCustomerCol: {
    flex: 1,
  },
  customerName: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 16,
    color: '#0F172A',
  },
  addressLineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  addressLineText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: '#64748B',
  },
  distanceBold: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: '#0F172A',
  },
  paymentMethodPillRow: {
    marginTop: 8,
  },
  codPill: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    alignSelf: 'flex-start',
  },
  codPillText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: '#B45309',
  },
  prepaidPill: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    alignSelf: 'flex-start',
  },
  prepaidPillText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: '#15803D',
  },
  urgentActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: SPACING.md,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  callCustomerBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: '#C7D2FE',
    gap: 6,
  },
  callCustomerBtnText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#00288E',
  },
  startDeliveryBtn: {
    flex: 1.4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: '#FD761A',
    gap: 6,
    ...SHADOWS.level1,
  },
  startDeliveryBtnText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#FFFFFF',
  },
  emptyTaskCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 6,
  },
  emptyTaskTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 16,
    color: '#0F172A',
  },
  emptyTaskSub: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  sectionTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 15,
    color: '#0F172A',
  },
  viewAllLink: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    color: '#00288E',
  },
  manifestCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  manifestLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  manifestIconCircle: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.sm,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  manifestTextCol: {
    flex: 1,
  },
  manifestCustomer: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#0F172A',
  },
  manifestAddress: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  manifestMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  manifestDistance: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 10,
    color: '#00288E',
  },
  manifestDot: {
    fontSize: 10,
    color: '#94A3B8',
  },
  manifestPayment: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 10,
    color: '#475569',
  },
});
