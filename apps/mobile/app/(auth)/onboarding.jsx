import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { ShoppingBag, Truck, ShieldCheck, ArrowRight } from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { Button } from '../../src/components/Button';
import { ScreenContainer } from '../../src/components/ScreenContainer';
import { useAuthStore } from '../../src/store/authStore';

const { width } = Dimensions.get('window');

const SLIDES = [
  {
    id: 'slide_1',
    icon: ShoppingBag,
    iconBg: '#EFF4FF',
    iconColor: '#1E40AF',
    tag: 'PURE D2C SOURCING',
    title: 'Curated Indian Craft & Everyday Essentials',
    description:
      'Directly sourced from verified master artisans, heritage mills, and direct manufacturers. Zero third-party seller markups.',
  },
  {
    id: 'slide_2',
    icon: Truck,
    iconBg: '#FFF7ED',
    iconColor: '#EA580C',
    tag: 'PAN-INDIA LOGISTICS',
    title: 'Lightning Fast Hub-to-Door Dispatch',
    description:
      'Packaged in climate-controlled hubs and dispatched within 24 hours. Express door-to-door delivery across 19,000+ PIN codes.',
  },
  {
    id: 'slide_3',
    icon: ShieldCheck,
    iconBg: '#ECFDF5',
    iconColor: '#059669',
    tag: '100% STORE ASSURANCE',
    title: '7-Day Easy Returns & Instant UPI Refunds',
    description:
      'Zero-fuss returns with hassle-free pickup from your doorstep and instant refund credit directly to your UPI or card.',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const { setHasSeenOnboarding } = useAuthStore();
  const [currentIndex, setCurrentIndex] = useState(0);

  const completeOnboarding = () => {
    setHasSeenOnboarding(true);
    router.replace('/(auth)/login');
  };

  const handleNext = () => {
    if (currentIndex < SLIDES.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      completeOnboarding();
    }
  };

  const slide = SLIDES[currentIndex];
  const IconComponent = slide.icon;

  return (
    <ScreenContainer
      backgroundColor="#FFFFFF"
      statusBarStyle="dark"
      edges={['top', 'bottom']}
      style={styles.container}
    >
      {/* Top Header with Skip */}
      <View style={styles.header}>
        <View style={styles.storePill}>
          <Text style={styles.storePillText}>BharatEcommerce</Text>
        </View>
        <TouchableOpacity onPress={completeOnboarding} hitSlop={12} activeOpacity={0.7}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      </View>

      {/* Main Slide Card Area */}
      <View style={styles.slideContainer}>
        <View style={[styles.visualCard, { backgroundColor: slide.iconBg }]}>
          <View style={styles.iconCircle}>
            <IconComponent size={64} color={slide.iconColor} strokeWidth={1.8} />
          </View>
        </View>

        <View style={styles.tagBadge}>
          <Text style={styles.tagBadgeText}>{slide.tag}</Text>
        </View>

        <Text style={styles.title}>{slide.title}</Text>
        <Text style={styles.description}>{slide.description}</Text>
      </View>

      {/* Footer Controls: Dots and Next Button */}
      <View style={styles.footer}>
        <View style={styles.dotsRow}>
          {SLIDES.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                currentIndex === index ? styles.dotActive : styles.dotInactive,
              ]}
            />
          ))}
        </View>

        <View style={styles.buttonWrapper}>
          <Button
            title={currentIndex === SLIDES.length - 1 ? 'Get Started' : 'Continue'}
            variant="primary"
            size="lg"
            fullWidth
            onPress={handleNext}
            rightIcon={<ArrowRight size={18} color="#FFFFFF" />}
          />
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING['2xl'],
    paddingBottom: SPACING.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  storePill: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  storePillText: {
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    fontSize: 12,
    color: '#4B5563',
  },
  skipText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 14,
    color: '#6B7280',
  },
  slideContainer: {
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
  },
  visualCard: {
    width: width - 80,
    height: 240,
    borderRadius: RADIUS['2xl'],
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  iconCircle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  tagBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: SPACING.md,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    marginBottom: SPACING.sm,
  },
  tagBadgeText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: '#1E40AF',
    letterSpacing: 0.5,
  },
  title: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 22,
    color: '#0B1C30',
    textAlign: 'center',
    marginBottom: SPACING.sm,
    lineHeight: 28,
  },
  description: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 14,
    color: '#4B5563',
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: SPACING.xs,
  },
  footer: {
    gap: SPACING.lg,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  dotActive: {
    width: 24,
    backgroundColor: '#1E40AF',
  },
  dotInactive: {
    width: 8,
    backgroundColor: '#E5E7EB',
  },
  buttonWrapper: {
    width: '100%',
  },
});
