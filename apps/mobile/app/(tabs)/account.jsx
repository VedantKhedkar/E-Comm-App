import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Package,
  MapPin,
  Palette,
  CreditCard,
  Headphones,
  FileText,
  ChevronRight,
  Sparkles,
  Coins,
  LogOut,
  LogIn,
  UserPlus,
  Bell,
  Settings,
  User,
  MessageSquare,
  Edit2,
  Layers,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { SHADOWS } from '../../src/constants/shadows';
import { APP_CONFIG } from '../../src/constants/config';
import { Header } from '../../src/components/Header';
import { Avatar } from '../../src/components/Avatar';
import { Badge } from '../../src/components/Badge';
import { Button } from '../../src/components/Button';
import { useAuthStore } from '../../src/store/authStore';

export default function AccountScreen() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    router.replace('/(auth)/login');
  };

  const accountSections = [
    {
      title: 'Profile & App Preferences',
      badge: 'Phase 04 Live',
      items: [
        {
          id: 'edit_profile',
          title: 'Edit Personal Profile',
          subtitle: 'Name, verified phone, email & avatar',
          icon: <User size={20} color={COLORS.primaryContainer} />,
          onPress: () => router.push('/account/edit-profile'),
        },
        {
          id: 'notifications',
          title: 'Notification Center',
          subtitle: 'Order tracking alerts, offers & updates',
          icon: <Bell size={20} color={COLORS.primaryContainer} />,
          onPress: () => router.push('/account/notifications'),
        },
        {
          id: 'app_settings',
          title: 'App Settings & Security',
          subtitle: 'Biometric lock, language & cache controls',
          icon: <Settings size={20} color={COLORS.primaryContainer} />,
          onPress: () => router.push('/account/settings'),
        },
      ],
    },
    {
      title: 'Orders & Fulfillment',
      badge: 'Phase 03 Live',
      items: [
        {
          id: 'my_orders',
          title: 'My Orders & Live Tracking',
          subtitle: 'View recent purchases and track shipments',
          icon: <Package size={20} color={COLORS.primaryContainer} />,
          onPress: () => router.push('/orders'),
        },
        {
          id: 'saved_addresses',
          title: 'Saved Delivery Addresses',
          subtitle: 'Manage home, work, and pincode defaults',
          icon: <MapPin size={20} color={COLORS.primaryContainer} />,
          onPress: () => router.push('/account/addresses'),
        },
      ],
    },
    {
      title: 'Payments & Rewards',
      badge: 'Phase 03 Live',
      items: [
        {
          id: 'saved_cards',
          title: 'Saved Payment Methods',
          subtitle: 'RuPay cards, saved UPI IDs & NetBanking',
          icon: <CreditCard size={20} color={COLORS.primaryContainer} />,
          onPress: () => router.push('/checkout/payment'),
        },
      ],
    },
    {
      title: 'Support & Legal Policies',
      badge: 'Phase 04 Live',
      items: [
        {
          id: 'support_tickets',
          title: 'Support Tickets & Help Desk',
          subtitle: 'Active tickets, escalations & customer chat',
          icon: <MessageSquare size={20} color={COLORS.primaryContainer} />,
          onPress: () => router.push('/account/tickets'),
        },
        {
          id: 'support_hub',
          title: '24x7 Customer Care Hub',
          subtitle: `${APP_CONFIG.supportPhone} • ${APP_CONFIG.supportEmail}`,
          icon: <Headphones size={20} color={COLORS.primaryContainer} />,
          onPress: () => router.push('/account/support'),
        },
        {
          id: 'policies',
          title: 'Legal Policies & Grievance Officer',
          subtitle: 'Consumer Protection 2020 & DPDP compliance',
          icon: <FileText size={20} color={COLORS.primaryContainer} />,
          onPress: () => router.push('/account/policies'),
        },
      ],
    },
    ...((typeof __DEV__ !== 'undefined' && __DEV__)
      ? [
          {
            title: 'Design System & Verification',
            badge: 'Dev Mode Only',
            items: [
              {
                id: 'design_system',
                title: 'Design System Component Gallery',
                subtitle: 'Visually verify all 20 UI components and states',
                icon: <Palette size={20} color={COLORS.primaryContainer} />,
                onPress: () => router.push('/design-system'),
                highlight: true,
              },
              {
                id: 'screen_index',
                title: 'Customer Screen Index (Developer Menu)',
                subtitle: 'Direct links to all 42 Stitch-mapped customer screens',
                icon: <Layers size={20} color={COLORS.primaryContainer} />,
                onPress: () => router.push('/screen-index'),
                highlight: true,
              },
            ],
          },
        ]
      : []),
  ];

  return (
    <View style={styles.screen}>
      <Header title="My Account" subtitle="Store profile & patron preferences" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* User Profile Card or Guest Banner */}
        {user ? (
          <View style={styles.profileCard}>
            <View style={styles.profileRow}>
              <Avatar
                uri={user.avatarUrl}
                name={user.name}
                size="lg"
                statusIndicator="online"
              />
              <View style={styles.profileTextCol}>
                <View style={styles.nameBadgeRow}>
                  <Text style={styles.userName}>{user.name}</Text>
                  <Badge label="Elite" variant="primary" size="sm" />
                </View>
                <Text style={styles.userPhone}>{user.phone}</Text>
                <Text style={styles.userEmail}>{user.email}</Text>
              </View>

              <TouchableOpacity
                style={styles.editProfilePill}
                onPress={() => router.push('/account/edit-profile')}
                activeOpacity={0.7}
              >
                <Edit2 size={13} color="#00288E" />
                <Text style={styles.editProfileText}>Edit</Text>
              </TouchableOpacity>
            </View>

            {/* Bharat Club Coins Banner */}
            <View style={styles.coinsStrip}>
              <View style={styles.coinsLeft}>
                <Coins size={18} color="#D97706" />
                <Text style={styles.coinsCount}>{user.rewardCoins || 1450} Bharat Coins</Text>
              </View>
              <View style={styles.tierPill}>
                <Sparkles size={12} color={COLORS.primaryContainer} />
                <Text style={styles.tierText}>{user.membershipTier || 'Club Member'}</Text>
              </View>
            </View>
          </View>
        ) : (
          <View style={styles.guestCard}>
            <Text style={styles.guestTitle}>Welcome to BharatEcommerce</Text>
            <Text style={styles.guestSub}>
              Log in to track orders, save multiple addresses, and unlock Bharat Club Coins.
            </Text>
            <View style={styles.guestActionRow}>
              <TouchableOpacity
                style={styles.guestLoginBtn}
                onPress={() => router.push('/(auth)/login')}
                activeOpacity={0.8}
              >
                <LogIn size={16} color="#FFFFFF" />
                <Text style={styles.guestLoginText}>Log In</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.guestRegisterBtn}
                onPress={() => router.push('/(auth)/register')}
                activeOpacity={0.8}
              >
                <UserPlus size={16} color="#1E40AF" />
                <Text style={styles.guestRegisterText}>Register</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Menu Groups */}
        {accountSections.map((sec, idx) => (
          <View key={idx} style={styles.sectionGroup}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionGroupTitle}>{sec.title}</Text>
              <Badge
                label={sec.badge}
                variant={sec.badge.includes('Live') ? 'success' : 'neutral'}
                size="sm"
              />
            </View>

            <View style={styles.menuContainer}>
              {sec.items.map((item, itemIdx) => (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.7}
                  onPress={item.onPress || (() => {})}
                  style={[
                    styles.menuRow,
                    itemIdx !== sec.items.length - 1 && styles.menuRowBorder,
                    item.highlight && styles.highlightRow,
                  ]}
                >
                  <View style={styles.menuIconCircle}>{item.icon}</View>

                  <View style={styles.menuTextCol}>
                    <Text
                      style={[
                        styles.menuTitle,
                        item.highlight && styles.highlightTitle,
                      ]}
                    >
                      {item.title}
                    </Text>
                    <Text style={styles.menuSub}>{item.subtitle}</Text>
                  </View>

                  {item.phase ? (
                    <Badge label={item.phase} variant="warning" size="sm" />
                  ) : (
                    <ChevronRight size={18} color={COLORS.textMuted} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        {/* Logout Button if Logged In */}
        {user && (
          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={handleLogout}
            activeOpacity={0.8}
          >
            <LogOut size={18} color="#DC2626" />
            <Text style={styles.logoutText}>Log Out from Account</Text>
          </TouchableOpacity>
        )}

        {/* Footer info */}
        <View style={styles.footerContainer}>
          <Text style={styles.footerAppName}>{APP_CONFIG.appName}</Text>
          <Text style={styles.footerLegal}>Single-Store Indian E-Commerce Platform</Text>
          <Text style={styles.footerVersion}>Version {APP_CONFIG.version} • {APP_CONFIG.phase}</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: SPACING.screenPadding,
    paddingBottom: SPACING.xl,
  },
  profileCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.level1,
    marginBottom: SPACING.md,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  profileTextCol: {
    flex: 1,
  },
  nameBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  editProfilePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  editProfileText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: '#00288E',
  },
  userName: {
    ...TYPOGRAPHY.headlineSm,
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  userPhone: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  userEmail: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textMuted,
  },
  coinsStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginTop: SPACING.md,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  coinsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  coinsCount: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#92400E',
  },
  tierPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  tierText: {
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    fontSize: 11,
    color: COLORS.primaryContainer,
  },
  guestCard: {
    backgroundColor: '#EFF6FF',
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    marginBottom: SPACING.md,
  },
  guestTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 16,
    color: '#1E40AF',
    marginBottom: 4,
  },
  guestSub: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 13,
    color: '#4B5563',
    lineHeight: 18,
    marginBottom: SPACING.md,
  },
  guestActionRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  guestLoginBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#1E40AF',
    paddingVertical: 10,
    borderRadius: RADIUS.md,
  },
  guestLoginText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#FFFFFF',
  },
  guestRegisterBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#1E40AF',
    paddingVertical: 10,
    borderRadius: RADIUS.md,
  },
  guestRegisterText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#1E40AF',
  },
  sectionGroup: {
    marginBottom: SPACING.lg,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
    paddingHorizontal: 4,
  },
  sectionGroupTitle: {
    ...TYPOGRAPHY.labelSm,
    fontSize: 12,
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontWeight: '700',
  },
  menuContainer: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    ...SHADOWS.level1,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
  },
  menuRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  highlightRow: {
    backgroundColor: COLORS.surfaceContainerLow,
  },
  menuIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm + 4,
  },
  menuTextCol: {
    flex: 1,
  },
  menuTitle: {
    ...TYPOGRAPHY.bodyMd,
    fontSize: 14,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  highlightTitle: {
    color: COLORS.primaryContainer,
    fontWeight: '700',
  },
  menuSub: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: RADIUS.md,
    paddingVertical: 12,
    marginBottom: SPACING.md,
  },
  logoutText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 14,
    color: '#DC2626',
  },
  footerContainer: {
    alignItems: 'center',
    marginTop: SPACING.xs,
    paddingVertical: SPACING.md,
  },
  footerAppName: {
    ...TYPOGRAPHY.headlineSm,
    fontSize: 16,
    color: COLORS.textMuted,
    fontWeight: '700',
  },
  footerLegal: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  footerVersion: {
    ...TYPOGRAPHY.labelXs,
    fontSize: 10,
    color: COLORS.outlineVariant,
    marginTop: 4,
  },
});
