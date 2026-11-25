import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Bell,
  Package,
  Tag,
  ShieldCheck,
  CheckCheck,
  Clock,
  ChevronRight,
  Sparkles,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { SHADOWS } from '../../src/constants/shadows';
import { EmptyState } from '../../src/components/EmptyState';

const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif_1',
    category: 'ORDERS',
    title: 'Out for Doorstep Delivery',
    message:
      'Order #BHR-84920 with Pure Katan Silk Banarasi Saree is out for delivery with Ramesh Verma. Keep OTP 4829 ready.',
    time: '2 hours ago',
    read: false,
    route: '/orders/BHR-84920',
  },
  {
    id: 'notif_2',
    category: 'OFFERS',
    title: 'Festive Flash Treats: Flat ₹500 Off',
    message:
      'Use coupon code FESTIVE500 on all authentic handlooms and watches above ₹2,999. Valid today only.',
    time: '5 hours ago',
    read: false,
    route: '/(tabs)/cart',
  },
  {
    id: 'notif_3',
    category: 'ORDERS',
    title: 'Quality Inspection Passed',
    message:
      'Order #BHR-84920 completed 100% genuine handloom GI-tag verification at Varanasi Central Hub.',
    time: 'Yesterday',
    read: true,
    route: '/orders/BHR-84920',
  },
  {
    id: 'notif_4',
    category: 'ACCOUNT',
    title: 'Patron Security Update',
    message:
      'Your registered shipping address in Bandra West, Mumbai was verified for express priority dispatch.',
    time: '3 days ago',
    read: true,
    route: '/account/addresses',
  },
  {
    id: 'notif_5',
    category: 'OFFERS',
    title: 'Welcome Privilege: Flat ₹250 Off',
    message:
      'Your welcome gift coupon FIRSTORDER is available in your cart on orders above ₹799.',
    time: '5 days ago',
    read: true,
    route: '/(tabs)/cart',
  },
];

const TABS = [
  { id: 'ALL', label: 'All' },
  { id: 'ORDERS', label: 'Orders' },
  { id: 'OFFERS', label: 'Offers & Deals' },
];

export default function NotificationsScreen() {
  const router = useRouter();
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [activeTab, setActiveTab] = useState('ALL');

  const filteredNotifs = notifications.filter((n) => {
    if (activeTab === 'ALL') return true;
    return n.category === activeTab;
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllAsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })));
  };

  const handleNotificationPress = (notif) => {
    setNotifications(
      notifications.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
    );
    if (notif.route) {
      router.push(notif.route);
    }
  };

  const getCategoryIcon = (cat) => {
    if (cat === 'ORDERS') return <Package size={18} color={COLORS.primary} />;
    if (cat === 'OFFERS') return <Tag size={18} color={COLORS.secondary} />;
    return <ShieldCheck size={18} color={COLORS.tertiary} />;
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
          <Text style={styles.headerTitle}>Notifications</Text>
          <Text style={styles.headerSub}>
            {unreadCount} Unread {unreadCount === 1 ? 'Alert' : 'Alerts'}
          </Text>
        </View>

        {unreadCount > 0 ? (
          <TouchableOpacity style={styles.markReadBtn} onPress={markAllAsRead}>
            <CheckCheck size={16} color={COLORS.primary} />
            <Text style={styles.markReadText}>Mark all read</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterBar}>
        {TABS.map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              style={[styles.tabBtn, isSelected && styles.tabBtnActive]}
              onPress={() => setActiveTab(tab.id)}
            >
              <Text
                style={[styles.tabText, isSelected && styles.tabTextActive]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Notifications List */}
      {filteredNotifs.length === 0 ? (
        <EmptyState
          icon={<Bell size={48} color={COLORS.primaryContainer} />}
          title="No Notifications"
          description="You are all caught up with your orders, offers, and account alerts."
        />
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {filteredNotifs.map((notif) => (
            <TouchableOpacity
              key={notif.id}
              style={[
                styles.notifCard,
                !notif.read && styles.notifCardUnread,
              ]}
              onPress={() => handleNotificationPress(notif)}
              activeOpacity={0.85}
            >
              <View style={styles.iconWrap}>
                {getCategoryIcon(notif.category)}
              </View>

              <View style={styles.contentCol}>
                <View style={styles.titleRow}>
                  <Text
                    style={[
                      styles.notifTitle,
                      !notif.read && styles.notifTitleUnread,
                    ]}
                  >
                    {notif.title}
                  </Text>
                  {!notif.read ? <View style={styles.unreadDot} /> : null}
                </View>

                <Text style={styles.notifMessage} numberOfLines={3}>
                  {notif.message}
                </Text>

                <View style={styles.timeRow}>
                  <Clock size={12} color={COLORS.textTertiary} />
                  <Text style={styles.timeText}>{notif.time}</Text>
                </View>
              </View>

              <ChevronRight size={16} color={COLORS.textMuted} />
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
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
  markReadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
  },
  markReadText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.primary,
    fontWeight: '700',
  },
  filterBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceCard,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingHorizontal: SPACING.screenPadding,
    gap: SPACING.sm,
    paddingVertical: SPACING.xs + 2,
  },
  tabBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surfaceContainerLow,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tabBtnActive: {
    backgroundColor: COLORS.primaryFixed,
    borderColor: COLORS.primary,
  },
  tabText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  tabTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  scrollContent: {
    padding: SPACING.screenPadding,
    paddingBottom: 40,
  },
  notifCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.sm,
    ...SHADOWS.level1,
  },
  notifCardUnread: {
    borderColor: COLORS.primaryFixed,
    backgroundColor: '#F8FAFF',
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm + 2,
  },
  contentCol: {
    flex: 1,
    marginRight: SPACING.xs,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  notifTitle: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
  },
  notifTitleUnread: {
    fontWeight: '700',
    color: COLORS.primary,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
  },
  notifMessage: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  timeText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textTertiary,
    fontSize: 10,
  },
});
