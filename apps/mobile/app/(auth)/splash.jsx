import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { ShoppingBag, ShieldCheck, Truck, CreditCard, ChevronRight } from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { APP_CONFIG } from '../../src/constants/config';
import { useAuthStore } from '../../src/store/authStore';
import { ScreenContainer } from '../../src/components/ScreenContainer';

export default function SplashScreen() {
  const router = useRouter();
  const restoreSession = useAuthStore((s) => s.restoreSession);
  const [progress, setProgress] = useState(0.2);

  useEffect(() => {
    restoreSession().catch(() => {});
    const timer1 = setTimeout(() => setProgress(0.6), 400);
    const timer2 = setTimeout(() => setProgress(1.0), 900);

    const navTimer = setTimeout(() => {
      handleNavigate();
    }, 1300);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(navTimer);
    };
  }, []);

  const handleNavigate = () => {
    const state = useAuthStore.getState();
    if (!state.hasSeenOnboarding) {
      router.replace('/(auth)/onboarding');
    } else if (state.isAuthenticated) {
      if (state.user?.role === 'DELIVERY_PARTNER') {
        router.replace('/(delivery)');
      } else {
        router.replace('/(tabs)');
      }
    } else if (state.isGuest) {
      router.replace('/(tabs)');
    } else {
      router.replace('/(auth)/login');
    }
  };

  return (
    <ScreenContainer
      backgroundColor="#00288E"
      statusBarStyle="light"
      edges={['top', 'bottom']}
      style={styles.container}
    >
      <View style={styles.centerSection}>
        <View style={styles.emblemOuter}>
          <View style={styles.emblemInner}>
            <ShoppingBag size={48} color="#FFFFFF" strokeWidth={2.2} />
          </View>
        </View>

        <Text style={styles.brandTitle}>{APP_CONFIG.appName}</Text>
        <Text style={styles.brandSubtitle}>
          Direct from India's Premier Artisans & Direct Brands
        </Text>

        <View style={styles.pillRow}>
          <View style={styles.featurePill}>
            <ShieldCheck size={14} color="#6FFBBE" />
            <Text style={styles.featureText}>100% Authentic</Text>
          </View>
          <View style={styles.featurePill}>
            <Truck size={14} color="#6FFBBE" />
            <Text style={styles.featureText}>Pan-India Express</Text>
          </View>
          <View style={styles.featurePill}>
            <CreditCard size={14} color="#6FFBBE" />
            <Text style={styles.featureText}>Safe UPI & RuPay</Text>
          </View>
        </View>
      </View>

      <View style={styles.bottomSection}>
        <View style={styles.progressBarTrack}>
          <View style={[styles.progressBarFill, { width: `${progress * 100}%` }]} />
        </View>

        <TouchableOpacity style={styles.skipButton} onPress={handleNavigate} activeOpacity={0.8}>
          <Text style={styles.skipButtonText}>Tap to start</Text>
          <ChevronRight size={16} color="#B8C4FF" />
        </TouchableOpacity>

        <Text style={styles.footerNote}>Single Store • Zero Seller Intermediaries</Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#00288E', // Stitch Deep Trust Indigo
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING['3xl'],
    paddingBottom: SPACING['2xl'],
  },
  centerSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emblemOuter: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 2,
    borderColor: 'rgba(253, 118, 26, 0.6)', // Indian saffron gold ring
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  emblemInner: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#1E40AF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 32,
    color: '#FFFFFF',
    letterSpacing: -0.5,
    marginBottom: SPACING.xs,
  },
  brandSubtitle: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 14,
    color: '#B8C4FF',
    textAlign: 'center',
    maxWidth: 280,
    lineHeight: 20,
    marginBottom: SPACING.xl,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SPACING.xs,
  },
  featurePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  featureText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 12,
    color: '#FFFFFF',
  },
  bottomSection: {
    alignItems: 'center',
    gap: SPACING.md,
  },
  progressBarTrack: {
    width: '100%',
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#FD761A', // Accent saffron
    borderRadius: RADIUS.full,
  },
  skipButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: SPACING.xs,
  },
  skipButtonText: {
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    fontSize: 14,
    color: '#B8C4FF',
  },
  footerNote: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
  },
});
