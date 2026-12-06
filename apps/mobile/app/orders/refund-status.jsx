import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  Clipboard,
  Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  ArrowLeft,
  CheckCircle2,
  Check,
  Copy,
  Building2,
  Package,
  Headphones,
  ShoppingBag,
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

const REFUND_STAGES = [
  {
    title: 'Return Requested',
    date: '15 Nov 2026, 10:30 AM',
    desc: 'Return registered with Bharat Central Hub.',
    completed: true,
  },
  {
    title: 'Doorstep Pickup Completed',
    date: '15 Nov 2026, 02:45 PM',
    desc: 'Doorstep inspection passed by logistics partner.',
    completed: true,
  },
  {
    title: 'Received at Central Hub',
    date: '15 Nov 2026, 06:15 PM',
    desc: 'Physical item logged in central warehouse.',
    completed: true,
  },
  {
    title: 'Artisanal Inspection Approved',
    date: '16 Nov 2026, 09:00 AM',
    desc: '100% handloom authenticity & condition verified.',
    completed: true,
  },
  {
    title: 'Refund Credited to Bank Account',
    date: '16 Nov 2026, 11:20 AM',
    desc: 'Instant IMPS transfer cleared to source VPA.',
    completed: true,
    current: true,
  },
];

export default function RefundStatusScreen() {
  const router = useRouter();
  const { orderId, refundAmount } = useLocalSearchParams();
  const [copied, setCopied] = useState(false);

  const rrnNumber = '429104829103';
  const amount = parseInt(refundAmount, 10) || 14499;

  const handleCopyRrn = () => {
    Clipboard.setString(rrnNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
          <Text style={styles.headerTitle}>Refund Status</Text>
          <Text style={styles.headerSub}>Order #{orderId || 'BHR-84920'}</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Status Ribbon */}
        <View style={styles.ribbonRow}>
          <View style={styles.liveDotRow}>
            <View style={styles.pulsingDot} />
            <Text style={styles.ribbonText}>Settled & Reconciled</Text>
          </View>
          <Text style={styles.retBadge}>#RET-49102-IN</Text>
        </View>

        {/* Hero Success Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <View style={styles.checkWrap}>
              <CheckCircle2 size={24} color={COLORS.tertiaryFixed} />
            </View>
            <View style={styles.heroMeta}>
              <Text style={styles.heroSubhead}>INSTANT IMPS TRANSFER</Text>
              <Text style={styles.heroHeading}>Refund Processed Successfully</Text>
            </View>
          </View>

          {/* Amount Box */}
          <View style={styles.amountBox}>
            <Text style={styles.amountLabel}>CREDITED AMOUNT</Text>
            <View style={styles.amountRow}>
              <Text style={styles.amountValue}>{formatINR(amount)}</Text>
              <View style={styles.refundedPill}>
                <Text style={styles.refundedPillText}>100% Refunded</Text>
              </View>
            </View>
          </View>

          {/* Credited Details Grid */}
          <View style={styles.detailsGrid}>
            <View style={styles.gridBox}>
              <Text style={styles.gridBoxLabel}>Credited To</Text>
              <View style={styles.bankRow}>
                <Building2 size={16} color={COLORS.onTertiary} />
                <Text style={styles.bankName}>HDFC •••• 4821</Text>
              </View>
              <Text style={styles.gridBoxSub}>UPI / IMPS Gateway</Text>
            </View>

            <View style={styles.gridBox}>
              <Text style={styles.gridBoxLabel}>Bank Reference (RRN)</Text>
              <View style={styles.rrnRow}>
                <Text style={styles.rrnText}>{rrnNumber}</Text>
                <TouchableOpacity onPress={handleCopyRrn} style={styles.copyBtn}>
                  {copied ? (
                    <Check size={14} color={COLORS.tertiaryFixed} />
                  ) : (
                    <Copy size={14} color={COLORS.onTertiary} />
                  )}
                </TouchableOpacity>
              </View>
              <Text style={styles.gridBoxSub}>16 Nov 2026, 11:20 AM</Text>
            </View>
          </View>
        </View>

        {/* Returned Item Card */}
        <View style={styles.itemCard}>
          <View style={styles.itemHeader}>
            <Text style={styles.itemHeading}>Returned Article</Text>
            <Badge label="Inspection Passed" variant="success" size="sm" />
          </View>

          <View style={styles.itemRow}>
            <Image
              source={{
                uri: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500&q=80',
              }}
              style={styles.itemThumb}
            />
            <View style={styles.itemInfo}>
              <Text style={styles.itemTitle}>
                Pure Katan Silk Banarasi Saree
              </Text>
              <Text style={styles.itemMeta}>Qty: 1 • {formatINR(amount)}</Text>
              <Text style={styles.itemReason}>
                Reason: Color differs slightly from studio photos
              </Text>
            </View>
          </View>
        </View>

        {/* Refund Journey Timeline */}
        <View style={styles.timelineCard}>
          <View style={styles.timelineHeader}>
            <Text style={styles.timelineHeading}>Refund Journey</Text>
            <Text style={styles.timelineProgress}>5 of 5 Complete</Text>
          </View>

          <View style={styles.timelineList}>
            {REFUND_STAGES.map((stg, idx) => {
              const isLast = idx === REFUND_STAGES.length - 1;
              return (
                <View key={idx} style={styles.timelineStep}>
                  <View style={styles.stepTrack}>
                    <View style={styles.stepDot}>
                      <Check size={12} color={COLORS.onTertiary} />
                    </View>
                    {!isLast ? <View style={styles.stepLine} /> : null}
                  </View>
                  <View style={styles.stepContent}>
                    <View style={styles.stepTitleRow}>
                      <Text style={styles.stepTitle}>{stg.title}</Text>
                      <Text style={styles.stepDate}>{stg.date}</Text>
                    </View>
                    <Text style={styles.stepDesc}>{stg.desc}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actionCol}>
          <Button
            title="Continue Shopping"
            variant="primary"
            size="md"
            onPress={() => router.replace('/(tabs)')}
            leftIcon={<ShoppingBag size={18} color={COLORS.onPrimary} />}
          />
          <View style={{ height: SPACING.sm }} />
          <Button
            title="Need Help? Contact Support"
            variant="outline"
            size="md"
            onPress={() => router.push('/account/support')}
            leftIcon={<Headphones size={18} color={COLORS.primary} />}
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
    paddingBottom: 40,
  },
  ribbonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  liveDotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pulsingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.tertiary,
  },
  ribbonText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  retBadge: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.primary,
    backgroundColor: COLORS.primaryFixed,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
    fontWeight: '700',
  },
  heroCard: {
    backgroundColor: COLORS.tertiary,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.level2,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  checkWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.tertiaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroMeta: {
    flex: 1,
  },
  heroSubhead: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.tertiaryFixed,
    fontWeight: '700',
    fontSize: 10,
    letterSpacing: 0.5,
  },
  heroHeading: {
    ...TYPOGRAPHY.headlineSm,
    color: COLORS.onTertiary,
    fontSize: 18,
    fontWeight: '700',
    marginTop: 2,
  },
  amountBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: RADIUS.md,
    padding: SPACING.sm + 2,
    marginBottom: SPACING.sm,
  },
  amountLabel: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.tertiaryFixed,
    fontSize: 10,
    letterSpacing: 0.5,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: SPACING.sm,
    marginTop: 2,
  },
  amountValue: {
    ...TYPOGRAPHY.displayLg,
    color: COLORS.onTertiary,
    fontSize: 28,
    fontWeight: '800',
  },
  refundedPill: {
    backgroundColor: COLORS.tertiaryContainer,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  refundedPillText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.tertiaryFixed,
    fontWeight: '700',
  },
  detailsGrid: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  gridBox: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
  },
  gridBoxLabel: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.tertiaryFixed,
    fontSize: 10,
  },
  bankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  bankName: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.onTertiary,
    fontWeight: '700',
  },
  rrnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  rrnText: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.onTertiary,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontWeight: '700',
    fontSize: 12,
  },
  copyBtn: {
    padding: 2,
  },
  gridBoxSub: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.tertiaryFixed,
    fontSize: 9,
    marginTop: 2,
  },
  itemCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOWS.level1,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  itemHeading: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemThumb: {
    width: 56,
    height: 68,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceContainerLow,
    marginRight: SPACING.sm + 2,
  },
  itemInfo: {
    flex: 1,
  },
  itemTitle: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  itemMeta: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  itemReason: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.primary,
    marginTop: 4,
  },
  timelineCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOWS.level1,
  },
  timelineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  timelineHeading: {
    ...TYPOGRAPHY.headlineSm,
    color: COLORS.textPrimary,
    fontSize: 16,
  },
  timelineProgress: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.tertiary,
    fontWeight: '700',
  },
  timelineList: {
    paddingLeft: SPACING.xs,
  },
  timelineStep: {
    flexDirection: 'row',
    minHeight: 52,
  },
  stepTrack: {
    alignItems: 'center',
    width: 24,
    marginRight: SPACING.sm,
  },
  stepDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.tertiary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepLine: {
    flex: 1,
    width: 2,
    backgroundColor: COLORS.tertiary,
    marginVertical: 2,
  },
  stepContent: {
    flex: 1,
    paddingBottom: SPACING.sm,
  },
  stepTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stepTitle: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  stepDate: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontSize: 10,
  },
  stepDesc: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  actionCol: {
    marginTop: SPACING.sm,
    marginBottom: SPACING.md,
  },
});
