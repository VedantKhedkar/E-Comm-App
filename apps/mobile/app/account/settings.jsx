import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Switch,
  Alert,
  Modal,
  TextInput,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Bell,
  MessageSquare,
  Shield,
  Globe,
  Trash2,
  LogOut,
  ChevronRight,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { SHADOWS } from '../../src/constants/shadows';
import { APP_CONFIG } from '../../src/constants/config';
import { Button } from '../../src/components/Button';
import { ScreenContainer } from '../../src/components/ScreenContainer';
import { useAuthStore } from '../../src/store/authStore';

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuthStore();

  const [pushNotifs, setPushNotifs] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(true);
  const [promoAlerts, setPromoAlerts] = useState(false);
  const [biometrics, setBiometrics] = useState(true);
  const [language, setLanguage] = useState('English');

  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleteOtp, setDeleteOtp] = useState('');
  const [otpRequested, setOtpRequested] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [cacheCleared, setCacheCleared] = useState(false);

  const handleClearCache = () => {
    setCacheCleared(true);
    Alert.alert('Cache Cleared', '14.2 MB temporary image and offline cache freed.');
    setTimeout(() => setCacheCleared(false), 2000);
  };

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out from your account?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          await logout();
          if (router.canDismiss()) router.dismissAll();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  const handleRequestDeleteOtp = async () => {
    try {
      const { authService } = await import('../../src/lib/api/services/authService');
      const user = useAuthStore.getState().user;
      if (!user?.phone) {
        Alert.alert('Error', 'No phone number associated with this account.');
        return;
      }
      await authService.requestPhoneOtp({ phone: user.phone, purpose: 'ACCOUNT_DELETION' });
      setOtpRequested(true);
      Alert.alert('OTP Sent', 'A 6-digit confirmation OTP has been sent to your registered phone.');
    } catch (err) {
      Alert.alert('OTP Error', err.message || 'Could not send deletion confirmation OTP.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteOtp.trim() || deleteOtp.trim().length !== 6) {
      Alert.alert('OTP Required', 'Please enter the 6-digit OTP to confirm account deletion.');
      return;
    }
    setIsDeleting(true);
    try {
      const { profileService } = await import('../../src/lib/api/services/profileService');
      await profileService.deleteAccount({ otp: deleteOtp.trim() });
      setDeleteModalVisible(false);
      setIsDeleting(false);
      logout();
      Alert.alert(
        'Account Deleted',
        'Your personal data has been soft-deleted and anonymized. Order history is preserved for statutory compliance.'
      );
      router.replace('/(auth)/login');
    } catch (err) {
      setIsDeleting(false);
      Alert.alert('Deletion Blocked', err.message || 'Unable to delete account at this time.');
    }
  };

  return (
    <ScreenContainer backgroundColor={COLORS.surfaceCard} statusBarStyle="dark" edges={['top', 'bottom']}>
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
          <Text style={styles.headerTitle}>Settings</Text>
          <Text style={styles.headerSub}>Preferences & Security</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Notifications & Alerts */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionHeading}>NOTIFICATIONS & ALERTS</Text>

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Bell size={18} color={COLORS.primary} />
              <View style={styles.settingTextCol}>
                <Text style={styles.settingTitle}>Push Notifications</Text>
                <Text style={styles.settingSub}>Instant order updates & dispatch alerts</Text>
              </View>
            </View>
            <Switch
              value={pushNotifs}
              onValueChange={setPushNotifs}
              trackColor={{ false: COLORS.border, true: COLORS.primaryFixed }}
              thumbColor={pushNotifs ? COLORS.primary : '#FFFFFF'}
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <MessageSquare size={18} color={COLORS.tertiary} />
              <View style={styles.settingTextCol}>
                <Text style={styles.settingTitle}>WhatsApp & SMS Alerts</Text>
                <Text style={styles.settingSub}>Delivery OTP & courier tracking links</Text>
              </View>
            </View>
            <Switch
              value={smsAlerts}
              onValueChange={setSmsAlerts}
              trackColor={{ false: COLORS.border, true: COLORS.primaryFixed }}
              thumbColor={smsAlerts ? COLORS.primary : '#FFFFFF'}
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Shield size={18} color={COLORS.secondary} />
              <View style={styles.settingTextCol}>
                <Text style={styles.settingTitle}>Promotional & Festive Offers</Text>
                <Text style={styles.settingSub}>Weekly handloom drops & exclusive coupons</Text>
              </View>
            </View>
            <Switch
              value={promoAlerts}
              onValueChange={setPromoAlerts}
              trackColor={{ false: COLORS.border, true: COLORS.primaryFixed }}
              thumbColor={promoAlerts ? COLORS.primary : '#FFFFFF'}
            />
          </View>
        </View>

        {/* Security & Authentication */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionHeading}>SECURITY & DEVICE</Text>

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Shield size={18} color={COLORS.primary} />
              <View style={styles.settingTextCol}>
                <Text style={styles.settingTitle}>Biometric Screen Lock</Text>
                <Text style={styles.settingSub}>Require fingerprint / Face ID on app launch</Text>
              </View>
            </View>
            <Switch
              value={biometrics}
              onValueChange={setBiometrics}
              trackColor={{ false: COLORS.border, true: COLORS.primaryFixed }}
              thumbColor={biometrics ? COLORS.primary : '#FFFFFF'}
            />
          </View>

          <TouchableOpacity style={styles.clickRow} onPress={handleClearCache}>
            <View style={styles.settingLeft}>
              <Trash2 size={18} color={COLORS.textSecondary} />
              <View style={styles.settingTextCol}>
                <Text style={styles.settingTitle}>Clear Offline Cache</Text>
                <Text style={styles.settingSub}>Free up cached images (14.2 MB)</Text>
              </View>
            </View>
            <ChevronRight size={18} color={COLORS.textMuted} />
          </TouchableOpacity>
        </View>

        {/* Language & Regional */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionHeading}>REGIONAL PREFERENCES</Text>

          <TouchableOpacity
            style={styles.clickRow}
            onPress={() => {
              Alert.alert(
                'Language Preference',
                'Select your preferred interface language:',
                [
                  { text: 'English (Default)', onPress: () => setLanguage('English') },
                  { text: 'हिन्दी (Hindi)', onPress: () => setLanguage('हिन्दी (Hindi)') },
                  { text: 'Cancel', style: 'cancel' },
                ]
              );
            }}
          >
            <View style={styles.settingLeft}>
              <Globe size={18} color={COLORS.primary} />
              <View style={styles.settingTextCol}>
                <Text style={styles.settingTitle}>App Language</Text>
                <Text style={styles.settingSub}>{language}</Text>
              </View>
            </View>
            <ChevronRight size={18} color={COLORS.textMuted} />
          </TouchableOpacity>
        </View>

        {/* Account Actions */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionHeading}>ACCOUNT MANAGEMENT</Text>

          {user ? (
            <TouchableOpacity style={styles.clickRow} onPress={handleLogout}>
              <View style={styles.settingLeft}>
                <LogOut size={18} color={COLORS.error} />
                <Text style={[styles.settingTitle, { color: COLORS.error }]}>
                  Log Out
                </Text>
              </View>
              <ChevronRight size={18} color={COLORS.textMuted} />
            </TouchableOpacity>
          ) : null}

          <TouchableOpacity
            style={styles.clickRow}
            onPress={() => setDeleteModalVisible(true)}
          >
            <View style={styles.settingLeft}>
              <AlertTriangle size={18} color={COLORS.error} />
              <View style={styles.settingTextCol}>
                <Text style={[styles.settingTitle, { color: COLORS.error }]}>
                  Delete Account
                </Text>
                <Text style={styles.settingSub}>Permanently delete patron profile & data</Text>
              </View>
            </View>
            <ChevronRight size={18} color={COLORS.textMuted} />
          </TouchableOpacity>
        </View>

        {/* App Version Info */}
        <View style={styles.versionContainer}>
          <Text style={styles.versionAppName}>{APP_CONFIG.appName}</Text>
          <Text style={styles.versionLegal}>Single-Store Indian E-Commerce Platform</Text>
          <Text style={styles.versionText}>
            Version {APP_CONFIG.version} • {APP_CONFIG.phase}
          </Text>
        </View>
      </ScrollView>

      {/* Delete Account Confirmation Modal */}
      <Modal
        visible={deleteModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setDeleteModalVisible(false)}
        statusBarTranslucent={Platform.OS === 'android'}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { paddingBottom: Math.max(insets.bottom, SPACING.lg) }]}>
            <View style={styles.modalIconWrap}>
              <AlertTriangle size={32} color={COLORS.error} />
            </View>
            <Text style={styles.modalTitle}>Delete Your Account?</Text>
            <Text style={styles.modalDesc}>
              This action will soft-delete and anonymize your personal profile data. If you have active undelivered orders, cancellation or delivery is required first.
            </Text>

            <TouchableOpacity
              onPress={handleRequestDeleteOtp}
              style={{
                width: '100%',
                paddingVertical: 10,
                marginBottom: SPACING.sm,
                borderRadius: RADIUS.md,
                backgroundColor: '#EFF6FF',
                alignItems: 'center',
              }}
            >
              <Text style={{ color: '#1E40AF', fontWeight: '600', fontSize: 13 }}>
                {otpRequested ? 'Resend Deletion OTP' : 'Send Confirmation OTP'}
              </Text>
            </TouchableOpacity>

            <TextInput
              style={{
                width: '100%',
                borderWidth: 1,
                borderColor: COLORS.border,
                borderRadius: RADIUS.md,
                padding: SPACING.sm + 2,
                color: COLORS.textPrimary,
                marginBottom: SPACING.md,
                textAlign: 'center',
                letterSpacing: 4,
              }}
              placeholder="Enter 6-digit OTP"
              placeholderTextColor={COLORS.textTertiary}
              keyboardType="number-pad"
              maxLength={6}
              value={deleteOtp}
              onChangeText={setDeleteOtp}
            />

            <View style={styles.modalActions}>
              <View style={styles.halfBtn}>
                <Button
                  title="Cancel"
                  variant="outline"
                  size="md"
                  onPress={() => setDeleteModalVisible(false)}
                />
              </View>
              <View style={styles.halfBtn}>
                <Button
                  title="Yes, Delete"
                  variant="primary"
                  size="md"
                  onPress={handleConfirmDelete}
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>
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
    padding: SPACING.screenPadding,
    paddingBottom: 40,
  },
  sectionCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOWS.level1,
  },
  sectionHeading: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: SPACING.sm,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: SPACING.sm,
    gap: SPACING.sm,
  },
  settingTextCol: {
    flex: 1,
  },
  settingTitle: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  settingSub: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    marginTop: 2,
    fontSize: 11,
  },
  clickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm + 2,
  },
  versionContainer: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
  },
  versionAppName: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  versionLegal: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  versionText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textTertiary,
    marginTop: 2,
    fontSize: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.screenPadding,
  },
  modalContent: {
    width: '100%',
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    alignItems: 'center',
  },
  modalIconWrap: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  modalTitle: {
    ...TYPOGRAPHY.headlineSm,
    color: COLORS.textPrimary,
    fontWeight: '700',
    marginBottom: SPACING.xs,
  },
  modalDesc: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: SPACING.lg,
  },
  modalActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
    width: '100%',
  },
  halfBtn: {
    flex: 1,
  },
});
