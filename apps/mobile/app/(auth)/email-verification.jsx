import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, Mail, CheckCircle2, ExternalLink, RefreshCw, KeyRound } from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { Input } from '../../src/components/Input';
import { Button } from '../../src/components/Button';
import { ScreenContainer } from '../../src/components/ScreenContainer';
import { useAuthStore } from '../../src/store/authStore';

export default function EmailVerificationScreen() {
  const router = useRouter();
  const { pendingEmail, user } = useAuthStore();
  const [code, setCode] = useState('');
  const [timerSeconds, setTimerSeconds] = useState(59);
  const [error, setError] = useState('');
  const [resendStatus, setResendStatus] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const displayEmail = pendingEmail || user?.email || 'patron@bharatecommerce.in';

  useEffect(() => {
    if (timerSeconds <= 0) return;
    const interval = setInterval(() => {
      setTimerSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [timerSeconds]);

  const handleVerify = async () => {
    if (!code || code.trim().length !== 6) {
      setError('Please enter the 6-digit verification code from your email');
      return;
    }
    setError('');
    setIsLoading(true);

    try {
      await authService.confirmEmailVerification({
        email: displayEmail,
        code: code.trim(),
      });
      router.replace('/(tabs)');
    } catch (err) {
      if (err.status === 400) {
        setError(err.message || 'Invalid or expired verification code');
      } else if (err.status === 429) {
        setError('Too many attempts. Please request a new verification code.');
      } else {
        setError(err.message || 'Verification failed. Please check your code.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    setError('');
    try {
      await authService.requestEmailVerification(displayEmail);
      setTimerSeconds(60);
      setResendStatus('A fresh verification link has been sent to your inbox!');
      setTimeout(() => setResendStatus(''), 4000);
    } catch (err) {
      if (err.status === 429) {
        setError('Please wait before requesting another verification code.');
      } else {
        setError(err.message || 'Failed to resend code');
      }
    }
  };

  return (
    <ScreenContainer backgroundColor="#FFFFFF" statusBarStyle="dark" edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.topSection}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            hitSlop={12}
            activeOpacity={0.7}
          >
            <ArrowLeft size={22} color="#0B1C30" />
          </TouchableOpacity>

          <View style={styles.iconCircle}>
            <Mail size={44} color="#1E40AF" strokeWidth={1.8} />
          </View>

          <Text style={styles.heading}>Verify Your Email</Text>
          <Text style={styles.subheading}>
            We have sent a 6-digit confirmation code to{' '}
            <Text style={styles.emailHighlight}>{displayEmail}</Text>
          </Text>

          {/* Dev mode terminal hint */}
          {__DEV__ && (
            <View style={styles.devHintBanner}>
              <Text style={styles.devHintText}>Code is printed in the API terminal</Text>
            </View>
          )}

          <Input
            label="Verification Code"
            placeholder="Enter 6-digit code"
            keyboardType="number-pad"
            maxLength={6}
            value={code}
            onChangeText={(text) => {
              setCode(text);
              if (error) setError('');
            }}
            error={error}
          />

          {resendStatus ? (
            <View style={styles.statusBox}>
              <CheckCircle2 size={16} color="#059669" />
              <Text style={styles.statusText}>{resendStatus}</Text>
            </View>
          ) : null}

          <View style={styles.resendRow}>
            {timerSeconds > 0 ? (
              <Text style={styles.timerText}>
                Resend code in 00:{timerSeconds < 10 ? `0${timerSeconds}` : timerSeconds}
              </Text>
            ) : (
              <TouchableOpacity
                style={styles.resendBtn}
                onPress={handleResend}
                activeOpacity={0.7}
              >
                <RefreshCw size={14} color="#1E40AF" />
                <Text style={styles.resendBtnText}>Resend Email Code</Text>
              </TouchableOpacity>
            )}
          </View>

          <Button
            title="Verify & Continue Shopping"
            variant="primary"
            size="lg"
            fullWidth
            onPress={handleVerify}
            loading={isLoading}
          />

          <Button
            title="Skip for Now"
            variant="outline"
            size="md"
            fullWidth
            onPress={() => router.replace('/(tabs)')}
          />
        </View>

        <View style={styles.bottomSection}>
          <TouchableOpacity
            style={styles.changeEmailRow}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <Text style={styles.changeEmailText}>Entered wrong email?</Text>
            <Text style={styles.changeEmailLink}> Change Email</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  keyboardContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.xl,
  },
  topSection: {
    gap: SPACING.md,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginVertical: SPACING.xs,
  },
  heading: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 24,
    color: '#0B1C30',
    textAlign: 'center',
  },
  subheading: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 14,
    color: '#4B5563',
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: SPACING.md,
  },
  emailHighlight: {
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    color: '#0B1C30',
  },
  devHintBanner: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
  },
  devHintText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 12,
    color: '#1E40AF',
  },
  mockBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  mockBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  mockBannerText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 13,
    color: '#1E40AF',
  },
  mockCode: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    letterSpacing: 1.5,
  },
  mockTapLink: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    color: '#1E40AF',
    textDecorationLine: 'underline',
  },
  statusBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ECFDF5',
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
  },
  statusText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 13,
    color: '#059669',
  },
  resendRow: {
    alignItems: 'center',
    paddingVertical: SPACING.xs,
  },
  timerText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 14,
    color: '#6B7280',
  },
  resendBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  resendBtnText: {
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    fontSize: 14,
    color: '#1E40AF',
  },
  bottomSection: {
    marginTop: SPACING.xl,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  changeEmailRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  changeEmailText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 14,
    color: '#4B5563',
  },
  changeEmailLink: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 14,
    color: '#1E40AF',
  },
});
