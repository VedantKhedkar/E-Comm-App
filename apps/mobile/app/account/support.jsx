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
  Headphones,
  Phone,
  Mail,
  MessageCircle,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  Clock,
  Sparkles,
  LifeBuoy,
  ChevronRight,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { SHADOWS } from '../../src/constants/shadows';
import { APP_CONFIG } from '../../src/constants/config';
import { Badge } from '../../src/components/Badge';
import { ScreenContainer } from '../../src/components/ScreenContainer';

const FAQS = [
  {
    q: 'How do I track my order?',
    a: 'Go to Account > My Orders and select your active order. You will see live fulfillment milestones, courier details (BlueDart Express), and your delivery executive contact info.',
  },
  {
    q: 'What is Doorstep Open-Box Delivery?',
    a: 'For high-value items, our delivery partner will open the sealed outer box in front of you so you can verify the authentic item and accessories before sharing the delivery OTP.',
  },
  {
    q: 'Can I cancel my order before delivery?',
    a: 'Yes, you can cancel any order until it is out for delivery. Visit your Order Details page and tap "Cancel This Order" to select a cancellation reason.',
  },
  {
    q: 'How do refunds work on cancelled or returned orders?',
    a: 'Online UPI or card payments are refunded back to your original source within 2-4 business days. COD refunds are transferred to your verified UPI VPA.',
  },
  {
    q: 'Are all products authentic Indian heritage goods?',
    a: 'Yes, BharatEcommerce works directly with verified Indian master weavers and artisans. Products with the "GI Tagged" or "Silk Mark" badge carry official certificates of authenticity.',
  },
];

export default function CustomerSupportScreen() {
  const router = useRouter();
  const [expandedFaq, setExpandedFaq] = useState(null);

  const toggleFaq = (index) => {
    setExpandedFaq(expandedFaq === index ? null : index);
  };

  const handleCall = () => {
    Linking.openURL(`tel:${APP_CONFIG.supportPhone.replace(/\D/g, '')}`);
  };

  const handleEmail = () => {
    Linking.openURL(`mailto:${APP_CONFIG.supportEmail}?subject=Support Request - BharatEcommerce`);
  };

  const handleWhatsApp = () => {
    Linking.openURL('https://wa.me/919876543210?text=Hello%20BharatEcommerce%20Support');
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
          <Text style={styles.headerTitle}>Customer Support</Text>
          <Text style={styles.headerSub}>24x7 Dedicated Help Desk</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Support Hero Banner */}
        <View style={styles.heroBanner}>
          <View style={styles.heroIconWrap}>
            <Headphones size={28} color={COLORS.primary} />
          </View>
          <View style={styles.heroMeta}>
            <Text style={styles.heroTitle}>How can we assist you today?</Text>
            <Text style={styles.heroSub}>
              Direct store assistance with priority resolution.
            </Text>
          </View>
        </View>

        {/* Quick Contact Options */}
        <View style={styles.contactCardsGrid}>
          <TouchableOpacity
            style={styles.contactCard}
            onPress={handleCall}
            activeOpacity={0.85}
          >
            <View style={[styles.contactIconWrap, { backgroundColor: '#DBEAFE' }]}>
              <Phone size={20} color={COLORS.primary} />
            </View>
            <Text style={styles.contactCardTitle}>Call Us</Text>
            <Text style={styles.contactCardSub}>{APP_CONFIG.supportPhone}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.contactCard}
            onPress={handleWhatsApp}
            activeOpacity={0.85}
          >
            <View style={[styles.contactIconWrap, { backgroundColor: '#D1FAE5' }]}>
              <MessageCircle size={20} color={COLORS.tertiary} />
            </View>
            <Text style={styles.contactCardTitle}>WhatsApp</Text>
            <Text style={styles.contactCardSub}>Chat 24x7</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.contactCard}
            onPress={handleEmail}
            activeOpacity={0.85}
          >
            <View style={[styles.contactIconWrap, { backgroundColor: '#FFEDD5' }]}>
              <Mail size={20} color={COLORS.secondary} />
            </View>
            <Text style={styles.contactCardTitle}>Email</Text>
            <Text style={styles.contactCardSub}>{APP_CONFIG.supportEmail}</Text>
          </TouchableOpacity>
        </View>

        {/* Support Tickets Hub Card */}
        <TouchableOpacity
          style={styles.ticketBannerCard}
          onPress={() => router.push('/account/tickets')}
          activeOpacity={0.85}
        >
          <View style={styles.ticketBannerLeft}>
            <View style={styles.ticketIconWrap}>
              <LifeBuoy size={20} color={COLORS.primary} />
            </View>
            <View style={styles.ticketBannerMeta}>
              <Text style={styles.ticketBannerTitle}>My Support Tickets</Text>
              <Text style={styles.ticketBannerSub}>
                View open inquiries or raise a new request
              </Text>
            </View>
          </View>
          <ChevronRight size={18} color={COLORS.primary} />
        </TouchableOpacity>

        {/* Frequently Asked Questions */}
        <View style={styles.sectionHeader}>
          <HelpCircle size={18} color={COLORS.primary} />
          <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
        </View>

        <View style={styles.faqsList}>
          {FAQS.map((faq, index) => {
            const isExpanded = expandedFaq === index;
            return (
              <View key={index} style={styles.faqCard}>
                <TouchableOpacity
                  style={styles.faqQuestionRow}
                  onPress={() => toggleFaq(index)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.faqQuestionText}>{faq.q}</Text>
                  {isExpanded ? (
                    <ChevronUp size={18} color={COLORS.textSecondary} />
                  ) : (
                    <ChevronDown size={18} color={COLORS.textSecondary} />
                  )}
                </TouchableOpacity>

                {isExpanded ? (
                  <View style={styles.faqAnswerWrap}>
                    <Text style={styles.faqAnswerText}>{faq.a}</Text>
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>

        {/* Trust & Guarantee Banner */}
        <View style={styles.trustBanner}>
          <ShieldCheck size={20} color={COLORS.tertiary} />
          <View style={styles.trustMeta}>
            <Text style={styles.trustTitle}>Bharat Patron Assurance</Text>
            <Text style={styles.trustSub}>
              All transactions and customer interactions are backed by our 7-Day Doorstep Replacement Guarantee.
            </Text>
          </View>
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
    paddingBottom: SPACING.xl * 2,
  },
  heroBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOWS.level1,
  },
  heroIconWrap: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primaryFixed,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm + 4,
  },
  heroMeta: {
    flex: 1,
  },
  heroTitle: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  heroSub: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  contactCardsGrid: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  contactCard: {
    flex: 1,
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.md,
    padding: SPACING.sm + 2,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.level1,
  },
  contactIconWrap: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  contactCardTitle: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  contactCardSub: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontSize: 10,
    marginTop: 2,
    textAlign: 'center',
  },
  ticketBannerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.primaryFixed,
    marginBottom: SPACING.lg,
    ...SHADOWS.level1,
  },
  ticketBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  ticketIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.primaryFixed,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm + 2,
  },
  ticketBannerMeta: {
    flex: 1,
  },
  ticketBannerTitle: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  ticketBannerSub: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: SPACING.sm,
  },
  sectionTitle: {
    ...TYPOGRAPHY.headlineSm,
    color: COLORS.textPrimary,
    fontSize: 16,
  },
  faqsList: {
    marginBottom: SPACING.lg,
  },
  faqCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.xs + 2,
    overflow: 'hidden',
  },
  faqQuestionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.md,
  },
  faqQuestionText: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '600',
    flex: 1,
    marginRight: SPACING.sm,
  },
  faqAnswerWrap: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceContainerLow,
    paddingTop: SPACING.xs + 2,
  },
  faqAnswerText: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  trustBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.savingsBg,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: SPACING.sm,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  trustMeta: {
    flex: 1,
  },
  trustTitle: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.savingsText,
    fontWeight: '700',
  },
  trustSub: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.savingsText,
    marginTop: 2,
    lineHeight: 16,
  },
});
