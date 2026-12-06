import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  ShieldCheck,
  FileText,
  Truck,
  RotateCcw,
  Mail,
  Scale,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { SHADOWS } from '../../src/constants/shadows';
import { APP_CONFIG } from '../../src/constants/config';
import { Button } from '../../src/components/Button';
import { ScreenContainer } from '../../src/components/ScreenContainer';

const POLICY_TABS = [
  { id: 'TERMS', label: 'Terms of Use' },
  { id: 'PRIVACY', label: 'Privacy Policy' },
  { id: 'RETURNS', label: 'Returns & Refund' },
  { id: 'SHIPPING', label: 'Shipping Policy' },
  { id: 'GRIEVANCE', label: 'Grievance Officer' },
];

export default function PoliciesLegalScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('TERMS');

  const handleEmailGrievance = () => {
    Linking.openURL(
      'mailto:grievance@bharatecommerce.in?subject=Grievance Redressal - BharatEcommerce'
    );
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
          <Text style={styles.headerTitle}>Policies & Legal</Text>
          <Text style={styles.headerSub}>Indian E-Commerce Compliance</Text>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabBar}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabScroll}
        >
          {POLICY_TABS.map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                style={[styles.tabChip, isSelected && styles.tabChipActive]}
                onPress={() => setActiveTab(tab.id)}
              >
                <Text
                  style={[
                    styles.tabChipText,
                    isSelected && styles.tabChipTextActive,
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'TERMS' && (
          <View style={styles.policyCard}>
            <Text style={styles.docTitle}>Terms of Service</Text>
            <Text style={styles.lastUpdated}>Last Updated: 1 Nov 2026</Text>

            <Text style={styles.paragraph}>
              Welcome to <Text style={styles.bold}>{APP_CONFIG.appName}</Text>. By accessing our mobile application or website, you agree to be bound by these Terms of Service in compliance with the Information Technology Act, 2000 and the Consumer Protection (E-Commerce) Rules, 2020.
            </Text>

            <Text style={styles.sectionHeading}>1. Single-Store Entity Model</Text>
            <Text style={styles.paragraph}>
              BharatEcommerce is operated directly by BharatEcommerce Retail Private Limited. We operate as a direct single-brand store. There are no third-party sellers, open marketplace vendors, or intermediary listings on this platform. All goods sold are owned, inspected, and guaranteed directly by us.
            </Text>

            <Text style={styles.sectionHeading}>2. Pricing & Indian Taxes</Text>
            <Text style={styles.paragraph}>
              All prices displayed are denominated in Indian National Rupees (INR) and are inclusive of Goods and Services Tax (GST) at statutory rates. Delivery fees are waived for all orders meeting the threshold value of ₹500.
            </Text>

            <Text style={styles.sectionHeading}>3. Orders & Payment Security</Text>
            <Text style={styles.paragraph}>
              Payment options include Cash on Delivery (COD), Unified Payments Interface (UPI), Credit/Debit Cards, and NetBanking. Online transactions are encrypted via 256-bit SSL protocols conforming to Reserve Bank of India (RBI) mandates.
            </Text>
          </View>
        )}

        {activeTab === 'PRIVACY' && (
          <View style={styles.policyCard}>
            <Text style={styles.docTitle}>Privacy & Data Protection Policy</Text>
            <Text style={styles.lastUpdated}>Compliant with Digital Personal Data Protection Act (DPDP), 2023</Text>

            <Text style={styles.paragraph}>
              Your privacy is of paramount importance to us. This policy details how BharatEcommerce collects, stores, and protects your personal data.
            </Text>

            <Text style={styles.sectionHeading}>1. Information We Collect</Text>
            <Text style={styles.paragraph}>
              We collect information strictly necessary to process and deliver your orders: your legal name, mobile contact number, delivery address with PIN code, and email address. We do not store sensitive payment card CVV or netbanking passwords on our servers.
            </Text>

            <Text style={styles.sectionHeading}>2. Purpose of Processing</Text>
            <Text style={styles.paragraph}>
              Data is utilized exclusively for order fulfillment, dispatch communications via SMS/WhatsApp, logistics coordination, and statutory tax invoicing. We do not sell or monetize customer data with third-party advertisers.
            </Text>
          </View>
        )}

        {activeTab === 'RETURNS' && (
          <View style={styles.policyCard}>
            <Text style={styles.docTitle}>Return, Exchange & Refund Policy</Text>
            <Text style={styles.lastUpdated}>7-Day Doorstep Guarantee</Text>

            <Text style={styles.paragraph}>
              We take pride in delivering genuine handlooms and luxury retail products. If you are not satisfied with your purchase, our 7-day hassle-free return window applies.
            </Text>

            <Text style={styles.sectionHeading}>1. Eligibility Criteria</Text>
            <Text style={styles.paragraph}>
              Items must be in original condition with intact Silk Mark / GI tags, original branded packaging, and unstitched blouse pieces (where applicable).
            </Text>

            <Text style={styles.sectionHeading}>2. Doorstep Open-Box Inspection</Text>
            <Text style={styles.paragraph}>
              During return pickup, our dedicated delivery partner performs a 60-second inspection. Once verified, a digital return handover receipt is generated instantly.
            </Text>

            <Text style={styles.sectionHeading}>3. Refund Timelines</Text>
            <Text style={styles.paragraph}>
              Refunds are initiated immediately upon pickup clearance. UPI and Card refunds credit within 2-4 business days. COD refunds are transferred to your verified UPI VPA.
            </Text>
          </View>
        )}

        {activeTab === 'SHIPPING' && (
          <View style={styles.policyCard}>
            <Text style={styles.docTitle}>Shipping & Delivery Policy</Text>
            <Text style={styles.lastUpdated}>Express Priority Dispatch</Text>

            <Text style={styles.paragraph}>
              BharatEcommerce ships to over 19,000 PIN codes across India in partnership with BlueDart Express and our dedicated logistics fleet.
            </Text>

            <Text style={styles.sectionHeading}>1. Dispatch & Delivery Timelines</Text>
            <Text style={styles.paragraph}>
              • Tier 1 Metro Cities (Mumbai, Delhi NCR, Bengaluru, Chennai, Hyderabad, Kolkata): Guaranteed delivery within 24 to 48 hours.{'\n'}
              • Tier 2 & Tier 3 Rest of India: 2 to 4 business days.
            </Text>

            <Text style={styles.sectionHeading}>2. Shipping Charges</Text>
            <Text style={styles.paragraph}>
              Orders above ₹500 enjoy complimentary FREE Express Priority Shipping. For orders below ₹500, a nominal shipping fee of ₹40 applies.
            </Text>
          </View>
        )}

        {activeTab === 'GRIEVANCE' && (
          <View style={styles.policyCard}>
            <Text style={styles.docTitle}>Grievance Redressal Mechanism</Text>
            <Text style={styles.lastUpdated}>Consumer Protection (E-Commerce) Rules, 2020 Compliance</Text>

            <Text style={styles.paragraph}>
              In accordance with Rule 5(9) of the Consumer Protection (E-Commerce) Rules, 2020, details of our appointed Grievance Officer are published below:
            </Text>

            <View style={styles.officerBox}>
              <Text style={styles.officerName}>Mr. Vikramaditya Sengupta</Text>
              <Text style={styles.officerRole}>Designated Grievance & Nodal Officer</Text>
              <Text style={styles.officerContact}>
                Email: grievance@bharatecommerce.in{'\n'}
                Phone: +91 1800 200 8899 (Mon-Sat, 9 AM - 6 PM IST){'\n'}
                Address: BharatEcommerce Retail Pvt Ltd, 4th Floor, Heritage Tower, Bandra Kurla Complex, Mumbai, Maharashtra - 400051
              </Text>
            </View>

            <Button
              title="Email Grievance Officer"
              variant="primary"
              size="md"
              onPress={handleEmailGrievance}
              leftIcon={<Mail size={18} color={COLORS.onPrimary} />}
            />
          </View>
        )}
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
  tabBar: {
    backgroundColor: COLORS.surfaceCard,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingVertical: SPACING.xs + 2,
  },
  tabScroll: {
    paddingHorizontal: SPACING.screenPadding,
    gap: SPACING.xs + 2,
  },
  tabChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surfaceContainerLow,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tabChipActive: {
    backgroundColor: COLORS.primaryFixed,
    borderColor: COLORS.primary,
  },
  tabChipText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  tabChipTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  scrollContent: {
    padding: SPACING.screenPadding,
    paddingBottom: 40,
  },
  policyCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.level1,
  },
  docTitle: {
    ...TYPOGRAPHY.headlineSm,
    color: COLORS.textPrimary,
    fontWeight: '800',
  },
  lastUpdated: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    marginTop: 2,
    marginBottom: SPACING.md,
  },
  sectionHeading: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.primary,
    fontWeight: '700',
    marginTop: SPACING.md,
    marginBottom: 4,
  },
  paragraph: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textPrimary,
    lineHeight: 22,
    marginBottom: SPACING.xs,
  },
  bold: {
    fontWeight: '700',
  },
  officerBox: {
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginVertical: SPACING.md,
  },
  officerName: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '800',
  },
  officerRole: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.secondary,
    fontWeight: '700',
    marginTop: 2,
  },
  officerContact: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 20,
    marginTop: SPACING.xs + 2,
  },
});
