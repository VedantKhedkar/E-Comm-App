import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, CheckCircle2, MessageSquare, RefreshCw, KeyRound } from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { Input } from '../../src/components/Input';
import { Button } from '../../src/components/Button';
import { useAuthStore } from '../../src/store/authStore';
import { authService } from '../../src/lib/api/services/authService';

export default function OtpVerificationScreen() {
  const router = useRouter();
  const { pendingPhone, loginWithOtp } = useAuthStore();
  const [otpCode, setOtpCode] = useState('');
  const [timerSeconds, setTimerSeconds] = useState(42);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [resendStatus, setResendStatus] = useState('');

  const displayPhone = pendingPhone || '+91 98765 43210';

  useEffect(() => {
    if (timerSeconds <= 0) return;
    const interval = setInterval(() => {
      setTimerSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [timerSeconds]);

  const handleVerify = async () => {
    if (!otpCode || otpCode.trim().length !== 6) {
      setError('Please enter all 6 digits of the verification code');
      return;
    }
    setError('');
    setIsLoading(true);

    try {
      const cleanPhone = (displayPhone || '').replace(/\s+/g, '');
      await loginWithOtp(cleanPhone, otpCode.trim());
      router.replace('/(tabs)');
    } catch (err) {
      const msg = err.message || '';
      if (err.status === 423) {
        setError('Account is temporarily locked due to repeated failed attempts. Please wait 15 minutes.');
      } else if (err.status === 403) {
        setError('This account has been deactivated or blocked. Please contact support.');
      } else if (err.status === 429) {
        setError('Too many attempts. Please wait before requesting another code.');
      } else if (msg.toLowerCase().includes('expired')) {
        setError('This OTP has expired. Please tap Resend Code.');
      } else if (msg.toLowerCase().includes('exhausted') || msg.toLowerCase().includes('consumed')) {
        setError('Maximum OTP attempts exceeded. Please request a fresh code.');
      } else {
        setError(msg || 'Invalid verification code. Please check and try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendSms = async () => {
    try {
      await authService.requestPhoneOtp({ phone: displayPhone, purpose: 'LOGIN' });
      setTimerSeconds(30);
      setResendStatus('A fresh verification code has been dispatched!');
      setTimeout(() => setResendStatus(''), 4000);
    } catch (err) {
      if (err.status === 429) {
        setError('Resend cooldown active. Please wait for the timer to finish.');
      } else {
        setError(err.message || 'Failed to resend code');
      }
    }
  };

  const handleResendWhatsapp = async () => {
    await handleResendSms();
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardContainer}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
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

          <Text style={styles.heading}>Verify with OTP</Text>
          <View style={styles.phoneRow}>
            <Text style={styles.subheading}>
              Sent to <Text style={styles.phoneHighlight}>{displayPhone}</Text>
            </Text>
            <TouchableOpacity onPress={() => router.back()} hitSlop={8}>
              <Text style={styles.editPhoneLink}>Change</Text>
            </TouchableOpacity>
          </View>

          {/* Real OTP Dev Terminal Hint */}
          {__DEV__ && (
            <View style={styles.mockBanner}>
              <View style={styles.mockBannerLeft}>
                <KeyRound size={16} color="#1E40AF" />
                <Text style={styles.mockBannerText}>OTP is printed in the API terminal</Text>
              </View>
            </View>
          )}

          <View style={styles.inputWrapper}>
            <Input
              label="6-Digit Verification Code"
              placeholder="1 2 3 4 5 6"
              keyboardType="number-pad"
              maxLength={6}
              value={otpCode}
              onChangeText={(text) => {
                setOtpCode(text);
                if (error) setError('');
              }}
              error={error}
            />
          </View>

          {resendStatus ? (
            <View style={styles.statusBox}>
              <CheckCircle2 size={16} color="#059669" />
              <Text style={styles.statusText}>{resendStatus}</Text>
            </View>
          ) : null}

          {/* Resend Timer & Options */}
          <View style={styles.resendSection}>
            {timerSeconds > 0 ? (
              <Text style={styles.timerText}>
                Resend code in{' '}
                <Text style={styles.timerCount}>
                  00:{timerSeconds < 10 ? `0${timerSeconds}` : timerSeconds}
                </Text>
              </Text>
            ) : (
              <View style={styles.resendButtonsRow}>
                <TouchableOpacity
                  style={styles.resendOption}
                  onPress={handleResendSms}
                  activeOpacity={0.7}
                >
                  <RefreshCw size={14} color="#1E40AF" />
                  <Text style={styles.resendOptionText}>Resend via SMS</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.resendOption}
                  onPress={handleResendWhatsapp}
                  activeOpacity={0.7}
                >
                  <MessageSquare size={14} color="#059669" />
                  <Text style={[styles.resendOptionText, { color: '#059669' }]}>
                    Get via WhatsApp
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          <Button
            title="Verify & Proceed"
            variant="primary"
            size="lg"
            fullWidth
            onPress={handleVerify}
            loading={isLoading}
          />
        </View>

        <View style={styles.bottomSection}>
          <Text style={styles.disclaimerText}>
            Never share your OTP with anyone. BharatEcommerce representatives will never ask for your verification code.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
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
  heading: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 24,
    color: '#0B1C30',
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  subheading: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 14,
    color: '#4B5563',
  },
  phoneHighlight: {
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    color: '#0B1C30',
  },
  editPhoneLink: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 14,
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
    marginBottom: SPACING.xs,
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
  inputWrapper: {
    marginBottom: SPACING.xs,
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
  resendSection: {
    alignItems: 'center',
    paddingVertical: SPACING.xs,
  },
  timerText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 14,
    color: '#6B7280',
  },
  timerCount: {
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    color: '#0B1C30',
  },
  resendButtonsRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  resendOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: '#F3F4F6',
    borderRadius: RADIUS.full,
  },
  resendOptionText: {
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    fontSize: 13,
    color: '#1E40AF',
  },
  bottomSection: {
    marginTop: SPACING.xl,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  disclaimerText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 18,
  },
});
