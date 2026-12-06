import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, CheckCircle2, RefreshCw, KeyRound } from 'lucide-react-native';
import { SPACING } from '../../src/constants/spacing';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { RADIUS } from '../../src/constants/radius';
import { Button } from '../../src/components/Button';
import { ScreenContainer } from '../../src/components/ScreenContainer';
import { useAuthStore } from '../../src/store/authStore';
import { authService } from '../../src/lib/api/services/authService';

export default function OtpVerificationScreen() {
  const router = useRouter();
  const pendingPhone = useAuthStore((s) => s.pendingPhone);
  const loginWithOtp = useAuthStore((s) => s.loginWithOtp);
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [timerSeconds, setTimerSeconds] = useState(30);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [resendStatus, setResendStatus] = useState('');
  const inputRefs = useRef([]);

  const displayPhone = pendingPhone || '';
  const isTimerActive = timerSeconds > 0;

  useEffect(() => {
    if (!isTimerActive) return;
    const interval = setInterval(() => {
      setTimerSeconds((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [isTimerActive]);

  const handleDigitChange = (val, index) => {
    const cleaned = val.replace(/\D/g, '');
    if (cleaned.length > 1) {
      const next = [...digits];
      for (let i = 0; i < 6; i++) {
        next[i] = cleaned[i] || '';
      }
      setDigits(next);
      const focusIdx = Math.min(cleaned.length, 5);
      inputRefs.current[focusIdx]?.focus();
    } else {
      const next = [...digits];
      next[index] = cleaned;
      setDigits(next);
      if (cleaned && index < 5) {
        inputRefs.current[index + 1]?.focus();
      }
    }
    if (error) setError('');
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const otpCode = digits.join('');
    if (otpCode.length !== 6) {
      setError('Please enter all 6 digits of the verification code.');
      return;
    }
    setError('');
    setIsLoading(true);

    try {
      const cleanPhone = displayPhone.replace(/\s+/g, '');
      const user = await loginWithOtp(cleanPhone, otpCode);
      if (router.canDismiss()) router.dismissAll();
      if (user?.role === 'DELIVERY_PARTNER') {
        router.replace('/(delivery)');
      } else {
        router.replace('/(tabs)');
      }
    } catch (err) {
      const msg = err.message || '';
      if (err.status === 423) {
        setError('Your account is temporarily locked due to repeated failed attempts. Please try again later.');
      } else if (err.status === 403) {
        setError('This account has been blocked or deactivated. Please contact support.');
      } else if (err.status === 429) {
        setError('Too many attempts. Please wait before requesting another code.');
      } else if (msg.toLowerCase().includes('maximum')) {
        setError('Maximum verification attempts exceeded. Please request a new OTP.');
      } else if (msg.toLowerCase().includes('expired')) {
        setError('This OTP has expired or is invalid. Please tap Resend OTP.');
      } else {
        setError(msg || 'Invalid or expired OTP. Please check and try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendSms = async () => {
    setError('');
    try {
      await authService.requestPhoneOtp({ phone: displayPhone, purpose: 'LOGIN' });
      setDigits(['', '', '', '', '', '']);
      setTimerSeconds(30);
      setResendStatus('A new 6-digit OTP has been sent.');
      setTimeout(() => setResendStatus(''), 4000);
    } catch (err) {
      if (err.status === 429) {
        setError(err.message || 'Please wait for the cooldown timer before resending.');
      } else {
        setError(err.message || 'Failed to resend code.');
      }
    }
  };

  return (
    <ScreenContainer backgroundColor="#FFFFFF" statusBarStyle="dark" edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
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

          {__DEV__ && (
            <View style={styles.devBanner}>
              <KeyRound size={16} color="#1E40AF" />
              <Text style={styles.devBannerText}>OTP is printed in the API terminal</Text>
            </View>
          )}

          <View style={styles.otpBoxesRow}>
            {digits.map((digit, index) => (
              <TextInput
                key={index}
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                style={[
                  styles.otpBox,
                  digit ? styles.otpBoxFilled : null,
                  error ? styles.otpBoxError : null,
                ]}
                keyboardType="number-pad"
                maxLength={6}
                value={digit}
                onChangeText={(val) => handleDigitChange(val, index)}
                onKeyPress={(e) => handleKeyPress(e, index)}
                textAlign="center"
                selectTextOnFocus
              />
            ))}
          </View>

          {error ? <Text style={styles.inlineError}>{error}</Text> : null}

          {resendStatus ? (
            <View style={styles.statusBox}>
              <CheckCircle2 size={16} color="#059669" />
              <Text style={styles.statusText}>{resendStatus}</Text>
            </View>
          ) : null}

          <View style={styles.resendSection}>
            {timerSeconds > 0 ? (
              <Text style={styles.timerText}>
                Resend OTP in{' '}
                <Text style={styles.timerCount}>
                  00:{timerSeconds < 10 ? `0${timerSeconds}` : timerSeconds}
                </Text>
              </Text>
            ) : (
              <TouchableOpacity
                style={styles.resendOption}
                onPress={handleResendSms}
                activeOpacity={0.7}
              >
                <RefreshCw size={14} color="#1E40AF" />
                <Text style={styles.resendOptionText}>Resend OTP</Text>
              </TouchableOpacity>
            )}
          </View>

          <Button
            title="Verify"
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
  heading: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 24,
    color: '#0B1C30',
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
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
  devBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  devBannerText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 13,
    color: '#1E40AF',
  },
  otpBoxesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: SPACING.xs,
  },
  otpBox: {
    flex: 1,
    height: 52,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    backgroundColor: '#F9FAFB',
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 20,
    color: '#0B1C30',
  },
  otpBoxFilled: {
    borderColor: '#1E40AF',
    backgroundColor: '#EFF6FF',
  },
  otpBoxError: {
    borderColor: '#DC2626',
    backgroundColor: '#FEF2F2',
  },
  inlineError: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 13,
    color: '#DC2626',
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
  resendOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    backgroundColor: '#EFF6FF',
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
