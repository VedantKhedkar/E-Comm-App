import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  TextInput,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  Mail,
  Phone,
  User,
  Calendar,
  Save,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { SHADOWS } from '../../src/constants/shadows';
import { Button } from '../../src/components/Button';
import { useAuthStore } from '../../src/store/authStore';

export default function EditProfileScreen() {
  const router = useRouter();
  const { user, updateUser } = useAuthStore();

  const [name, setName] = useState(user?.name || 'Rahul Sharma');
  const [email, setEmail] = useState(user?.email || 'rahul.sharma@gmail.com');
  const [phone, setPhone] = useState(user?.phone || '+91 98765 43210');
  const [gender, setGender] = useState('Male');
  const [dob, setDob] = useState('14 Aug 1992');
  const [avatar, setAvatar] = useState(
    user?.avatarUrl ||
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80'
  );
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handlePickAvatar = () => {
    // Cycle between avatars
    const options = [
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80',
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80',
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&q=80',
    ];
    const nextIdx = (options.indexOf(avatar) + 1) % options.length;
    setAvatar(options[nextIdx]);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Validation Error', 'Please enter your full name.');
      return;
    }

    setSaving(true);
    try {
      const { profileService } = await import('../../src/lib/api/services/profileService');
      await profileService.updateProfile({
        name: name.trim(),
        email: email.trim(),
        gender,
        dateOfBirth: dob,
      });
      updateUser({
        name: name.trim(),
        email: email.trim(),
        avatarUrl: avatar,
      });
      setSaving(false);
      setSavedSuccess(true);
      setTimeout(() => {
        setSavedSuccess(false);
        router.back();
      }, 1000);
    } catch (err) {
      setSaving(false);
      Alert.alert('Update Failed', err.message || 'Failed to update profile.');
    }
  };

  return (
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
          <Text style={styles.headerSub}>Personal Information & KYC</Text>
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
              <Image source={{ uri: avatar }} style={styles.avatarImage} />
              <TouchableOpacity
                style={styles.cameraBtn}
                onPress={handlePickAvatar}
                activeOpacity={0.8}
              >
                <Camera size={16} color={COLORS.onPrimary} />
              </TouchableOpacity>
            </View>

            <View style={styles.verifiedPill}>
              <CheckCircle2 size={12} color={COLORS.tertiaryFixed} />
              <Text style={styles.verifiedPillText}>Bharat Patron Verified</Text>
            </View>
            <Text style={styles.memberSinceText}>Member since Nov 2021</Text>
          </View>
        </View>

        {/* Form Inputs */}
        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>Personal Details</Text>

          {/* Full Name */}
          <Text style={styles.inputLabel}>Full Legal Name *</Text>
          <View style={styles.inputWrap}>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Full Name"
            />
            <User size={18} color={COLORS.textSecondary} style={styles.inputIcon} />
          </View>

          {/* Mobile Number */}
          <View style={styles.labelRow}>
            <Text style={styles.inputLabel}>Mobile Number *</Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/otp')}>
              <Text style={styles.changeLink}>Change</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.inputWrap}>
            <TextInput
              style={[styles.input, styles.readonlyInput]}
              value={phone}
              editable={false}
            />
            <View style={styles.verifiedTag}>
              <CheckCircle2 size={12} color={COLORS.tertiary} />
              <Text style={styles.verifiedTagText}>Verified</Text>
            </View>
          </View>

          {/* Email Address */}
          <View style={styles.labelRow}>
            <Text style={styles.inputLabel}>Email Address *</Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/email-verification')}>
              <Text style={styles.changeLink}>Change</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.inputWrap}>
            <TextInput
              style={[styles.input, styles.readonlyInput]}
              value={email}
              editable={false}
            />
            <View style={styles.verifiedTag}>
              <CheckCircle2 size={12} color={COLORS.tertiary} />
              <Text style={styles.verifiedTagText}>Verified</Text>
            </View>
          </View>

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
          <Text style={styles.inputLabel}>Date of Birth</Text>
          <View style={styles.inputWrap}>
            <TextInput
              style={styles.input}
              value={dob}
              onChangeText={setDob}
              placeholder="DD MMM YYYY"
            />
            <Calendar size={18} color={COLORS.textSecondary} style={styles.inputIcon} />
          </View>
        </View>

        {savedSuccess ? (
          <View style={styles.successBanner}>
            <CheckCircle2 size={16} color={COLORS.savingsText} />
            <Text style={styles.successText}>Profile updated successfully!</Text>
          </View>
        ) : null}
      </ScrollView>

      {/* Sticky Save Changes Button */}
      <View style={styles.bottomBar}>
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
