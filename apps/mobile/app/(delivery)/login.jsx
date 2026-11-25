import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Truck,
  ShieldCheck,
  Building2,
  Lock,
  ArrowRight,
  Fingerprint,
  ChevronDown,
  ShoppingBag,
  CheckCircle2,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { SHADOWS } from '../../src/constants/shadows';
import { Badge } from '../../src/components/Badge';
import { useAuthStore } from '../../src/store/authStore';

const HUBS = [
  { id: 'bkc', name: 'Mumbai Central Hub - BKC (MH-01)' },
  { id: 'andheri', name: 'Mumbai Suburban Hub - Andheri (MH-02)' },
  { id: 'vashi', name: 'Navi Mumbai Fulfillment - Vashi (MH-43)' },
  { id: 'pune', name: 'Pune Metro Hub - Shivajinagar (MH-12)' },
];

export default function PartnerLoginScreen() {
  const router = useRouter();
  const { loginAsPartner } = useAuthStore();

  const [mobileNumber, setMobileNumber] = useState('98201 55432');
  const [selectedHub, setSelectedHub] = useState(HUBS[0].name);
  const [authMethod, setAuthMethod] = useState('pin'); // 'pin' | 'otp'
  const [pinDigits, setPinDigits] = useState(['7', '2', '9', '4']);
  const [otpCode, setOtpCode] = useState('123456');
  const [showHubPicker, setShowHubPicker] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSignIn = async () => {
    setLoading(true);
    try {
      const pin = authMethod === 'pin' ? pinDigits.join('') : undefined;
      const otp = authMethod === 'otp' ? otpCode : undefined;
      const cleanPhone = `+91${mobileNumber.replace(/\D/g, '')}`;

      await loginAsPartner({
        mobile: cleanPhone,
        pin,
        otp,
        hub: selectedHub,
      });
      router.replace('/(delivery)');
    } catch (err) {
      Alert.alert('Partner Login Failed', err.message || 'Invalid credentials or inactive partner status.');
    } finally {
      setLoading(false);
    }
  };

  const handleBiometricAuth = () => {
    Alert.alert(
      'Biometric Authorization',
      'Fingerprint identity verified for driver Ramesh Verma (BLC-8841). Logging into duty...',
      [
        {
          text: 'Continue',
          onPress: handleSignIn,
        },
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardContainer}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Brand Header */}
        <View style={styles.brandHeader}>
          <View style={styles.logoIconBox}>
            <Truck size={30} color="#FFFFFF" />
          </View>

          <View style={styles.badgePill}>
            <ShieldCheck size={14} color={COLORS.primaryContainer} />
            <Text style={styles.badgePillText}>Fleet Logistics Portal • India</Text>
          </View>

          <Text style={styles.brandTitle}>Bharat Luxe Commerce</Text>
          <Text style={styles.brandSubtitle}>Fleet & Operations Network</Text>
        </View>

        {/* Welcome Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Partner Sign In</Text>
          <Text style={styles.cardSubtitle}>
            Access your daily dispatches, route manifests & delivery payouts.
          </Text>
        </View>

        {/* Login Form Card */}
        <View style={[styles.card, { gap: SPACING.md }]}>
          {/* Mobile / Partner ID Input */}
          <View style={styles.inputGroup}>
            <View style={styles.labelRow}>
              <Text style={styles.inputLabel}>Registered Mobile / Partner ID</Text>
              <Text style={styles.activeTag}>Active Fleet Member</Text>
            </View>

            <View style={styles.phoneInputRow}>
              <View style={styles.countryCodePill}>
                <Text style={styles.countryCodeText}>+91</Text>
              </View>
              <TextInput
                style={styles.textInput}
                keyboardType="phone-pad"
                value={mobileNumber}
                onChangeText={setMobileNumber}
                placeholder="Enter 10-digit mobile"
                placeholderTextColor="#94A3B8"
              />
              <CheckCircle2 size={18} color="#00563A" />
            </View>

            <Text style={styles.helperText}>
              Fleet Driver: Ramesh Verma (ID: BLC-8841)
            </Text>
          </View>

          {/* Regional Hub Selector */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Assigned Regional Hub</Text>
            <TouchableOpacity
              style={styles.hubSelectBtn}
              onPress={() => setShowHubPicker(!showHubPicker)}
              activeOpacity={0.8}
            >
              <Building2 size={18} color={COLORS.primaryContainer} />
              <Text style={styles.hubSelectText} numberOfLines={1}>
                {selectedHub}
              </Text>
              <ChevronDown size={18} color="#64748B" />
            </TouchableOpacity>

            {showHubPicker && (
              <View style={styles.hubDropdown}>
                {HUBS.map((h) => (
                  <TouchableOpacity
                    key={h.id}
                    style={[
                      styles.hubOption,
                      selectedHub === h.name && styles.hubOptionSelected,
                    ]}
                    onPress={() => {
                      setSelectedHub(h.name);
                      setShowHubPicker(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.hubOptionText,
                        selectedHub === h.name && styles.hubOptionTextSelected,
                      ]}
                    >
                      {h.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Security Authorization */}
          <View style={styles.inputGroup}>
            <View style={styles.labelRow}>
              <Text style={styles.inputLabel}>Security Authorization</Text>
              <TouchableOpacity
                onPress={() =>
                  setAuthMethod(authMethod === 'pin' ? 'otp' : 'pin')
                }
              >
                <Text style={styles.toggleAuthLink}>
                  {authMethod === 'pin' ? 'Login via OTP' : 'Login via PIN'}
                </Text>
              </TouchableOpacity>
            </View>

            {authMethod === 'pin' ? (
              <View style={styles.pinContainer}>
                <View style={styles.pinBoxesRow}>
                  {pinDigits.map((digit, index) => (
                    <View key={index} style={styles.pinBox}>
                      <Text style={styles.pinDigit}>•</Text>
                    </View>
                  ))}
                </View>
                <View style={styles.pinHelperRow}>
                  <Text style={styles.helperText}>4-Digit Driver Security PIN</Text>
                  <TouchableOpacity
                    onPress={() =>
                      Alert.alert(
                        'PIN Reset',
                        'Please contact your cluster hub supervisor (support@fleet.bharatecommerce.com) to reset your delivery PIN.'
                      )
                    }
                  >
                    <Text style={styles.forgotPinLink}>Forgot PIN?</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <View style={styles.otpContainer}>
                <View style={styles.otpInputRow}>
                  <TextInput
                    style={styles.otpInput}
                    keyboardType="number-pad"
                    value={otpCode}
                    onChangeText={setOtpCode}
                    maxLength={6}
                    placeholder="Enter 6-digit OTP"
                  />
                  <Text style={styles.resendTimerText}>Resend (42s)</Text>
                </View>
                <Text style={styles.helperText}>
                  One-Time Password dispatched to +91 {mobileNumber}
                </Text>
              </View>
            )}
          </View>

          {/* Primary Submit Button */}
          <TouchableOpacity
            style={styles.signInBtn}
            onPress={handleSignIn}
            activeOpacity={0.85}
            disabled={loading}
          >
            <Text style={styles.signInBtnText}>
              {loading ? 'Authenticating...' : 'Sign In to Duty'}
            </Text>
            <ArrowRight size={18} color="#FFFFFF" />
          </TouchableOpacity>

          {/* Biometric Button */}
          <TouchableOpacity
            style={styles.biometricBtn}
            onPress={handleBiometricAuth}
            activeOpacity={0.8}
          >
            <Fingerprint size={20} color={COLORS.primaryContainer} />
            <Text style={styles.biometricBtnText}>Biometric Quick Unlock</Text>
          </TouchableOpacity>
        </View>

        {/* Back to Customer App */}
        <TouchableOpacity
          style={styles.customerPortalLink}
          onPress={() => router.replace('/(tabs)')}
          activeOpacity={0.7}
        >
          <ShoppingBag size={16} color="#00288E" />
          <Text style={styles.customerPortalText}>
            Switch to Customer Shopping App
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardContainer: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    padding: SPACING.md,
    paddingTop: 48,
    paddingBottom: 40,
    gap: SPACING.md,
  },
  brandHeader: {
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  logoIconBox: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.xl,
    backgroundColor: '#1E40AF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
    ...SHADOWS.level1,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    backgroundColor: '#EFF6FF',
    marginBottom: 6,
  },
  badgePillText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 10,
    color: '#00288E',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  brandTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 24,
    color: '#0F172A',
  },
  brandSubtitle: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.level1,
  },
  cardTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 18,
    color: '#0F172A',
  },
  cardSubtitle: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 13,
    color: '#64748B',
    marginTop: 4,
    lineHeight: 18,
  },
  inputGroup: {
    gap: 6,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  inputLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 13,
    color: '#334155',
  },
  activeTag: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: '#00288E',
  },
  phoneInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: SPACING.sm,
    gap: 8,
  },
  countryCodePill: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
  },
  countryCodeText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 14,
    color: '#0F172A',
  },
  textInput: {
    flex: 1,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 14,
    color: '#0F172A',
  },
  helperText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: '#64748B',
  },
  hubSelectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: SPACING.md,
    gap: 10,
  },
  hubSelectText: {
    flex: 1,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 13,
    color: '#0F172A',
  },
  hubDropdown: {
    marginTop: 4,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    ...SHADOWS.level2,
  },
  hubOption: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  hubOptionSelected: {
    backgroundColor: '#EEF2FF',
  },
  hubOptionText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 13,
    color: '#334155',
  },
  hubOptionTextSelected: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: '#00288E',
  },
  toggleAuthLink: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    color: '#00288E',
  },
  pinContainer: {
    gap: 8,
  },
  pinBoxesRow: {
    flexDirection: 'row',
    gap: 10,
  },
  pinBox: {
    flex: 1,
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pinDigit: {
    fontSize: 24,
    color: '#0F172A',
  },
  pinHelperRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  forgotPinLink: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: '#D97706',
  },
  otpContainer: {
    gap: 6,
  },
  otpInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: SPACING.md,
  },
  otpInput: {
    flex: 1,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 16,
    color: '#0F172A',
    letterSpacing: 2,
  },
  resendTimerText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    color: '#00288E',
  },
  signInBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: '#1E40AF',
    gap: 8,
    marginTop: 4,
    ...SHADOWS.level1,
  },
  signInBtnText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 15,
    color: '#FFFFFF',
  },
  biometricBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    gap: 8,
  },
  biometricBtnText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#1E40AF',
  },
  customerPortalLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    gap: 6,
  },
  customerPortalText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#00288E',
  },
});
