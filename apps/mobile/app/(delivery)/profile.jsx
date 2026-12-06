import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  User,
  ShieldCheck,
  Bike,
  FileCheck2,
  PhoneCall,
  LogOut,
  ChevronRight,
  Star,
  Award,
  Building,
  AlertCircle,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { SHADOWS } from '../../src/constants/shadows';
import { Avatar } from '../../src/components/Avatar';
import { Badge } from '../../src/components/Badge';
import { useAuthStore } from '../../src/store/authStore';
import { ScreenContainer } from '../../src/components/ScreenContainer';

export default function PartnerProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    Alert.alert(
      'End Shift & Log Out',
      'Are you sure you want to log out from Fleet Partner duty? Make sure all COD cash has been deposited.',
      [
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
      ]
    );
  };

  const handleCallEmergency = () => {
    Linking.openURL('tel:+919820011223');
  };

  return (
    <ScreenContainer backgroundColor="#FFFFFF" statusBarStyle="dark" edges={['top']}>
      <View style={styles.container}>
        {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Fleet Profile</Text>
          <Text style={styles.headerSubtitle}>
            Driver Identity & Vehicle Compliance
          </Text>
        </View>
        <Badge label="Active Partner" variant="success" size="sm" />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Driver Identity Card */}
        <View style={styles.profileCard}>
          <View style={styles.profileRow}>
            <Avatar
              uri={user?.avatarUrl}
              name={user?.name || 'Delivery Partner'}
              size="lg"
              statusIndicator="online"
            />
            <View style={styles.profileTextCol}>
              <View style={styles.nameRow}>
                <Text style={styles.driverName}>
                  {user?.name || 'Delivery Partner'}
                </Text>
                <ShieldCheck size={16} color="#00563A" />
              </View>
              <Text style={styles.driverId}>
                ID: {user?.id || '—'} {user?.partnerCode ? `• ${user.partnerCode}` : ''}
              </Text>
              <Text style={styles.driverPhone}>{user?.phone || '—'}</Text>
            </View>
          </View>

          {/* Performance Pill Strip */}
          <View style={styles.perfStrip}>
            <View style={styles.perfItem}>
              <Star size={15} color="#D97706" fill="#D97706" />
              <Text style={styles.perfVal}>{user?.rating ?? '—'} ★</Text>
              <Text style={styles.perfLabel}>Rating</Text>
            </View>
            <View style={styles.perfDivider} />
            <View style={styles.perfItem}>
              <Award size={15} color="#00288E" />
              <Text style={styles.perfVal}>{user?.totalDeliveries ?? 0}</Text>
              <Text style={styles.perfLabel}>Total Drops</Text>
            </View>
            <View style={styles.perfDivider} />
            <View style={styles.perfItem}>
              <Building size={15} color="#00563A" />
              <Text style={styles.perfVal}>{user?.hub || 'Assigned'}</Text>
              <Text style={styles.perfLabel}>Cluster</Text>
            </View>
          </View>
        </View>

        {/* Assigned Vehicle Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.iconCircleBlue}>
              <Bike size={18} color="#00288E" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardHeaderTitle}>Vehicle & Cargo Profile</Text>
              <Text style={styles.cardHeaderSub}>Registered Fleet Vehicle</Text>
            </View>
          </View>

          <View style={styles.infoList}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Make & Model</Text>
              <Text style={styles.infoValue}>
                {user?.vehicle?.split('•')[0]?.trim() || '—'}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Vehicle Number Plate</Text>
              <Text style={styles.plateTag}>
                {user?.vehicle?.split('•')[1]?.trim() || '—'}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Commercial Insurance</Text>
              <Text style={styles.infoValuePositive}>Valid (Dec 2027)</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>PUC Emission Certificate</Text>
              <Text style={styles.infoValuePositive}>Compliant</Text>
            </View>
          </View>
        </View>

        {/* KYC Compliance Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.iconCircleGreen}>
              <FileCheck2 size={18} color="#15803D" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardHeaderTitle}>Documents & KYC Compliance</Text>
              <Text style={styles.cardHeaderSub}>Statutory Commercial Driver Approvals</Text>
            </View>
          </View>

          <View style={styles.infoList}>
            <View style={styles.infoRow}>
              <View>
                <Text style={styles.infoLabel}>Driving License</Text>
                <Text style={styles.docSub}>{user?.drivingLicense || 'Verified on file'}</Text>
              </View>
              <Badge label="Verified" variant="success" size="sm" />
            </View>

            <View style={styles.infoRow}>
              <View>
                <Text style={styles.infoLabel}>Aadhaar Biometric KYC</Text>
                <Text style={styles.docSub}>UIDAI Verified</Text>
              </View>
              <Badge label="Verified" variant="success" size="sm" />
            </View>

            <View style={styles.infoRow}>
              <View>
                <Text style={styles.infoLabel}>Police Background Verification</Text>
                <Text style={styles.docSub}>Clearance on file</Text>
              </View>
              <Badge label="Approved" variant="success" size="sm" />
            </View>
          </View>
        </View>

        {/* Emergency Assistance */}
        <TouchableOpacity
          style={styles.emergencyCard}
          onPress={handleCallEmergency}
          activeOpacity={0.8}
        >
          <View style={styles.emergencyIconCircle}>
            <PhoneCall size={20} color="#DC2626" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.emergencyTitle}>24x7 Fleet Emergency Helpline</Text>
            <Text style={styles.emergencySub}>
              Call Operations Desk for route breakdown or customer escalation.
            </Text>
          </View>
          <ChevronRight size={18} color="#DC2626" />
        </TouchableOpacity>

        {/* Logout Button */}
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <LogOut size={18} color="#DC2626" />
          <Text style={styles.logoutBtnText}>End Shift & Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  headerTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 18,
    color: '#0F172A',
  },
  headerSubtitle: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: '#64748B',
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: 40,
    gap: SPACING.md,
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: SPACING.md,
    ...SHADOWS.level1,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  profileTextCol: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  driverName: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 16,
    color: '#0F172A',
  },
  driverId: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 11,
    color: '#00288E',
    marginTop: 2,
  },
  driverPhone: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  perfStrip: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderRadius: RADIUS.md,
    padding: 10,
    alignItems: 'center',
  },
  perfItem: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  perfVal: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#0F172A',
  },
  perfLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 10,
    color: '#64748B',
  },
  perfDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#E2E8F0',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 12,
    ...SHADOWS.level1,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconCircleBlue: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    backgroundColor: '#EEF2FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconCircleGreen: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    backgroundColor: '#DCFCE7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardHeaderTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 14,
    color: '#0F172A',
  },
  cardHeaderSub: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: '#64748B',
  },
  infoList: {
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 8,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 12,
    color: '#475569',
  },
  infoValue: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    color: '#0F172A',
  },
  infoValuePositive: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    color: '#15803D',
  },
  plateTag: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: '#00288E',
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
  },
  docSub: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 10,
    color: '#64748B',
    marginTop: 2,
  },
  emergencyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#FECACA',
    gap: 12,
  },
  emergencyIconCircle: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emergencyTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#991B1B',
  },
  emergencySub: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: '#7F1D1D',
    marginTop: 2,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#DC2626',
    gap: 8,
    marginTop: 4,
  },
  logoutBtnText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 14,
    color: '#DC2626',
  },
});
