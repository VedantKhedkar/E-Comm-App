import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Package,
  Truck,
  CheckCircle2,
  XCircle,
  ChevronRight,
  Clock,
  ShoppingBag,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { SHADOWS } from '../../src/constants/shadows';
import { Badge } from '../../src/components/Badge';
import { Button } from '../../src/components/Button';
import { EmptyState } from '../../src/components/EmptyState';
import { ScreenContainer } from '../../src/components/ScreenContainer';
import { formatINR } from '../../src/utils/formatters';
import { useOrderStore } from '../../src/store/orderStore';

const FILTER_TABS = [
  { id: 'ALL', label: 'All Orders' },
  { id: 'IN_TRANSIT', label: 'On The Way' },
  { id: 'DELIVERED', label: 'Delivered' },
  { id: 'CANCELLED', label: 'Cancelled' },
];

export default function OrderHistoryScreen() {
  const router = useRouter();
  const { orders, fetchOrders, isLoading } = useOrderStore();
  const [activeTab, setActiveTab] = useState('ALL');

  React.useEffect(() => {
    fetchOrders().catch(() => {});
  }, []);

  const filteredOrders = orders.filter((order) => {
    if (activeTab === 'ALL') return true;
    if (activeTab === 'IN_TRANSIT') {
      return (
        order.status === 'IN_TRANSIT' ||
        order.status === 'CONFIRMED' ||
        order.status === 'PACKED' ||
        order.status === 'SHIPPED' ||
        order.status === 'OUT_FOR_DELIVERY'
      );
    }
    if (activeTab === 'DELIVERED') return order.status === 'DELIVERED';
    if (activeTab === 'CANCELLED') return order.status === 'CANCELLED';
    return true;
  });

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
          <Text style={styles.headerTitle}>My Orders</Text>
          <Text style={styles.headerSub}>
            {orders.length} {orders.length === 1 ? 'Order' : 'Orders'} Placed
          </Text>
        </View>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterBar}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
        >
          {FILTER_TABS.map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                style={[styles.filterChip, isSelected && styles.filterChipActive]}
                onPress={() => setActiveTab(tab.id)}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    isSelected && styles.filterChipTextActive,
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <EmptyState
          icon={<Package size={48} color={COLORS.primaryContainer} />}
          title="No Orders Found"
          description={`You do not have any orders in the "${
            FILTER_TABS.find((t) => t.id === activeTab)?.label
          }" section.`}
          actionTitle="Explore Handpicked Catalog"
          onActionPress={() => router.push('/(tabs)')}
        />
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {filteredOrders.map((order) => {
            const isDelivered = order.status === 'DELIVERED';
            const isCancelled = order.status === 'CANCELLED';

            return (
              <TouchableOpacity
                key={order.id}
                style={styles.orderCard}
                onPress={() =>
                  router.push({
                    pathname: '/orders/[id]',
                    params: { id: order.id },
                  })
                }
                activeOpacity={0.88}
              >
                {/* Card Top: Order ID & Status */}
                <View style={styles.cardHeader}>
                  <View style={styles.orderMetaCol}>
                    <Text style={styles.orderIdText}>#{order.id}</Text>
                    <Text style={styles.orderDateText}>{order.orderDate}</Text>
                  </View>

                  <Badge
                    label={order.statusLabel}
                    variant={
                      isDelivered
                        ? 'success'
                        : isCancelled
                        ? 'error'
                        : 'primary'
                    }
                    size="sm"
                  />
                </View>

                {/* Items Preview */}
                <View style={styles.itemsPreview}>
                  {order.items.map((item, idx) => (
                    <View key={idx} style={styles.itemRow}>
                      <Image source={{ uri: item.image }} style={styles.itemImage} />
                      <View style={styles.itemDetails}>
                        <Text style={styles.itemBrand}>{item.brand}</Text>
                        <Text style={styles.itemTitle} numberOfLines={2}>
                          {item.title}
                        </Text>
                        <Text style={styles.itemVariant}>
                          {item.variantLabel || 'Standard Edition'}
                        </Text>
                        <Text style={styles.itemPrice}>
                          Qty: {item.quantity} • {formatINR(item.price)}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>

                {/* Status / SLA Footer */}
                <View style={styles.cardFooter}>
                  <View style={styles.footerLeft}>
                    {isDelivered ? (
                      <CheckCircle2 size={16} color={COLORS.tertiary} />
                    ) : isCancelled ? (
                      <XCircle size={16} color={COLORS.error} />
                    ) : (
                      <Truck size={16} color={COLORS.secondary} />
                    )}
                    <Text
                      style={[
                        styles.deliveryStatusText,
                        isDelivered && styles.deliveredText,
                        isCancelled && styles.cancelledText,
                      ]}
                      numberOfLines={1}
                    >
                      {isDelivered
                        ? 'Delivered to your doorstep'
                        : isCancelled
                        ? 'Order Cancelled'
                        : `Expected: ${order.expectedDelivery}`}
                    </Text>
                  </View>

                  <View style={styles.trackPackageBtn}>
                    <Text style={styles.trackPackageText}>Track</Text>
                    <ChevronRight size={14} color={COLORS.primary} />
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}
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
  filterBar: {
    backgroundColor: COLORS.surfaceCard,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingVertical: SPACING.xs + 2,
  },
  filterScroll: {
    paddingHorizontal: SPACING.screenPadding,
    gap: SPACING.xs + 2,
  },
  filterChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surfaceContainerLow,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterChipActive: {
    backgroundColor: COLORS.primaryFixed,
    borderColor: COLORS.primary,
  },
  filterChipText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  scrollContent: {
    padding: SPACING.screenPadding,
    paddingBottom: SPACING.xl * 2,
  },
  orderCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOWS.level1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: SPACING.xs + 4,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  orderMetaCol: {
    flex: 1,
  },
  orderIdText: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  orderDateText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  itemsPreview: {
    paddingVertical: SPACING.sm,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  itemImage: {
    width: 64,
    height: 64,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceContainerLow,
    marginRight: SPACING.sm + 2,
  },
  itemDetails: {
    flex: 1,
  },
  itemBrand: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.secondary,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  itemTitle: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    marginTop: 1,
  },
  itemVariant: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 2,
  },
  itemPrice: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textPrimary,
    fontWeight: '600',
    marginTop: 2,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: SPACING.xs + 4,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  footerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  deliveryStatusText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.secondary,
    fontWeight: '700',
  },
  deliveredText: {
    color: COLORS.tertiary,
  },
  cancelledText: {
    color: COLORS.error,
  },
  trackPackageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingLeft: SPACING.sm,
  },
  trackPackageText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.primary,
    fontWeight: '700',
  },
});
