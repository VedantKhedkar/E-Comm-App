import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  IndianRupee,
  TrendingUp,
  Banknote,
  Building,
  CheckCircle2,
  Calendar,
  Clock,
  ArrowUpRight,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { SHADOWS } from '../../src/constants/shadows';
import { formatINR } from '../../src/utils/formatters';
import { useDeliveryStore } from '../../src/delivery/store/deliveryStore';
import { ScreenContainer } from '../../src/components/ScreenContainer';

export default function PartnerEarningsScreen() {
  const router = useRouter();
  const { earnings, orders } = useDeliveryStore();

  const deliveredCount = orders.filter((o) => o.status === 'delivered').length;

  return (
    <ScreenContainer backgroundColor="#FFFFFF" statusBarStyle="dark" edges={['top']}>
      <View style={styles.container}>
        {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Earnings & Payouts</Text>
          <Text style={styles.headerSubtitle}>
            Driver Settlement Ledger • Bharat Logistics
          </Text>
        </View>
        <TouchableOpacity
          style={styles.historyBtn}
          onPress={() => router.push('/(delivery)/history')}
        >
          <Text style={styles.historyBtnText}>Shift History</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Weekly Payout Hero Card */}
        <View style={styles.heroCard}>
          <Text style={styles.heroLabel}>THIS WEEK'S EARNINGS</Text>
          <Text style={styles.heroAmount}>{formatINR(earnings.weeklyPayout)}</Text>

          <View style={styles.settlementStrip}>
            <Building size={16} color="#93C5FD" />
            <Text style={styles.settlementText}>
              Next Settlement: Tuesday direct NEFT to SBI A/c •••• 8812
            </Text>
          </View>
        </View>

        {/* Today's Payout Breakdown */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.iconCircleBlue}>
              <TrendingUp size={18} color="#00288E" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardHeaderTitle}>Today's Earnings Breakdown</Text>
              <Text style={styles.cardHeaderSub}>
                Based on {deliveredCount} verified package deliveries
              </Text>
            </View>
            <Text style={styles.todayTotalText}>
              {formatINR(earnings.todayPayout)}
            </Text>
          </View>

          <View style={styles.breakdownRows}>
            <View style={styles.breakdownLine}>
              <Text style={styles.breakdownLabel}>
                Base Dropoff Pay ({deliveredCount} x ₹120)
              </Text>
              <Text style={styles.breakdownVal}>
                {formatINR(deliveredCount * 120)}
              </Text>
            </View>

            <View style={styles.breakdownLine}>
              <Text style={styles.breakdownLabel}>Distance Allowance</Text>
              <Text style={styles.breakdownVal}>₹240</Text>
            </View>

            <View style={styles.breakdownLine}>
              <Text style={styles.breakdownLabel}>
                Peak Hours & Quality Incentive
              </Text>
              <Text style={styles.breakdownValPositive}>
                +₹{earnings.todayBonus}
              </Text>
            </View>

            <View style={[styles.breakdownLine, styles.totalLine]}>
              <Text style={styles.totalLabel}>Gross Today's Payout</Text>
              <Text style={styles.totalVal}>
                {formatINR(earnings.todayPayout)}
              </Text>
            </View>
          </View>
        </View>

        {/* COD Cash Flow & Reconciliation */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.iconCircleYellow}>
              <Banknote size={18} color="#B45309" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardHeaderTitle}>COD Float & Reconciliation</Text>
              <Text style={styles.cardHeaderSub}>
                Physical cash collected from patrons
              </Text>
            </View>
          </View>

          <View style={styles.codBox}>
            <View style={styles.codRow}>
              <Text style={styles.codLabel}>Cash In Hand:</Text>
              <Text style={styles.codValue}>
                {formatINR(earnings.cashInHand)}
              </Text>
            </View>
            <View style={styles.codRow}>
              <Text style={styles.codLabel}>Cash Float Limit:</Text>
              <Text style={styles.codLimit}>
                {formatINR(earnings.cashLimit)}
              </Text>
            </View>
            <View style={styles.codRow}>
              <Text style={styles.codLabel}>Remaining Safe Capacity:</Text>
              <Text style={styles.codRemaining}>
                {formatINR(earnings.cashLimit - earnings.cashInHand)}
              </Text>
            </View>
          </View>

          <View style={styles.depositNotice}>
            <ShieldCheck size={16} color="#00563A" />
            <Text style={styles.depositNoticeText}>
              Deposit collected cash at your assigned hub counter daily before 08:00 PM for shift sign-off.
            </Text>
          </View>
        </View>

        {/* Settlement History */}
        <View style={styles.card}>
          <Text style={styles.cardHeaderTitle}>Recent Weekly Settlements</Text>

          <View style={styles.settlementItem}>
            <View>
              <Text style={styles.settlementDate}>04 Nov - 10 Nov 2026</Text>
              <Text style={styles.settlementUtr}>NEFT UTR: SBIN24910482910</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.settlementAmount}>₹14,280</Text>
              <View style={styles.settledBadge}>
                <Text style={styles.settledBadgeText}>Settled</Text>
              </View>
            </View>
          </View>

          <View style={[styles.settlementItem, { borderBottomWidth: 0 }]}>
            <View>
              <Text style={styles.settlementDate}>28 Oct - 03 Nov 2026</Text>
              <Text style={styles.settlementUtr}>NEFT UTR: SBIN24810091823</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.settlementAmount}>₹13,650</Text>
              <View style={styles.settledBadge}>
                <Text style={styles.settledBadgeText}>Settled</Text>
              </View>
            </View>
          </View>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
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
  },
  historyBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    backgroundColor: '#EEF2FF',
  },
  historyBtnText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: '#00288E',
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: 40,
    gap: SPACING.md,
  },
  heroCard: {
    backgroundColor: '#00288E',
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    gap: 8,
    ...SHADOWS.level2,
  },
  heroLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: '#93C5FD',
    letterSpacing: 0.5,
  },
  heroAmount: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 32,
    color: '#FFFFFF',
  },
  settlementStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.md,
    marginTop: 4,
  },
  settlementText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 11,
    color: '#E0E7FF',
    flex: 1,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 12,
    ...SHADOWS.level1,
  },
  cardHeaderRow: {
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
  iconCircleYellow: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardHeaderTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 14,
    color: '#0F172A',
  },
  cardHeaderSub: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: '#64748B',
  },
  todayTotalText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 16,
    color: '#00288E',
  },
  breakdownRows: {
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 8,
  },
  breakdownLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  breakdownLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: '#475569',
  },
  breakdownVal: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 12,
    color: '#0F172A',
  },
  breakdownValPositive: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    color: '#15803D',
  },
  totalLine: {
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingTop: 8,
    marginTop: 4,
  },
  totalLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#0F172A',
  },
  totalVal: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 15,
    color: '#00288E',
  },
  codBox: {
    backgroundColor: '#FFFBEB',
    borderRadius: RADIUS.md,
    padding: 10,
    borderWidth: 1,
    borderColor: '#FDE68A',
    gap: 6,
  },
  codRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  codLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 12,
    color: '#78350F',
  },
  codValue: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 14,
    color: '#B45309',
  },
  codLimit: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 12,
    color: '#78350F',
  },
  codRemaining: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    color: '#15803D',
  },
  depositNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F8FAFC',
    padding: 8,
    borderRadius: RADIUS.sm,
  },
  depositNoticeText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: '#334155',
    flex: 1,
  },
  settlementItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  settlementDate: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#0F172A',
  },
  settlementUtr: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 10,
    color: '#64748B',
    marginTop: 2,
  },
  settlementAmount: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 14,
    color: '#0F172A',
  },
  settledBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
    marginTop: 2,
  },
  settledBadgeText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 9,
    color: '#15803D',
  },
});
