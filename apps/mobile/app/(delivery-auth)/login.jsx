import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Truck,
  ShieldCheck,
  ArrowRight,
  ShoppingBag,
  KeyRound,
  RefreshCw,
  Info,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { SHADOWS } from '../../src/constants/shadows';
import { useAuthStore } from '../../src/store/authStore';
import { authService } from '../../src/lib/api/services/authService';
import { ScreenContainer } from '../../src/components/ScreenContainer';

export default function PartnerLoginScreen() {
  const router = useRouter();
  const loginPartnerWithOtp = useAuthStore((s) => s.loginPartnerWithOtp);

  const [mobileNumber, setMobileNumber] = useState('');
  const [step, setStep] = useState('phone'); // 'phone' | 'otp'
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const inputRefs = useRef([]);

  const isTimerActive = timerSeconds > 0;
  useEffect(() => {
    if (!isTimerActive) return;
    const interval = setInterval(() => {
      setTimerSeconds((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [isTimerActive]);

  const validatePhone = () => {
    const cleaned = mobileNumber.replace(/\D/g, '');
    if (cleaned.length !== 10 || !['6', '7', '8', '9'].includes(cleaned[0])) {
      return 'Please enter a valid 10-digit Indian mobile number';
    }
    return '';
  };

  const handleRequestOtp = async () => {
    const err = validatePhone();
    if (err) {
      setError(err);
      return;
    }
    setError('');
    setLoading(true);
    try {
      const cleanPhone = `+91${mobileNumber.replace(/\D/g, '')}`;
      await authService.requestPartnerOtp({ phone: cleanPhone });
      setDigits(['', '', '', '', '', '']);
      setStep('otp');
      setTimerSeconds(30);
    } catch (apiErr) {
      if (apiErr.status === 403) {
        setError('Your delivery partner account has been deactivated. Contact your hub manager.');
      } else if (apiErr.status === 429) {
        setError(apiErr.message || 'Please wait before requesting a new OTP.');
      } else {
        setError(apiErr.message || 'Unable to sign in with these credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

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

  const handleVerifyOtp = async () => {
    const otpCode = digits.join('');
    if (otpCode.length !== 6) {
      setError('Please enter all 6 digits of the verification code.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const cleanPhone = `+91${mobileNumber.replace(/\D/g, '')}`;
      const me = await loginPartnerWithOtp(cleanPhone, otpCode);
      if (router.canDismiss()) router.dismissAll();
      if (me?.role === 'DELIVERY_PARTNER') {
        router.replace('/(delivery)');
      } else {
        router.replace('/(tabs)');
      }
    } catch (apiErr) {
      const msg = apiErr.message || '';
      if (apiErr.status === 403) {
        setError('Your delivery partner account has been deactivated. Contact your hub manager.');
      } else if (msg.toLowerCase().includes('maximum')) {
        setError('Maximum verification attempts exceeded. Please request a new OTP.');
      } else {
        setError(msg || 'Invalid or expired OTP. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer backgroundColor="#F8FAFC" statusBarStyle="dark" edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.brandHeader}>
          <View style={styles.logoIconBox}>
            <Truck size={30} color="#FFFFFF" />
          </View>

          <View style={styles.badgePill}>
            <ShieldCheck size={14} color={COLORS.primaryContainer} />
            <Text style={styles.badgePillText}>Fleet Logistics Portal</Text>
          </View>

          <Text style={styles.brandTitle}>Delivery Partner Login</Text>
          <Text style={styles.brandSubtitle}>
            Sign in with your registered mobile number and OTP
          </Text>
        </View>

        <View style={[styles.card, { gap: SPACING.md }]}>
          {step === 'phone' ? (
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Registered Mobile Number</Text>
              <View style={styles.phoneInputRow}>
                <View style={styles.countryCodePill}>
                  <Text style={styles.countryCodeText}>+91</Text>
                </View>
                <TextInput
                  style={styles.textInput}
                  keyboardType="phone-pad"
                  maxLength={10}
                  value={mobileNumber}
                  onChangeText={(text) => {
                    setMobileNumber(text);
                    if (error) setError('');
                  }}
                  placeholder="Enter 10-digit mobile"
                  placeholderTextColor="#94A3B8"
                />
              </View>
            </View>
          ) : (
            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.inputLabel}>
                  Enter 6-Digit OTP (+91 {mobileNumber})
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    setStep('phone');
                    setDigits(['', '', '', '', '', '']);
                    setError('');
                  }}
                >
                  <Text style={styles.changeNumberText}>Change</Text>
                </TouchableOpacity>
              </View>

              {__DEV__ && (
                <View style={styles.devHintBanner}>
                  <KeyRound size={15} color="#1E40AF" />
                  <Text style={styles.devHintText}>OTP is printed in the API terminal</Text>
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

              <View style={styles.resendRow}>
                {timerSeconds > 0 ? (
                  <Text style={styles.timerText}>
                    Resend OTP in 00:{timerSeconds < 10 ? `0${timerSeconds}` : timerSeconds}
                  </Text>
                ) : (
                  <TouchableOpacity
                    style={styles.resendBtn}
                    onPress={handleRequestOtp}
                    disabled={loading}
                  >
                    <RefreshCw size={13} color={COLORS.primaryContainer} />
                    <Text style={styles.resendBtnText}>Resend OTP</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <TouchableOpacity
            style={[styles.primaryBtn, loading && { opacity: 0.7 }]}
            onPress={step === 'phone' ? handleRequestOtp : handleVerifyOtp}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Text style={styles.primaryBtnText}>
                  {step === 'phone' ? 'Send OTP' : 'Verify & Sign In'}
                </Text>
                <ArrowRight size={18} color="#FFFFFF" />
              </>
            )}
          </TouchableOpacity>

          <View style={styles.infoNote}>
            <Info size={15} color="#64748B" style={{ marginTop: 1 }} />
            <Text style={styles.infoNoteText}>
              Accounts are created by your store admin. Contact your hub manager if you can't log in.
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.customerLinkBtn}
          onPress={() => router.replace('/(auth)/login')}
          activeOpacity={0.8}
        >
          <ShoppingBag size={16} color={COLORS.primaryContainer} />
          <Text style={styles.customerLinkText}>Customer Login</Text>
        </TouchableOpacity>
      </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  keyboardContainer: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xl,
    gap: SPACING.lg,
  },
  brandHeader: {
    alignItems: 'center',
    gap: SPACING.xs,
  },
  logoIconBox: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: COLORS.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.level2,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    marginTop: 6,
  },
  badgePillText: {
    fontFamily: TYPOGRAPHY.fontFamily.semibold,
    fontSize: 12,
    color: COLORS.primaryContainer,
  },
  brandTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 22,
    color: '#0F172A',
    marginTop: 4,
  },
  brandSubtitle: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.level1,
  },
  inputGroup: {
    gap: 10,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  inputLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.semibold,
    fontSize: 13,
    color: '#334155',
  },
  changeNumberText: {
    fontFamily: TYPOGRAPHY.fontFamily.semibold,
    fontSize: 12,
    color: COLORS.primaryContainer,
  },
  phoneInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: RADIUS.md,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 12,
    height: 48,
    gap: 10,
  },
  countryCodePill: {
    paddingRight: 10,
    borderRightWidth: 1,
    borderRightColor: '#CBD5E1',
  },
  countryCodeText: {
    fontFamily: TYPOGRAPHY.fontFamily.semibold,
    fontSize: 14,
    color: '#0F172A',
  },
  textInput: {
    flex: 1,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 15,
    color: '#0F172A',
  },
  otpBoxesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  otpBox: {
    flex: 1,
    height: 50,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    backgroundColor: '#F8FAFC',
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 19,
    color: '#0F172A',
  },
  otpBoxFilled: {
    borderColor: COLORS.primaryContainer,
    backgroundColor: '#EFF6FF',
  },
  otpBoxError: {
    borderColor: '#DC2626',
    backgroundColor: '#FEF2F2',
  },
  devHintBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.md,
  },
  devHintText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 12,
    color: '#1E40AF',
  },
  resendRow: {
    alignItems: 'center',
  },
  timerText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 13,
    color: '#64748B',
  },
  resendBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#EFF6FF',
    borderRadius: RADIUS.full,
  },
  resendBtnText: {
    fontFamily: TYPOGRAPHY.fontFamily.semibold,
    fontSize: 13,
    color: COLORS.primaryContainer,
  },
  errorText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 13,
    color: '#DC2626',
  },
  primaryBtn: {
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primaryContainer,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 15,
    color: '#FFFFFF',
  },
  infoNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#F8FAFC',
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  infoNoteText: {
    flex: 1,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: '#64748B',
    lineHeight: 17,
  },
  customerLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
  },
  customerLinkText: {
    fontFamily: TYPOGRAPHY.fontFamily.semibold,
    fontSize: 14,
    color: COLORS.primaryContainer,
  },
});
