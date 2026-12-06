import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  CheckCircle2,
  Mail,
  Phone,
  User,
  Calendar,
  Save,
  X,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { SHADOWS } from '../../src/constants/shadows';
import { Button } from '../../src/components/Button';
import { Avatar } from '../../src/components/Avatar';
import { ScreenContainer } from '../../src/components/ScreenContainer';
import { useAuthStore } from '../../src/store/authStore';
import { profileService } from '../../src/lib/api/services/profileService';
import { authService } from '../../src/lib/api/services/authService';

function formatIsoDateInput(value) {
  if (!value) return '';
  const d = new Date(value);
  if (isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

function parseDobToIso(input) {
  const trimmed = String(input || '').trim();
  if (!trimmed) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const d = new Date(`${trimmed}T00:00:00.000Z`);
    return isNaN(d.getTime()) ? false : d.toISOString();
  }
  const dmy = trimmed.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (dmy) {
    const d = new Date(`${dmy[3]}-${dmy[2]}-${dmy[1]}T00:00:00.000Z`);
    return isNaN(d.getTime()) ? false : d.toISOString();
  }
  const parsed = new Date(trimmed);
  return isNaN(parsed.getTime()) ? false : parsed.toISOString();
}

export default function EditProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, fetchProfile, updateProfile, setPendingEmail } = useAuthStore();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [gender, setGender] = useState(user?.gender || '');
  const [dob, setDob] = useState(formatIsoDateInput(user?.dateOfBirth));
  const [fieldErrors, setFieldErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Phone change modal state
  const [phoneModalVisible, setPhoneModalVisible] = useState(false);
  const [newPhoneInput, setNewPhoneInput] = useState('');
  const [phoneOtpInput, setPhoneOtpInput] = useState('');
  const [phoneStep, setPhoneStep] = useState('enter_phone'); // 'enter_phone' | 'enter_otp'
  const [phoneModalError, setPhoneModalError] = useState('');
  const [phoneModalLoading, setPhoneModalLoading] = useState(false);

  useEffect(() => {
    fetchProfile().catch(() => {});
  }, []);

  useEffect(() => {
    if (!user) return;
    setName(user.name || '');
    setEmail(user.email || '');
    setPhone(user.phone || '');
    setGender(user.gender || '');
    setDob(formatIsoDateInput(user.dateOfBirth));
  }, [user?.id, user?.name, user?.email, user?.phone, user?.gender, user?.dateOfBirth]);

  const isPhoneVerified = Boolean(user?.phoneVerifiedAt || user?.phoneVerified);
  const isEmailVerified = Boolean(user?.emailVerifiedAt || user?.emailVerified);
  const memberSinceLabel = user?.createdAt
    ? `Member since ${new Date(user.createdAt).toLocaleDateString('en-IN', {
        month: 'short',
        year: 'numeric',
      })}`
    : null;

  const handleSave = async () => {
    const errs = {};
    if (!name.trim()) {
      errs.name = 'Full name is required';
    }
    const trimmedEmail = email.trim();
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errs.email = 'Please enter a valid email address';
    }
    const isoDob = parseDobToIso(dob);
    if (dob.trim() && isoDob === false) {
      errs.dateOfBirth = 'Use YYYY-MM-DD format (e.g. 1995-08-14)';
    }

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      setGeneralError(Object.values(errs)[0]);
      return;
    }

    setFieldErrors({});
    setGeneralError('');
    setSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        email: trimmedEmail || null,
        gender: gender || null,
        dateOfBirth: isoDob || null,
      });
      setSaving(false);
      setSavedSuccess(true);
      setTimeout(() => {
        setSavedSuccess(false);
        router.back();
      }, 900);
    } catch (err) {
      setSaving(false);
      setGeneralError(err.message || 'Failed to update profile.');
      if (err.fieldErrors && typeof err.fieldErrors === 'object') {
        setFieldErrors(err.fieldErrors);
      }
    }
  };

  const handleSendPhoneOtp = async () => {
    const digits = newPhoneInput.replace(/\D/g, '');
    if (digits.length !== 10 || !['6', '7', '8', '9'].includes(digits[0])) {
      setPhoneModalError('Enter a valid 10-digit Indian mobile number');
      return;
    }
    setPhoneModalError('');
    setPhoneModalLoading(true);
    try {
      await profileService.sendPhoneChangeOtp(`+91${digits}`);
      setPhoneStep('enter_otp');
    } catch (err) {
      setPhoneModalError(err.message || 'Failed to send OTP');
    } finally {
      setPhoneModalLoading(false);
    }
  };

  const handleVerifyPhoneChange = async () => {
    const digits = newPhoneInput.replace(/\D/g, '');
    if (phoneOtpInput.trim().length !== 6) {
      setPhoneModalError('Enter the 6-digit OTP sent to your new number');
      return;
    }
    setPhoneModalError('');
    setPhoneModalLoading(true);
    try {
      await updateProfile({
        phone: `+91${digits}`,
        phoneOtp: phoneOtpInput.trim(),
      });
      setPhoneModalVisible(false);
      setPhoneStep('enter_phone');
      setNewPhoneInput('');
      setPhoneOtpInput('');
      Alert.alert('Phone Updated', 'Your mobile number has been verified and updated.');
    } catch (err) {
      setPhoneModalError(err.message || 'Invalid or expired OTP');
    } finally {
      setPhoneModalLoading(false);
    }
  };

  const handleVerifyEmail = async () => {
    const trimmed = email.trim();
    if (!trimmed) {
      setFieldErrors((prev) => ({ ...prev, email: 'Enter an email address first and save' }));
      return;
    }
    try {
      setPendingEmail(trimmed);
      await authService.requestEmailVerification(trimmed);
      router.push('/(auth)/email-verification');
    } catch (err) {
      Alert.alert('Verification Error', err.message || 'Could not send email verification code');
    }
  };

  return (
    <ScreenContainer backgroundColor={COLORS.surfaceCard} statusBarStyle="dark" edges={['top']}>
      <View style={styles.screen}>
        {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          accessibilityLabel="Go back"
        >
          <ArrowLeft size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerTitleCol}>
          <Text style={styles.headerTitle}>Edit Profile</Text>
          <Text style={styles.headerSub}>Personal Information</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Banner with Floating Avatar Assembly */}
        <View style={styles.bannerContainer}>
          <View style={styles.bannerBackground} />
          <View style={styles.avatarAssembly}>
            <View style={styles.avatarWrap}>
              <Avatar uri={user?.avatarUrl} name={name || user?.name} size="xl" />
            </View>

            {(isPhoneVerified || isEmailVerified) ? (
              <View style={styles.verifiedPill}>
                <CheckCircle2 size={12} color={COLORS.tertiaryFixed} />
                <Text style={styles.verifiedPillText}>
                  {isPhoneVerified && isEmailVerified ? 'Phone & Email Verified' : isPhoneVerified ? 'Phone Verified' : 'Email Verified'}
                </Text>
              </View>
            ) : null}
            {memberSinceLabel ? (
              <Text style={styles.memberSinceText}>{memberSinceLabel}</Text>
            ) : null}
          </View>
        </View>

        {generalError ? (
          <View style={{ marginHorizontal: SPACING.screenPadding, marginBottom: SPACING.sm, padding: SPACING.sm, backgroundColor: '#FEF2F2', borderRadius: RADIUS.md, borderWidth: 1, borderColor: '#FECACA' }}>
            <Text style={{ color: '#DC2626', fontSize: 13 }}>{generalError}</Text>
          </View>
        ) : null}

        {/* Form Inputs */}
        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>Personal Details</Text>

          {/* Full Name */}
          <Text style={styles.inputLabel}>Full Name *</Text>
          <View style={styles.inputWrap}>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={(t) => {
                setName(t);
                if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: '' }));
              }}
              placeholder="Enter your full name"
            />
            <User size={18} color={COLORS.textSecondary} style={styles.inputIcon} />
          </View>
          {fieldErrors.name ? <Text style={{ color: '#DC2626', fontSize: 12, marginTop: -8, marginBottom: 10 }}>{fieldErrors.name}</Text> : null}

          {/* Mobile Number */}
          <View style={styles.labelRow}>
            <Text style={styles.inputLabel}>Mobile Number *</Text>
            <TouchableOpacity
              onPress={() => {
                setPhoneStep('enter_phone');
                setPhoneModalError('');
                setPhoneModalVisible(true);
              }}
            >
              <Text style={styles.changeLink}>Change</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.inputWrap}>
            <TextInput
              style={[styles.input, styles.readonlyInput]}
              value={phone}
              editable={false}
              placeholder="No phone set"
            />
            {isPhoneVerified ? (
              <View style={styles.verifiedTag}>
                <CheckCircle2 size={12} color={COLORS.tertiary} />
                <Text style={styles.verifiedTagText}>Verified</Text>
              </View>
            ) : (
              <Phone size={18} color={COLORS.textSecondary} style={styles.inputIcon} />
            )}
          </View>

          {/* Email Address */}
          <View style={styles.labelRow}>
            <Text style={styles.inputLabel}>Email Address</Text>
            {email.trim() && !isEmailVerified ? (
              <TouchableOpacity onPress={handleVerifyEmail}>
                <Text style={styles.changeLink}>Verify</Text>
              </TouchableOpacity>
            ) : null}
          </View>
          <View style={styles.inputWrap}>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={(t) => {
                setEmail(t);
                if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
              }}
              placeholder="Enter email address (optional)"
              keyboardType="email-address"
              autoCapitalize="none"
            />
            {isEmailVerified ? (
              <View style={styles.verifiedTag}>
                <CheckCircle2 size={12} color={COLORS.tertiary} />
                <Text style={styles.verifiedTagText}>Verified</Text>
              </View>
            ) : (
              <Mail size={18} color={COLORS.textSecondary} style={styles.inputIcon} />
            )}
          </View>
          {fieldErrors.email ? <Text style={{ color: '#DC2626', fontSize: 12, marginTop: -8, marginBottom: 10 }}>{fieldErrors.email}</Text> : null}

          {/* Gender */}
          <Text style={styles.inputLabel}>Gender</Text>
          <View style={styles.genderRow}>
            {['Male', 'Female', 'Prefer not to say'].map((g) => (
              <TouchableOpacity
                key={g}
                style={[styles.genderChip, gender === g && styles.genderChipActive]}
                onPress={() => setGender(g)}
              >
                <Text
                  style={[
                    styles.genderText,
                    gender === g && styles.genderTextActive,
                  ]}
                >
                  {g}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Date of Birth */}
          <Text style={styles.inputLabel}>Date of Birth (YYYY-MM-DD)</Text>
          <View style={styles.inputWrap}>
            <TextInput
              style={styles.input}
              value={dob}
              onChangeText={(t) => {
                setDob(t);
                if (fieldErrors.dateOfBirth) setFieldErrors((p) => ({ ...p, dateOfBirth: '' }));
              }}
              placeholder="YYYY-MM-DD"
            />
            <Calendar size={18} color={COLORS.textSecondary} style={styles.inputIcon} />
          </View>
          {fieldErrors.dateOfBirth ? <Text style={{ color: '#DC2626', fontSize: 12, marginTop: -8, marginBottom: 10 }}>{fieldErrors.dateOfBirth}</Text> : null}
        </View>

        {savedSuccess ? (
          <View style={styles.successBanner}>
            <CheckCircle2 size={16} color={COLORS.savingsText} />
            <Text style={styles.successText}>Profile updated successfully!</Text>
          </View>
        ) : null}
      </ScrollView>

      {/* Phone Change Modal */}
      <Modal
        visible={phoneModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPhoneModalVisible(false)}
        statusBarTranslucent={Platform.OS === 'android'}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(11, 28, 48, 0.55)', justifyContent: 'center', padding: SPACING.lg }}>
          <View style={{ backgroundColor: '#FFFFFF', borderRadius: RADIUS.xl, padding: SPACING.lg, gap: SPACING.sm }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ fontSize: 16, fontWeight: '700', color: COLORS.textPrimary }}>
                {phoneStep === 'enter_phone' ? 'Change Mobile Number' : 'Verify New Number'}
              </Text>
              <TouchableOpacity onPress={() => setPhoneModalVisible(false)}>
                <X size={20} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>
            {phoneStep === 'enter_phone' ? (
              <>
                <Text style={{ fontSize: 13, color: COLORS.textSecondary }}>
                  We will send a 6-digit OTP to your new mobile number.
                </Text>
                <TextInput
                  style={{ borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 12, height: 44 }}
                  placeholder="10-digit new mobile number"
                  keyboardType="phone-pad"
                  maxLength={10}
                  value={newPhoneInput}
                  onChangeText={setNewPhoneInput}
                />
              </>
            ) : (
              <>
                <Text style={{ fontSize: 13, color: COLORS.textSecondary }}>
                  Enter the 6-digit OTP sent to +91 {newPhoneInput}.
                </Text>
                <TextInput
                  style={{ borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 12, height: 44, letterSpacing: 4, textAlign: 'center' }}
                  placeholder="6-digit OTP"
                  keyboardType="number-pad"
                  maxLength={6}
                  value={phoneOtpInput}
                  onChangeText={setPhoneOtpInput}
                />
              </>
            )}
            {phoneModalError ? <Text style={{ color: '#DC2626', fontSize: 12 }}>{phoneModalError}</Text> : null}
            <Button
              title={phoneStep === 'enter_phone' ? 'Send OTP' : 'Verify & Update'}
              variant="primary"
              size="md"
              loading={phoneModalLoading}
              onPress={phoneStep === 'enter_phone' ? handleSendPhoneOtp : handleVerifyPhoneChange}
            />
          </View>
        </View>
      </Modal>

      {/* Sticky Save Changes Button */}
      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <Button
          title={saving ? 'Saving...' : 'Save Changes'}
          variant="primary"
          size="lg"
          loading={saving}
          onPress={handleSave}
          leftIcon={<Save size={18} color={COLORS.onPrimary} />}
        />
      </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.screenPadding,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
    backgroundColor: COLORS.surfaceCard,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: {
    padding: SPACING.xs,
    marginRight: SPACING.xs,
  },
  headerTitleCol: {
    flex: 1,
  },
  headerTitle: {
    ...TYPOGRAPHY.headlineSm,
    color: COLORS.textPrimary,
  },
  headerSub: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  scrollContent: {
    paddingBottom: 110,
  },
  bannerContainer: {
    position: 'relative',
    marginBottom: SPACING.lg,
  },
  bannerBackground: {
    height: 110,
    backgroundColor: COLORS.primaryContainer,
  },
  avatarAssembly: {
    alignItems: 'center',
    marginTop: -50,
  },
  avatarWrap: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.surfaceCard,
    padding: 3,
    ...SHADOWS.level2,
    position: 'relative',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 47,
  },
  cameraBtn: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.tertiary,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    gap: 4,
    marginTop: SPACING.sm,
  },
  verifiedPillText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.tertiaryFixed,
    fontWeight: '700',
    fontSize: 10,
  },
  memberSinceText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  formCard: {
    backgroundColor: COLORS.surfaceCard,
    marginHorizontal: SPACING.screenPadding,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.level1,
  },
  sectionTitle: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '700',
    marginBottom: SPACING.sm,
  },
  inputLabel: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontWeight: '700',
    marginTop: SPACING.xs + 2,
    marginBottom: 4,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.xs + 2,
    marginBottom: 4,
  },
  changeLink: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.primary,
    fontWeight: '700',
  },
  inputWrap: {
    position: 'relative',
    justifyContent: 'center',
    marginBottom: SPACING.xs + 2,
  },
  input: {
    height: 44,
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingRight: 40,
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  readonlyInput: {
    backgroundColor: '#F3F4F6',
  },
  inputIcon: {
    position: 'absolute',
    right: SPACING.md,
  },
  verifiedTag: {
    position: 'absolute',
    right: SPACING.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.savingsBg,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  verifiedTagText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.tertiary,
    fontSize: 10,
    fontWeight: '700',
  },
  genderRow: {
    flexDirection: 'row',
    gap: SPACING.xs + 2,
    marginBottom: SPACING.xs + 2,
  },
  genderChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceContainerLow,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  genderChipActive: {
    backgroundColor: COLORS.primaryFixed,
    borderColor: COLORS.primary,
  },
  genderText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  genderTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.savingsBg,
    marginHorizontal: SPACING.screenPadding,
    marginTop: SPACING.md,
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
    gap: 8,
  },
  successText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.savingsText,
    fontWeight: '700',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.surfaceCard,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    padding: SPACING.screenPadding,
    ...SHADOWS.level2,
  },
});
