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
import { ArrowLeft, User, Phone, Mail, Check, ArrowRight } from 'lucide-react-native';
import { SPACING } from '../../src/constants/spacing';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { RADIUS } from '../../src/constants/radius';
import { Input } from '../../src/components/Input';
import { Button } from '../../src/components/Button';
import { ScreenContainer } from '../../src/components/ScreenContainer';
import { useAuthStore } from '../../src/store/authStore';
import { authService } from '../../src/lib/api/services/authService';

export default function RegisterScreen() {
  const router = useRouter();
  const { register, setPendingPhone } = useAuthStore();

  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(true);

  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const validate = () => {
    const errs = {};
    if (!fullName.trim() || fullName.trim().length < 2) {
      errs.fullName = 'Please enter your full name';
    }
    const cleanPhone = phoneNumber.replace(/\D/g, '');
    if (!cleanPhone || cleanPhone.length !== 10 || !['6', '7', '8', '9'].includes(cleanPhone[0])) {
      errs.phoneNumber = 'Enter a valid 10-digit Indian mobile number';
    }
    if (email.trim() && (!email.includes('@') || !email.includes('.'))) {
      errs.email = 'Please enter a valid email address';
    }
    if (!acceptedTerms) {
      errs.terms = 'Please accept the Terms of Use and Privacy Policy to register';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    setIsLoading(true);
    setGeneralError('');

    const cleanDigits = phoneNumber.replace(/\D/g, '');
    const formattedPhone = `+91${cleanDigits}`;

    try {
      await register({
        name: fullName.trim(),
        phone: formattedPhone,
        email: email.trim() || undefined,
      });
      await authService.requestPhoneOtp({ phone: formattedPhone, purpose: 'LOGIN' });
      setPendingPhone(formattedPhone);
      router.push('/(auth)/otp');
    } catch (err) {
      if (err.fieldErrors) {
        setErrors((prev) => ({
          ...prev,
          fullName: err.fieldErrors.name || err.fieldErrors.fullName || prev.fullName,
          phoneNumber: err.fieldErrors.phone || prev.phoneNumber,
          email: err.fieldErrors.email || prev.email,
        }));
      }
      if (err.status === 409) {
        const msg = err.message || 'Account already exists';
        if (msg.toLowerCase().includes('phone')) {
          setErrors((prev) => ({ ...prev, phoneNumber: msg }));
        } else if (msg.toLowerCase().includes('email')) {
          setErrors((prev) => ({ ...prev, email: msg }));
        } else {
          setGeneralError(msg);
        }
      } else if (err.status === 429) {
        setGeneralError('Too many registration attempts. Please try again later.');
      } else {
        const firstFieldMsg = err.fieldErrors && Object.values(err.fieldErrors)[0];
        setGeneralError(firstFieldMsg || err.message || 'Registration failed. Please check your details.');
      }
    } finally {
      setIsLoading(false);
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

          <Text style={styles.heading}>Create Account</Text>
          <Text style={styles.subheading}>
            Enter your details below. We will verify your mobile number with a 6-digit OTP.
          </Text>

          {generalError ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerText}>{generalError}</Text>
            </View>
          ) : null}

          <View style={styles.form}>
            <Input
              label="Full Name"
              placeholder="e.g. Aarav Sharma"
              value={fullName}
              onChangeText={(text) => {
                setFullName(text);
                if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: '' }));
              }}
              error={errors.fullName}
              leftIcon={<User size={18} color="#6B7280" />}
            />

            <Input
              label="Mobile Number (+91)"
              placeholder="10-digit mobile number"
              keyboardType="phone-pad"
              maxLength={10}
              value={phoneNumber}
              onChangeText={(text) => {
                setPhoneNumber(text);
                if (errors.phoneNumber) setErrors((prev) => ({ ...prev, phoneNumber: '' }));
              }}
              error={errors.phoneNumber}
              leftIcon={<Phone size={18} color="#6B7280" />}
            />

            <Input
              label="Email Address (Optional)"
              placeholder="e.g. aarav.sharma@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
              }}
              error={errors.email}
              leftIcon={<Mail size={18} color="#6B7280" />}
            />

            <TouchableOpacity
              style={styles.checkboxRow}
              onPress={() => {
                setAcceptedTerms(!acceptedTerms);
                if (errors.terms) setErrors((prev) => ({ ...prev, terms: '' }));
              }}
              activeOpacity={0.8}
            >
              <View style={[styles.checkbox, acceptedTerms && styles.checkboxActive]}>
                {acceptedTerms && <Check size={14} color="#FFFFFF" strokeWidth={3} />}
              </View>
              <Text style={styles.checkboxLabel}>
                I agree to BharatEcommerce's{' '}
                <Text style={styles.linkText}>Terms of Use</Text> and{' '}
                <Text style={styles.linkText}>Privacy Policy</Text>.
              </Text>
            </TouchableOpacity>
            {errors.terms ? <Text style={styles.inlineError}>{errors.terms}</Text> : null}

            <Button
              title="Send OTP & Register"
              variant="primary"
              size="lg"
              fullWidth
              onPress={handleRegister}
              loading={isLoading}
              rightIcon={<ArrowRight size={18} color="#FFFFFF" />}
            />
          </View>
        </View>

        <View style={styles.bottomSection}>
          <TouchableOpacity
            style={styles.loginRow}
            onPress={() => router.push('/(auth)/login')}
            activeOpacity={0.7}
          >
            <Text style={styles.hasAccountText}>Already have an account?</Text>
            <Text style={styles.loginLink}> Log In</Text>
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
    gap: SPACING.sm,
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
  subheading: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
    marginBottom: SPACING.sm,
  },
  form: {
    gap: SPACING.md,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#9CA3AF',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  checkboxActive: {
    backgroundColor: '#1E40AF',
    borderColor: '#1E40AF',
  },
  checkboxLabel: {
    flex: 1,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 13,
    color: '#4B5563',
    lineHeight: 18,
  },
  linkText: {
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    color: '#1E40AF',
  },
  inlineError: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 13,
    color: '#DC2626',
  },
  bottomSection: {
    marginTop: SPACING.xl,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  hasAccountText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 14,
    color: '#4B5563',
  },
  loginLink: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 14,
    color: '#1E40AF',
  },
  errorBanner: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginVertical: SPACING.xs,
  },
  errorBannerText: {
    color: '#B91C1C',
    fontSize: 13,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
  },
});
