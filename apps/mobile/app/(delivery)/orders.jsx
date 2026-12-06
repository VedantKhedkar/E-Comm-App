import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
  Linking,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  Search,
  Package,
  MapPin,
  Phone,
  Check,
  X,
  ChevronRight,
  Clock,
  AlertCircle,
  Truck,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { SHADOWS } from '../../src/constants/shadows';
import { Badge } from '../../src/components/Badge';
import { formatINR } from '../../src/utils/formatters';
import { useDeliveryStore } from '../../src/delivery/store/deliveryStore';
import { ScreenContainer } from '../../src/components/ScreenContainer';

const REJECT_REASONS = [
  'Vehicle Mechanical Breakdown / Flat Tyre',
  'Severe Monsoon Waterlogging / Impassable Route',
  'Delivery Location Outside Operating Ward',
  'Package Weight Exceeds Two-Wheeler Capacity',
  'Family / Medical Emergency',
];

export default function AssignedOrdersScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { orders, acceptOrder, rejectOrder, startDelivery } = useDeliveryStore();

  const [activeTab, setActiveTab] = useState('assigned'); // 'assigned' | 'in_transit' | 'delivered'
  const [searchQuery, setSearchQuery] = useState('');
  const [rejectModalOrder, setRejectModalOrder] = useState(null);
  const [selectedRejectReason, setSelectedRejectReason] = useState(REJECT_REASONS[0]);

  const filteredOrders = orders.filter((o) => {
    const matchesTab =
      activeTab === 'assigned'
        ? o.status === 'assigned' || o.status === 'accepted'
        : activeTab === 'in_transit'
        ? o.status === 'in_transit'
        : o.status === 'delivered';

    const matchesSearch =
      o.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.deliveryAddress.addressLine2.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesTab && matchesSearch;
  });

  const handleCall = (phone) => {
    Linking.openURL(`tel:${phone.replace(/\s+/g, '')}`);
  };

  const handleConfirmReject = () => {
    if (rejectModalOrder) {
      rejectOrder(rejectModalOrder.id, selectedRejectReason);
      setRejectModalOrder(null);
    }
  };

  return (
    <ScreenContainer backgroundColor="#FFFFFF" statusBarStyle="dark" edges={['top']}>
      <View style={styles.container}>
        {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>Route Manifest</Text>
            <Text style={styles.headerSub}>Assigned Doorstep Dispatches</Text>
          </View>
          <View style={styles.hubChip}>
            <Text style={styles.hubChipText}>Active Route</Text>
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchBar}>
          <Search size={18} color="#64748B" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by customer, order # or locality..."
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Filter Tabs */}
        <View style={styles.tabsRow}>
          <TouchableOpacity
            style={[
              styles.tabBtn,
              activeTab === 'assigned' && styles.tabBtnActive,
            ]}
            onPress={() => setActiveTab('assigned')}
          >
            <Text
              style={[
                styles.tabBtnText,
                activeTab === 'assigned' && styles.tabBtnTextActive,
              ]}
            >
              Assigned (
              {orders.filter((o) => o.status === 'assigned' || o.status === 'accepted').length}
              )
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.tabBtn,
              activeTab === 'in_transit' && styles.tabBtnActive,
            ]}
            onPress={() => setActiveTab('in_transit')}
          >
            <Text
              style={[
                styles.tabBtnText,
                activeTab === 'in_transit' && styles.tabBtnTextActive,
              ]}
            >
              In Transit (
              {orders.filter((o) => o.status === 'in_transit').length}
              )
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.tabBtn,
              activeTab === 'delivered' && styles.tabBtnActive,
            ]}
            onPress={() => setActiveTab('delivered')}
          >
            <Text
              style={[
                styles.tabBtnText,
                activeTab === 'delivered' && styles.tabBtnTextActive,
              ]}
            >
              Delivered (
              {orders.filter((o) => o.status === 'delivered').length}
              )
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Orders List */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {filteredOrders.length === 0 ? (
          <View style={styles.emptyStateBox}>
            <Package size={36} color="#94A3B8" />
            <Text style={styles.emptyTitle}>No Orders in This View</Text>
            <Text style={styles.emptySub}>
              Switch tabs or adjust your search to inspect today's delivery queue.
            </Text>
          </View>
        ) : (
          filteredOrders.map((order) => (
            <View key={order.id} style={styles.orderCard}>
              {/* Order Card Header */}
              <TouchableOpacity
                style={styles.orderCardHeader}
                onPress={() =>
                  router.push({
                    pathname: '/(delivery)/orders/[id]',
                    params: { id: order.id },
                  })
                }
                activeOpacity={0.8}
              >
                <View>
                  <View style={styles.orderNumberRow}>
                    <Text style={styles.orderNumber}>{order.orderNumber}</Text>
                    {order.isPriority && (
                      <Badge label="Priority #1" variant="warning" size="sm" />
                    )}
                  </View>
                  <Text style={styles.customerName}>{order.customerName}</Text>
                </View>

                <TouchableOpacity
                  style={styles.quickCallBtn}
                  onPress={() => handleCall(order.customerPhone)}
                  activeOpacity={0.7}
                >
                  <Phone size={15} color="#00288E" />
                </TouchableOpacity>
              </TouchableOpacity>

              {/* Address Row */}
              <View style={styles.addressBox}>
                <MapPin size={15} color="#FD761A" style={{ marginTop: 2 }} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.addressLine1}>
                    {order.deliveryAddress.addressLine1}
                  </Text>
                  <Text style={styles.addressLine2}>
                    {order.deliveryAddress.addressLine2}, {order.deliveryAddress.city} - {order.deliveryAddress.pincode}
                  </Text>
                  {order.deliveryAddress.landmark ? (
                    <Text style={styles.landmarkText}>
                      Landmark: {order.deliveryAddress.landmark}
                    </Text>
                  ) : null}
                </View>
              </View>

              {/* Meta: Distance, Payment, Items */}
              <View style={styles.metaRow}>
                <View style={styles.metaPill}>
                  <Clock size={12} color="#00288E" />
                  <Text style={styles.metaPillText}>
                    {order.distanceKm} km • ~{order.estimatedMinutes || 15}m
                  </Text>
                </View>

                {order.isCod ? (
                  <View style={[styles.metaPill, styles.codMetaPill]}>
                    <Text style={styles.codMetaText}>
                      Collect COD: {formatINR(order.codAmount)}
                    </Text>
                  </View>
                ) : (
                  <View style={[styles.metaPill, styles.prepaidMetaPill]}>
                    <Text style={styles.prepaidMetaText}>Prepaid Online</Text>
                  </View>
                )}
              </View>

              {/* Action Buttons depending on status */}
              <View style={styles.actionsRow}>
                {order.status === 'assigned' && (
                  <>
                    <TouchableOpacity
                      style={styles.rejectBtn}
                      onPress={() => setRejectModalOrder(order)}
                      activeOpacity={0.7}
                    >
                      <X size={15} color="#DC2626" />
                      <Text style={styles.rejectBtnText}>Reject</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.acceptBtn}
                      onPress={() => acceptOrder(order.id)}
                      activeOpacity={0.8}
                    >
                      <Check size={15} color="#FFFFFF" />
                      <Text style={styles.acceptBtnText}>Accept Dispatch</Text>
                    </TouchableOpacity>
                  </>
                )}

                {order.status === 'accepted' && (
                  <TouchableOpacity
                    style={styles.startBtn}
                    onPress={() => {
                      startDelivery(order.id);
                      router.push({
                        pathname: '/(delivery)/navigation',
                        params: { orderId: order.id },
                      });
                    }}
                    activeOpacity={0.85}
                  >
                    <Truck size={16} color="#FFFFFF" />
                    <Text style={styles.startBtnText}>Start Delivery Route</Text>
                  </TouchableOpacity>
                )}

                {order.status === 'in_transit' && (
                  <TouchableOpacity
                    style={styles.navigateBtn}
                    onPress={() =>
                      router.push({
                        pathname: '/(delivery)/navigation',
                        params: { orderId: order.id },
                      })
                    }
                    activeOpacity={0.85}
                  >
                    <MapPin size={16} color="#FFFFFF" />
                    <Text style={styles.navigateBtnText}>
                      Resume Live Navigation
                    </Text>
                  </TouchableOpacity>
                )}

                {order.status === 'delivered' && (
                  <View style={styles.deliveredRow}>
                    <Check size={16} color="#15803D" />
                    <Text style={styles.deliveredRowText}>
                      Delivered at {order.deliveredAt}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* Reject Reason Modal */}
      <Modal
        visible={!!rejectModalOrder}
        transparent
        animationType="slide"
        onRequestClose={() => setRejectModalOrder(null)}
        statusBarTranslucent={Platform.OS === 'android'}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { paddingBottom: Math.max(insets.bottom, SPACING.lg) }]}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleRow}>
                <AlertCircle size={20} color="#DC2626" />
                <Text style={styles.modalTitle}>Reject Assigned Order</Text>
              </View>
              <TouchableOpacity onPress={() => setRejectModalOrder(null)}>
                <X size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalSub}>
              Please select the operational reason for declining{' '}
              <Text style={{ fontWeight: 'bold' }}>
                {rejectModalOrder?.orderNumber}
              </Text>
              . This will alert hub dispatch to reassign another rider.
            </Text>

            <View style={styles.reasonsList}>
              {REJECT_REASONS.map((r, i) => (
                <TouchableOpacity
                  key={i}
                  style={[
                    styles.reasonOption,
                    selectedRejectReason === r && styles.reasonOptionSelected,
                  ]}
                  onPress={() => setSelectedRejectReason(r)}
                  activeOpacity={0.7}
                >
                  <View
                    style={[
                      styles.radioCircle,
                      selectedRejectReason === r && styles.radioCircleSelected,
                    ]}
                  >
                    {selectedRejectReason === r && (
                      <View style={styles.radioDot} />
                    )}
                  </View>
                  <Text style={styles.reasonText}>{r}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalActionRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setRejectModalOrder(null)}
              >
                <Text style={styles.modalCancelText}>Keep Order</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalConfirmBtn}
                onPress={handleConfirmReject}
              >
                <Text style={styles.modalConfirmText}>Confirm Rejection</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    backgroundColor: '#FFFFFF',
    paddingTop: SPACING.md,
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    gap: 10,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 18,
    color: '#0F172A',
  },
  headerSub: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: '#64748B',
  },
  hubChip: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  hubChipText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 10,
    color: '#00288E',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 42,
    backgroundColor: '#F1F5F9',
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 13,
    color: '#0F172A',
  },
  tabsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: RADIUS.sm,
    backgroundColor: '#F8FAFC',
  },
  tabBtnActive: {
    backgroundColor: '#EEF2FF',
    borderBottomWidth: 2,
    borderBottomColor: '#00288E',
  },
  tabBtnText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 12,
    color: '#64748B',
  },
  tabBtnTextActive: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: '#00288E',
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: 40,
    gap: SPACING.md,
  },
  orderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
    ...SHADOWS.level1,
  },
  orderCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderNumberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  orderNumber: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#00288E',
  },
  customerName: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 15,
    color: '#0F172A',
    marginTop: 2,
  },
  quickCallBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    backgroundColor: '#EEF2FF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  addressBox: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: RADIUS.md,
  },
  addressLine1: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 12,
    color: '#1E293B',
  },
  addressLine2: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  landmarkText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: '#B45309',
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
  },
  metaPillText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 11,
    color: '#334155',
  },
  codMetaPill: {
    backgroundColor: '#FEF3C7',
  },
  codMetaText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: '#B45309',
  },
  prepaidMetaPill: {
    backgroundColor: '#DCFCE7',
  },
  prepaidMetaText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: '#15803D',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  rejectBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 40,
    borderRadius: RADIUS.md,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    gap: 4,
  },
  rejectBtnText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    color: '#DC2626',
  },
  acceptBtn: {
    flex: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 40,
    borderRadius: RADIUS.md,
    backgroundColor: '#00288E',
    gap: 6,
  },
  acceptBtnText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    color: '#FFFFFF',
  },
  startBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 42,
    borderRadius: RADIUS.md,
    backgroundColor: '#FD761A',
    gap: 6,
  },
  startBtnText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#FFFFFF',
  },
  navigateBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 42,
    borderRadius: RADIUS.md,
    backgroundColor: '#1E40AF',
    gap: 6,
  },
  navigateBtnText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#FFFFFF',
  },
  deliveredRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  deliveredRowText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    color: '#15803D',
  },
  emptyStateBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
    marginTop: 20,
  },
  emptyTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 16,
    color: '#0F172A',
  },
  emptySub: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 16,
    color: '#0F172A',
  },
  modalSub: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: '#64748B',
    lineHeight: 18,
  },
  reasonsList: {
    gap: 8,
  },
  reasonOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: RADIUS.md,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  reasonOptionSelected: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FCA5A5',
  },
  radioCircle: {
    width: 18,
    height: 18,
    borderRadius: RADIUS.full,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioCircleSelected: {
    borderColor: '#DC2626',
  },
  radioDot: {
    width: 8,
    height: 8,
    borderRadius: RADIUS.full,
    backgroundColor: '#DC2626',
  },
  reasonText: {
    flex: 1,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 12,
    color: '#1E293B',
  },
  modalActionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  modalCancelBtn: {
    flex: 1,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCancelText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#475569',
  },
  modalConfirmBtn: {
    flex: 1.5,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: '#DC2626',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalConfirmText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#FFFFFF',
  },
});
