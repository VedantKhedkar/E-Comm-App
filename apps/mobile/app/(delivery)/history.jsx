import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  CheckCircle2,
  Calendar,
  Banknote,
  Building,
  Package,
  MapPin,
  Clock,
  ShieldCheck,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { SHADOWS } from '../../src/constants/shadows';
import { formatINR } from '../../src/utils/formatters';
import { useDeliveryStore } from '../../src/delivery/store/deliveryStore';
import { ScreenContainer } from '../../src/components/ScreenContainer';

export default function DeliveriesHistoryScreen() {
  const router = useRouter();
  const { orders, earnings } = useDeliveryStore();

  const [dateFilter, setDateFilter] = useState('today'); // 'today' | 'week' | 'month'

  const deliveredOrders = orders.filter((o) => o.status === 'delivered');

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
          <Text style={styles.headerTitle}>Deliveries History</Text>
          <Text style={styles.headerSubtitle}>
            Completed Dispatches & COD Reconciliation
          </Text>
        </View>
      </View>

      {/* Date Filter Chips */}
      <View style={styles.filterStrip}>
        <TouchableOpacity
          style={[
            styles.filterChip,
            dateFilter === 'today' && styles.filterChipActive,
          ]}
          onPress={() => setDateFilter('today')}
        >
          <Text
            style={[
              styles.filterChipText,
              dateFilter === 'today' && styles.filterChipTextActive,
            ]}
          >
            Today ({deliveredOrders.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterChip,
            dateFilter === 'week' && styles.filterChipActive,
          ]}
          onPress={() => setDateFilter('week')}
        >
          <Text
            style={[
              styles.filterChipText,
              dateFilter === 'week' && styles.filterChipTextActive,
            ]}
          >
            This Week (38)
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterChip,
            dateFilter === 'month' && styles.filterChipActive,
          ]}
          onPress={() => setDateFilter('month')}
        >
          <Text
            style={[
              styles.filterChipText,
              dateFilter === 'month' && styles.filterChipTextActive,
            ]}
          >
            Past Month (142)
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* COD Reconciliation Banner */}
        <View style={styles.reconciliationCard}>
          <View style={styles.reconciliationTop}>
            <Banknote size={20} color="#B45309" />
            <Text style={styles.reconciliationTitle}>
              SHIFT CASH RECONCILIATION
            </Text>
          </View>
          <Text style={styles.reconciliationAmount}>
            {formatINR(earnings.cashInHand)} Cash In Hand
          </Text>
          <Text style={styles.reconciliationSub}>
            Please deposit collected cash at your assigned hub cashier counter at end of shift (before 08:00 PM).
          </Text>
          <View style={styles.pendingBadge}>
            <Text style={styles.pendingBadgeText}>
              Status: Pending Physical Cash Deposit
            </Text>
          </View>
        </View>

        {/* Completed Deliveries List */}
        <Text style={styles.listSectionTitle}>DELIVERED PACKAGES</Text>

        {deliveredOrders.map((item) => (
          <View key={item.id} style={styles.historyCard}>
            <View style={styles.cardTopRow}>
              <View>
                <Text style={styles.orderNumber}>{item.orderNumber}</Text>
                <Text style={styles.customerName}>{item.customerName}</Text>
              </View>
              <View style={styles.deliveredPill}>
                <CheckCircle2 size={13} color="#15803D" />
                <Text style={styles.deliveredPillText}>Delivered</Text>
              </View>
            </View>

            <View style={styles.addressLine}>
              <MapPin size={14} color="#64748B" />
              <Text style={styles.addressText} numberOfLines={1}>
                {item.deliveryAddress.addressLine1}, {item.deliveryAddress.city}
              </Text>
            </View>

            <View style={styles.metaRow}>
              <View style={styles.timeTag}>
                <Clock size={12} color="#00288E" />
                <Text style={styles.timeText}>{item.deliveredAt}</Text>
              </View>

              <Text style={styles.paymentTag}>
                {item.isCod
                  ? `COD Collected: ${formatINR(item.codAmount)}`
                  : 'Prepaid Verified'}
              </Text>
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
  headerSubtitle: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: '#64748B',
  },
  filterStrip: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    backgroundColor: '#F1F5F9',
  },
  filterChipActive: {
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: '#00288E',
  },
  filterChipText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 12,
    color: '#64748B',
  },
  filterChipTextActive: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: '#00288E',
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: 40,
    gap: SPACING.md,
  },
  reconciliationCard: {
    backgroundColor: '#FEF3C7',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#FDE68A',
    gap: 6,
    ...SHADOWS.level1,
  },
  reconciliationTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  reconciliationTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: '#92400E',
    letterSpacing: 0.5,
  },
  reconciliationAmount: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 20,
    color: '#78350F',
  },
  reconciliationSub: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: '#92400E',
    lineHeight: 16,
  },
  pendingBadge: {
    backgroundColor: '#FDE68A',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  pendingBadgeText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 10,
    color: '#78350F',
  },
  listSectionTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: '#64748B',
    letterSpacing: 0.5,
    marginTop: 4,
  },
  historyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
    ...SHADOWS.level1,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  orderNumber: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    color: '#00288E',
  },
  customerName: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 14,
    color: '#0F172A',
    marginTop: 2,
  },
  deliveredPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  deliveredPillText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 10,
    color: '#15803D',
  },
  addressLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  addressText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: '#64748B',
    flex: 1,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  timeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timeText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 11,
    color: '#334155',
  },
  paymentTag: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: '#00288E',
  },
});
