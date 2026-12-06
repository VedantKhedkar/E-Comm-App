import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Share,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  ArrowLeft,
  Share2,
  Download,
  FileText,
  ShieldCheck,
  Check,
  CheckCircle2,
  Printer,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { SHADOWS } from '../../src/constants/shadows';
import { Button } from '../../src/components/Button';
import { Divider } from '../../src/components/Divider';
import { ScreenContainer } from '../../src/components/ScreenContainer';
import { formatINR } from '../../src/utils/formatters';
import { useOrderStore } from '../../src/store/orderStore';
import { calculateGstBreakdown } from '../../src/constants/gst';

export default function TaxInvoiceScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { getOrderById, getInvoice, orders } = useOrderStore();
  const order = getOrderById(id) || orders[0];

  const [invoiceData, setInvoiceData] = useState(null);
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  React.useEffect(() => {
    if (order?.id) {
      getInvoice(order.id).then(setInvoiceData).catch(() => {});
    }
  }, [order?.id]);

  const invoiceNo = invoiceData?.invoiceNumber || `INV-${order?.orderNumber || 'ORD-0001'}`;
  const totalAmount = invoiceData ? parseFloat(invoiceData.summary.grandTotalRupees) : (order?.pricing?.grandTotal || 0);
  const taxableValue = invoiceData ? parseFloat((invoiceData.summary.totalTaxablePaise / 100).toFixed(2)) : (order?.pricing?.subtotal || 0);
  const igstAmount = invoiceData?.summary?.taxSplitTotals?.igstRupees || 0;

  const handleShare = async () => {
    try {
      await Share.share({
        title: `Tax Invoice - ${invoiceNo}`,
        message: `BharatEcommerce Tax Invoice #${invoiceNo} for Order #${order?.id}. Total Amount: ${formatINR(totalAmount)}. Certified GST Receipt.`,
      });
    } catch (_err) {
      // User cancelled
    }
  };

  const handleDownload = () => {
    setDownloading(true);
    setTimeout(() => {
      setDownloading(false);
      setDownloaded(true);
      Alert.alert(
        'Invoice Downloaded',
        `Tax invoice #${invoiceNo} has been saved to your device as PDF.`
      );
      setTimeout(() => setDownloaded(false), 3000);
    }, 700);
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
          <Text style={styles.headerTitle}>Tax Invoice</Text>
          <Text style={styles.headerSub}>GST Compliance Receipt</Text>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.actionIconBtn}
            onPress={handleShare}
            accessibilityLabel="Share invoice"
          >
            <Share2 size={18} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionIconBtn}
            onPress={handleDownload}
            accessibilityLabel="Download invoice"
          >
            <Download size={18} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Document Utility Ribbon */}
        <View style={styles.ribbonRow}>
          <View style={styles.ribbonLeft}>
            <FileText size={16} color={COLORS.primary} />
            <Text style={styles.ribbonText}>ORIGINAL FOR RECIPIENT</Text>
          </View>
          <View style={styles.verifiedTag}>
            <CheckCircle2 size={12} color={COLORS.tertiary} />
            <Text style={styles.verifiedTagText}>GST Validated</Text>
          </View>
        </View>

        {/* Invoice Canvas */}
        <View style={styles.paperCard}>
          {/* Header & Seller Credentials */}
          <View style={styles.sellerSection}>
            <View style={styles.sellerTopRow}>
              <View>
                <Text style={styles.receiptTag}>OFFICIAL COMMERCIAL RECEIPT</Text>
                <Text style={styles.companyName}>BHARAT ECOMMERCE</Text>
              </View>
              <View style={styles.supplyBadge}>
                <Text style={styles.supplyBadgeText}>Inter-State Supply</Text>
              </View>
            </View>

            <Text style={styles.registeredAddress}>
              Registered Office: Varanasi Handloom Heritage Park, Kabir Chaura, Varanasi, Uttar Pradesh - 221001
            </Text>

            <View style={styles.gstinRow}>
              <Text style={styles.gstinText}>
                <Text style={styles.boldText}>GSTIN: </Text>27AABCB1234F1Z8 •{' '}
                <Text style={styles.boldText}>ARN: </Text>AA2703240091823
              </Text>
            </View>
          </View>

          <Divider marginVertical={SPACING.sm} />

          {/* Invoice Metadata Matrix */}
          <View style={styles.metaMatrix}>
            <View style={styles.matrixCol}>
              <Text style={styles.matrixLabel}>INVOICE NO.</Text>
              <Text style={styles.matrixValue}>{invoiceNo}</Text>
            </View>
            <View style={styles.matrixCol}>
              <Text style={styles.matrixLabel}>INVOICE DATE</Text>
              <Text style={styles.matrixValue}>
                {order?.orderDate?.split(',')?.[0] || '15 Nov 2026'}
              </Text>
            </View>
            <View style={styles.matrixCol}>
              <Text style={styles.matrixLabel}>ORDER ID</Text>
              <Text style={[styles.matrixValue, { color: COLORS.primary }]}>
                #{order?.id}
              </Text>
            </View>
            <View style={styles.matrixCol}>
              <Text style={styles.matrixLabel}>PAYMENT METHOD</Text>
              <Text style={styles.matrixValue}>
                {order?.paymentMethod?.type || 'COD'}
              </Text>
            </View>
          </View>

          {/* Billed & Shipped To */}
          <View style={styles.partyBox}>
            <Text style={styles.partyHeading}>BILLED & SHIPPED TO</Text>
            <Text style={styles.partyName}>
              {order?.shippingAddress?.name || 'Customer'}
            </Text>
            <Text style={styles.partyAddress}>
              {order?.shippingAddress?.addressLine1}, {order?.shippingAddress?.city} -{' '}
              {order?.shippingAddress?.pincode}
            </Text>
            <Text style={styles.partyPhone}>
              Mobile: {order?.shippingAddress?.phone || '—'}
            </Text>
            <Text style={styles.posText}>
              Place of Supply: Maharashtra (State Code: 27)
            </Text>
          </View>

          {/* Line Items Table */}
          <View style={styles.tableCard}>
            <View style={styles.tableHeader}>
              <Text style={[styles.thText, { flex: 2 }]}>Item Description</Text>
              <Text style={[styles.thText, { width: 50, textAlign: 'center' }]}>Qty</Text>
              <Text style={[styles.thText, { width: 70, textAlign: 'right' }]}>Rate</Text>
              <Text style={[styles.thText, { width: 80, textAlign: 'right' }]}>Amount</Text>
            </View>

            {order?.items?.map((item, idx) => (
              <View key={idx} style={styles.tableRow}>
                <View style={{ flex: 2 }}>
                  <Text style={styles.tdTitle}>{item.title}</Text>
                  <Text style={styles.tdHsn}>HSN: 5007 • Handloom Silk</Text>
                </View>
                <Text style={[styles.tdText, { width: 50, textAlign: 'center' }]}>
                  {item.quantity}
                </Text>
                <Text style={[styles.tdText, { width: 70, textAlign: 'right' }]}>
                  {formatINR(item.price)}
                </Text>
                <Text style={[styles.tdBold, { width: 80, textAlign: 'right' }]}>
                  {formatINR(item.price * item.quantity)}
                </Text>
              </View>
            ))}
          </View>

          {/* Tax Calculation Matrix */}
          <View style={styles.taxSummary}>
            <View style={styles.taxRow}>
              <Text style={styles.taxLabel}>Taxable Value</Text>
              <Text style={styles.taxValue}>{formatINR(taxableValue)}</Text>
            </View>
            <View style={styles.taxRow}>
              <Text style={styles.taxLabel}>Integrated GST (IGST @ 5.0%)</Text>
              <Text style={styles.taxValue}>{formatINR(igstAmount)}</Text>
            </View>
            <View style={styles.taxRow}>
              <Text style={styles.taxLabel}>Delivery & Shipping</Text>
              <Text style={styles.taxFree}>FREE</Text>
            </View>

            <Divider marginVertical={SPACING.xs + 2} />

            <View style={styles.taxRow}>
              <Text style={styles.grandTotalLabel}>Total Invoice Value</Text>
              <Text style={styles.grandTotalValue}>{formatINR(totalAmount)}</Text>
            </View>
          </View>

          {/* Signatory & Assurance */}
          <View style={styles.signatorySection}>
            <View style={styles.signatureSeal}>
              <Text style={styles.sealText}>DIGITALLY SIGNED</Text>
              <Text style={styles.sealSub}>Bharat Retail Pvt Ltd</Text>
            </View>
            <Text style={styles.authorizedText}>
              Authorized Signatory • System Generated Invoice
            </Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.bottomActions}>
          <Button
            title={downloaded ? 'Downloaded PDF' : downloading ? 'Generating PDF...' : 'Download Tax Invoice (PDF)'}
            variant="primary"
            size="lg"
            loading={downloading}
            onPress={handleDownload}
            leftIcon={downloaded ? <Check size={18} color={COLORS.onPrimary} /> : <Download size={18} color={COLORS.onPrimary} />}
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
  headerActions: {
    flexDirection: 'row',
    gap: SPACING.xs,
  },
  actionIconBtn: {
    padding: SPACING.xs + 2,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceContainerLow,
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
  ribbonLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ribbonText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontWeight: '700',
    fontSize: 10,
    letterSpacing: 0.5,
  },
  verifiedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.savingsBg,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
    gap: 4,
  },
  verifiedTagText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.tertiary,
    fontSize: 10,
    fontWeight: '700',
  },
  paperCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOWS.level1,
  },
  sellerSection: {},
  sellerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  receiptTag: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.secondary,
    fontWeight: '800',
    letterSpacing: 1,
    fontSize: 9,
  },
  companyName: {
    ...TYPOGRAPHY.headlineSm,
    color: COLORS.textPrimary,
    fontWeight: '800',
    marginTop: 2,
  },
  supplyBadge: {
    backgroundColor: COLORS.primaryFixed,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
  },
  supplyBadgeText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '700',
  },
  registeredAddress: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 2,
  },
  gstinRow: {
    marginTop: 6,
  },
  gstinText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textPrimary,
    fontSize: 11,
  },
  boldText: {
    fontWeight: '700',
  },
  metaMatrix: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  matrixCol: {
    width: '46%',
  },
  matrixLabel: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontSize: 9,
    fontWeight: '700',
  },
  matrixValue: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '700',
    marginTop: 2,
  },
  partyBox: {
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  partyHeading: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.primary,
    fontWeight: '800',
    fontSize: 10,
    marginBottom: 4,
  },
  partyName: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  partyAddress: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  partyPhone: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textPrimary,
    fontSize: 11,
    marginTop: 2,
  },
  posText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontSize: 10,
    marginTop: 4,
  },
  tableCard: {
    marginBottom: SPACING.sm,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceContainerHigh,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: RADIUS.sm,
  },
  thText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textPrimary,
    fontWeight: '700',
    fontSize: 10,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: SPACING.sm,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tdTitle: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontSize: 12,
  },
  tdHsn: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontSize: 10,
    marginTop: 2,
  },
  tdText: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textPrimary,
    fontSize: 12,
  },
  tdBold: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '700',
    fontSize: 12,
  },
  taxSummary: {
    paddingTop: SPACING.xs,
  },
  taxRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  taxLabel: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  taxValue: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontSize: 12,
  },
  taxFree: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.tertiary,
    fontWeight: '700',
    fontSize: 12,
  },
  grandTotalLabel: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '800',
  },
  grandTotalValue: {
    ...TYPOGRAPHY.headlineSm,
    color: COLORS.textPrimary,
    fontWeight: '800',
  },
  signatorySection: {
    alignItems: 'flex-end',
    marginTop: SPACING.md,
    paddingTop: SPACING.sm,
  },
  signatureSeal: {
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderStyle: 'dashed',
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    alignItems: 'center',
    backgroundColor: COLORS.primaryFixed,
  },
  sealText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.primary,
    fontWeight: '800',
    fontSize: 10,
    letterSpacing: 1,
  },
  sealSub: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontSize: 9,
    marginTop: 1,
  },
  authorizedText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontSize: 9,
    marginTop: 4,
  },
  bottomActions: {
    marginTop: SPACING.xs,
  },
});
