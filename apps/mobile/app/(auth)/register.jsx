import React, { useState } from 'react';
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
import { ArrowLeft, User, Phone, Mail, Lock, Eye, EyeOff, Check, ArrowRight } from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { Input } from '../../src/components/Input';
import { Button } from '../../src/components/Button';
import { useAuthStore } from '../../src/store/authStore';

export default function RegisterScreen() {
  const router = useRouter();
  const { register, setPendingEmail } = useAuthStore();

  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [whatsAppOptIn, setWhatsAppOptIn] = useState(true);

  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const calculatePasswordStrength = (pwd) => {
    if (!pwd) return { label: '', color: '#E5E7EB', score: 0 };
    let score = 0;
    if (pwd.length >= 6) score++;
    if (pwd.length >= 8) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[A-Z]/.test(pwd) || /[^A-Za-z0-9]/.test(pwd)) score++;

    if (score <= 1) return { label: 'Weak', color: '#EF4444', score: 1 };
    if (score <= 3) return { label: 'Fair', color: '#F59E0B', score: 2 };
    return { label: 'Strong', color: '#10B981', score: 3 };
  };

  const strength = calculatePasswordStrength(password);

  const validate = () => {
    const errs = {};
    if (!fullName.trim() || fullName.trim().length < 2) {
      errs.fullName = 'Please enter your full name';
    }
    const cleanPhone = phoneNumber.replace(/\D/g, '');
    if (!cleanPhone || cleanPhone.length !== 10) {
      errs.phoneNumber = 'Enter a valid 10-digit mobile number';
    }
    if (!email.trim() || !email.includes('@') || !email.includes('.')) {
      errs.email = 'Please enter a valid email address';
    }
    if (!password || password.length < 8) {
      errs.password = 'Password must be at least 8 characters with upper, lower, & numbers';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    setIsLoading(true);
    setGeneralError('');

    try {
      await register({
        name: fullName.trim(),
        phone: `+91 ${phoneNumber.trim()}`,
        email: email.trim(),
        password,
      });
      setPendingEmail(email.trim());
      router.push('/(auth)/email-verification');
    } catch (err) {
      if (err.fieldErrors) {
        setErrors((prev) => ({
          ...prev,
          fullName: err.fieldErrors.name || err.fieldErrors.fullName || prev.fullName,
          phoneNumber: err.fieldErrors.phone || prev.phoneNumber,
          email: err.fieldErrors.email || prev.email,
          password: err.fieldErrors.password || prev.password,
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

          <Text style={styles.heading}>Create Account</Text>
          <Text style={styles.subheading}>
            Join over 2,00,000+ patrons enjoying direct artisan and manufacturer prices.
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
              label="Mobile Number"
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
              label="Email Address"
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

            <View>
              <Input
                label="Password"
                placeholder="At least 6 characters"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                }}
                error={errors.password}
                leftIcon={<Lock size={18} color="#6B7280" />}
                rightIcon={
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} hitSlop={8}>
                    {showPassword ? (
                      <EyeOff size={18} color="#6B7280" />
                    ) : (
                      <Eye size={18} color="#6B7280" />
                    )}
                  </TouchableOpacity>
                }
              />

              {password ? (
                <View style={styles.strengthRow}>
                  <View style={styles.strengthBars}>
                    <View
                      style={[
                        styles.bar,
                        { backgroundColor: strength.score >= 1 ? strength.color : '#E5E7EB' },
                      ]}
                    />
                    <View
                      style={[
                        styles.bar,
                        { backgroundColor: strength.score >= 2 ? strength.color : '#E5E7EB' },
                      ]}
                    />
                    <View
                      style={[
                        styles.bar,
                        { backgroundColor: strength.score >= 3 ? strength.color : '#E5E7EB' },
                      ]}
                    />
                  </View>
                  <Text style={[styles.strengthLabel, { color: strength.color }]}>
                    {strength.label}
                  </Text>
                </View>
              ) : null}
            </View>

            <Input
              label="Referral Code (Optional)"
              placeholder="e.g. BHARAT2025"
              autoCapitalize="characters"
              value={referralCode}
              onChangeText={setReferralCode}
            />

            {/* WhatsApp updates consent */}
            <TouchableOpacity
              style={styles.checkboxRow}
              onPress={() => setWhatsAppOptIn(!whatsAppOptIn)}
              activeOpacity={0.8}
            >
              <View style={[styles.checkbox, whatsAppOptIn && styles.checkboxActive]}>
                {whatsAppOptIn && <Check size={14} color="#FFFFFF" strokeWidth={3} />}
              </View>
              <Text style={styles.checkboxLabel}>
                Receive order dispatch alerts and exclusive festive coupons on WhatsApp
              </Text>
            </TouchableOpacity>

            <Button
              title="Create Account"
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
    gap: SPACING.sm,
  },
  strengthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: 4,
    marginBottom: SPACING.xs,
  },
  strengthBars: {
    flex: 1,
    flexDirection: 'row',
    gap: 4,
  },
  bar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  strengthLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    fontSize: 11,
    width: 50,
    textAlign: 'right',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    marginVertical: SPACING.xs,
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
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  checkboxLabel: {
    flex: 1,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 13,
    color: '#4B5563',
    lineHeight: 18,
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
    marginVertical: SPACING.sm,
  },
  errorBannerText: {
    color: '#B91C1C',
    fontSize: 13,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
  },
});
