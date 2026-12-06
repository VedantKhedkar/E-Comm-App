import React, { useState } from 'react';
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
import { ShieldCheck, ArrowRight, UserCheck, Truck, Check, Phone } from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { Input } from '../../src/components/Input';
import { Button } from '../../src/components/Button';
import { useAuthStore } from '../../src/store/authStore';
import { authService } from '../../src/lib/api/services/authService';
import { ScreenContainer } from '../../src/components/ScreenContainer';

export default function LoginScreen() {
  const router = useRouter();
  const { setPendingPhone, continueAsGuest } = useAuthStore();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const validatePhone = (num) => {
    const cleaned = num.replace(/\D/g, '');
    if (!cleaned) return 'Mobile number is required';
    if (cleaned.length !== 10) return 'Please enter a valid 10-digit mobile number';
    if (!['6', '7', '8', '9'].includes(cleaned[0])) {
      return 'Indian mobile numbers start with 6, 7, 8, or 9';
    }
    return '';
  };

  const handleSendOtp = async () => {
    const err = validatePhone(phoneNumber);
    if (err) {
      setError(err);
      return;
    }
    if (!acceptedTerms) {
      setError('Please accept the Terms of Use and Privacy Policy to continue.');
      return;
    }
    setError('');
    setIsLoading(true);

    const rawDigits = phoneNumber.replace(/\D/g, '');
    const formattedPhone = `+91${rawDigits}`;
    setPendingPhone(formattedPhone);

    try {
      await authService.requestPhoneOtp({ phone: formattedPhone, purpose: 'LOGIN' });
      router.push('/(auth)/otp');
    } catch (apiErr) {
      if (apiErr.status === 404) {
        setError('No account found, please register');
      } else if (apiErr.status === 429) {
        setError('Too many OTP requests. Please wait a moment before trying again.');
      } else if (apiErr.status === 403) {
        setError('Account is blocked or deactivated. Please contact support.');
      } else if (apiErr.status === 423) {
        setError('Account is temporarily locked. Please try again later.');
      } else {
        setError(apiErr.message || 'Failed to send verification code. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGuestEntry = () => {
    continueAsGuest();
    router.replace('/(tabs)');
  };

  return (
    <ScreenContainer backgroundColor="#FFFFFF" statusBarStyle="dark" edges={['top']}>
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
          <View style={styles.badgeRow}>
            <View style={styles.brandBadge}>
              <Text style={styles.brandBadgeText}>BharatEcommerce</Text>
            </View>
            <View style={styles.secureBadge}>
              <ShieldCheck size={14} color="#059669" />
              <Text style={styles.secureBadgeText}>100% Safe Login</Text>
            </View>
          </View>

          <Text style={styles.heading}>Enter Mobile Number</Text>
          <Text style={styles.subheading}>
            We will send a 6-digit verification code to your number to securely log you in.
          </Text>

          <View style={styles.inputContainer}>
            <View style={styles.phoneInputRow}>
              <View style={styles.countryCodeBox}>
                <Phone size={14} color={COLORS.primary} />
                <Text style={styles.countryCodeText}>+91</Text>
              </View>

              <View style={styles.flexInput}>
                <Input
                  placeholder="98765 43210"
                  keyboardType="phone-pad"
                  maxLength={10}
                  value={phoneNumber}
                  onChangeText={(text) => {
                    setPhoneNumber(text);
                    if (error) setError('');
                  }}
                />
              </View>
            </View>
            {error ? <Text style={styles.inlineError}>{error}</Text> : null}
          </View>

          <TouchableOpacity
            style={styles.checkboxRow}
            onPress={() => {
              setAcceptedTerms(!acceptedTerms);
              if (error) setError('');
            }}
            activeOpacity={0.8}
          >
            <View style={[styles.checkbox, acceptedTerms && styles.checkboxActive]}>
              {acceptedTerms && <Check size={14} color="#FFFFFF" strokeWidth={3} />}
            </View>
            <Text style={styles.termsText}>
              I agree to BharatEcommerce's{' '}
              <Text style={styles.linkText}>Terms of Use</Text> and{' '}
              <Text style={styles.linkText}>Privacy Policy</Text>.
            </Text>
          </TouchableOpacity>

          <Button
            title="Send OTP"
            variant="primary"
            size="lg"
            fullWidth
            onPress={handleSendOtp}
            loading={isLoading}
            rightIcon={<ArrowRight size={18} color="#FFFFFF" />}
          />
        </View>

        <View style={styles.bottomSection}>
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerLabel}>OR</Text>
            <View style={styles.dividerLine} />
          </View>

          <TouchableOpacity
            style={styles.guestButton}
            onPress={handleGuestEntry}
            activeOpacity={0.8}
          >
            <UserCheck size={18} color="#1E40AF" />
            <Text style={styles.guestButtonText}>Continue as guest</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.footerLinkRow}
            onPress={() => router.push('/(auth)/register')}
            activeOpacity={0.7}
          >
            <Text style={styles.footerMutedText}>New here?</Text>
            <Text style={styles.footerPrimaryLink}> Register</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.partnerLoginButton}
            onPress={() => router.push('/(delivery-auth)/login')}
            activeOpacity={0.8}
          >
            <Truck size={17} color="#FD761A" />
            <Text style={styles.partnerLoginButtonText}>Delivery partner? Log in here</Text>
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
    paddingTop: SPACING['3xl'],
    paddingBottom: SPACING.xl,
  },
  topSection: {
    gap: SPACING.md,
  },
  badgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  brandBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  brandBadgeText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    color: '#1E40AF',
  },
  secureBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  secureBadgeText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 11,
    color: '#059669',
  },
  heading: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 24,
    color: '#0B1C30',
  },
  subheading: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
    marginBottom: SPACING.xs,
  },
  inputContainer: {
    gap: 6,
  },
  phoneInputRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },
  countryCodeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 48,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#F9FAFB',
  },
  flagText: {
    fontSize: 18,
  },
  countryCodeText: {
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    fontSize: 15,
    color: '#0B1C30',
  },
  flexInput: {
    flex: 1,
  },
  inlineError: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 13,
    color: '#DC2626',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#9CA3AF',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 1,
  },
  checkboxActive: {
    backgroundColor: '#1E40AF',
    borderColor: '#1E40AF',
  },
  termsText: {
    flex: 1,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 18,
  },
  linkText: {
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    color: '#1E40AF',
  },
  bottomSection: {
    gap: SPACING.md,
    marginTop: SPACING.xl,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  dividerLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 12,
    color: '#9CA3AF',
  },
  guestButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    height: 48,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: '#1E40AF',
    backgroundColor: '#EFF6FF',
  },
  guestButtonText: {
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    fontSize: 14,
    color: '#1E40AF',
  },
  footerLinkRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING.xs,
  },
  footerMutedText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 14,
    color: '#4B5563',
  },
  footerPrimaryLink: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 14,
    color: '#1E40AF',
  },
  partnerLoginButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    height: 44,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: '#FD761A',
    backgroundColor: '#FFF7ED',
  },
  partnerLoginButtonText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#FD761A',
  },
});
