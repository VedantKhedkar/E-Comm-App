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
import { ArrowLeft, KeyRound, Phone, Mail, CheckCircle2, ArrowRight } from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { Input } from '../../src/components/Input';
import { Button } from '../../src/components/Button';

import { authService } from '../../src/lib/api/services/authService';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [method, setMethod] = useState('phone'); // 'phone' | 'email'
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSendReset = async () => {
    setError('');
    setSuccessMessage('');

    let target = '';
    if (method === 'phone') {
      const clean = phoneNumber.replace(/\D/g, '');
      if (!clean || clean.length !== 10) {
        setError('Please enter a valid 10-digit mobile number');
        return;
      }
      target = `+91 ${clean}`;
    } else {
      if (!email.trim() || !email.includes('@')) {
        setError('Please enter a valid email address');
        return;
      }
      target = email.trim();
    }

    setIsLoading(true);

    try {
      await authService.forgotPassword({
        target,
        method,
      });

      setSuccessMessage(
        method === 'phone'
          ? `A password reset OTP was sent to ${target}`
          : `Password reset instructions sent to ${target}`
      );
    } catch (err) {
      if (err.status === 404) {
        setError('No active account found with this identifier');
      } else if (err.status === 403) {
        setError('Account is deactivated. Please reach out to customer support.');
      } else if (err.status === 429) {
        setError('Too many requests. Please wait a few minutes before trying again.');
      } else {
        setError(err.message || 'Failed to send password reset instructions');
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

          <View style={styles.iconCircle}>
            <KeyRound size={40} color="#FD761A" strokeWidth={1.8} />
          </View>

          <Text style={styles.heading}>Reset Password</Text>
          <Text style={styles.subheading}>
            Select your preferred recovery channel to receive instructions to reset your account credentials.
          </Text>

          {/* Segmented Control */}
          <View style={styles.tabsContainer}>
            <TouchableOpacity
              style={[styles.tab, method === 'phone' && styles.tabActive]}
              onPress={() => {
                setMethod('phone');
                setError('');
                setSuccessMessage('');
              }}
              activeOpacity={0.8}
            >
              <Phone size={16} color={method === 'phone' ? '#1E40AF' : '#6B7280'} />
              <Text style={[styles.tabText, method === 'phone' && styles.tabTextActive]}>
                Mobile OTP
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tab, method === 'email' && styles.tabActive]}
              onPress={() => {
                setMethod('email');
                setError('');
                setSuccessMessage('');
              }}
              activeOpacity={0.8}
            >
              <Mail size={16} color={method === 'email' ? '#1E40AF' : '#6B7280'} />
              <Text style={[styles.tabText, method === 'email' && styles.tabTextActive]}>
                Email Link
              </Text>
            </TouchableOpacity>
          </View>

          {/* Form input based on tab */}
          {method === 'phone' ? (
            <Input
              label="Registered Mobile Number"
              placeholder="10-digit mobile number"
              keyboardType="phone-pad"
              maxLength={10}
              value={phoneNumber}
              onChangeText={(text) => {
                setPhoneNumber(text);
                if (error) setError('');
              }}
              error={error}
              leftIcon={<Text style={styles.phonePrefix}>+91</Text>}
            />
          ) : (
            <Input
              label="Registered Email Address"
              placeholder="e.g. patron@bharatecommerce.in"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (error) setError('');
              }}
              error={error}
              leftIcon={<Mail size={18} color="#6B7280" />}
            />
          )}

          {successMessage ? (
            <View style={styles.successBox}>
              <CheckCircle2 size={18} color="#059669" />
              <Text style={styles.successText}>{successMessage}</Text>
            </View>
          ) : null}

          <Button
            title="Send Reset Instructions"
            variant="primary"
            size="lg"
            fullWidth
            onPress={handleSendReset}
            loading={isLoading}
            rightIcon={<ArrowRight size={18} color="#FFFFFF" />}
          />
        </View>

        <View style={styles.bottomSection}>
          <TouchableOpacity
            style={styles.backToLoginRow}
            onPress={() => router.replace('/(auth)/login')}
            activeOpacity={0.7}
          >
            <Text style={styles.backToLoginText}>Remembered your credentials?</Text>
            <Text style={styles.backToLoginLink}> Back to Login</Text>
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
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#FFF7ED',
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
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: RADIUS.lg,
    padding: 4,
    gap: 4,
    marginVertical: SPACING.xs,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
  },
  tabActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  tabText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 13,
    color: '#6B7280',
  },
  tabTextActive: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: '#1E40AF',
  },
  phonePrefix: {
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    fontSize: 14,
    color: '#0B1C30',
  },
  successBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#ECFDF5',
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  successText: {
    flex: 1,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 13,
    color: '#059669',
    lineHeight: 18,
  },
  bottomSection: {
    marginTop: SPACING.xl,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  backToLoginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backToLoginText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 14,
    color: '#4B5563',
  },
  backToLoginLink: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 14,
    color: '#1E40AF',
  },
});
