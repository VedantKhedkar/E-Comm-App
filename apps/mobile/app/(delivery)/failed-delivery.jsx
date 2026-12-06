import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ArrowLeft,
  AlertTriangle,
  RotateCcw,
  Check,
  Calendar,
  Building,
  CheckCircle2,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { SHADOWS } from '../../src/constants/shadows';
import { useDeliveryStore } from '../../src/delivery/store/deliveryStore';
import { ScreenContainer } from '../../src/components/ScreenContainer';

const FAILURE_REASONS = [
  { id: 'unavailable', label: 'Customer Unavailable (Door locked / Unreachable)' },
  { id: 'refused', label: 'Customer Refused Delivery (Cancelled / Cash Shortfall)' },
  { id: 'wrong_address', label: 'Incorrect / Incomplete Delivery Address' },
  { id: 'reschedule', label: 'Customer Explicitly Requested Reschedule' },
  { id: 'damaged', label: 'Package Seal Damaged / Moisture Leakage' },
  { id: 'gate_denied', label: 'Society Security Denied Entry / Visitor Barred' },
];

const RESCHEDULE_SLOTS = [
  'Today (Evening 06:00 PM - 09:00 PM)',
  'Tomorrow (Morning 09:00 AM - 01:00 PM)',
  'Tomorrow (Afternoon 02:00 PM - 06:00 PM)',
  'Return to Assigned Hub for Verification',
];

export default function FailedDeliveryScreen() {
  const router = useRouter();
  const { orderId } = useLocalSearchParams();
  const { getOrderById, reportDeliveryFailure } = useDeliveryStore();

  const order = getOrderById(orderId) || useDeliveryStore.getState().getActiveOrder();

  const [selectedReason, setSelectedReason] = useState(FAILURE_REASONS[0].label);
  const [selectedSlot, setSelectedSlot] = useState(RESCHEDULE_SLOTS[1]);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  if (!order) {
    return (
      <ScreenContainer backgroundColor="#F8FAFC" statusBarStyle="dark" edges={['top', 'bottom']}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Order Not Found</Text>
          <TouchableOpacity
            style={styles.backBtnAction}
            onPress={() => router.back()}
          >
            <Text style={styles.backBtnActionText}>Back</Text>
          </TouchableOpacity>
        </View>
      </ScreenContainer>
    );
  }

  const handleSubmit = () => {
    setLoading(true);
    setTimeout(() => {
      reportDeliveryFailure(order.id, selectedReason, notes, selectedSlot);
      setLoading(false);
      Alert.alert(
        'Delivery Issue Logged',
        `Order ${order.orderNumber} marked as Undelivered. Package will be safeguarded for ${selectedSlot}. Returning to Dashboard...`,
        [
          {
            text: 'OK',
            onPress: () => router.replace('/(delivery)'),
          },
        ]
      );
    }, 300);
  };

  return (
    <ScreenContainer backgroundColor="#FFFFFF" statusBarStyle="dark" edges={['top', 'bottom']}>
      <View style={styles.container}>
        {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <ArrowLeft size={20} color="#0F172A" />
        </TouchableOpacity>
        <View style={styles.headerTitleCol}>
          <Text style={styles.headerTitle}>Report Undelivered</Text>
          <Text style={styles.orderNumberSub}>
            {order.orderNumber} • {order.customerName}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Compliance Warning Banner */}
        <View style={styles.warningBanner}>
          <AlertTriangle size={20} color="#B45309" />
          <View style={{ flex: 1 }}>
            <Text style={styles.warningTitle}>Fulfillment Protocol Notice</Text>
            <Text style={styles.warningText}>
              Ensure at least 3 phone calls were placed to {order.customerPhone} and doorbell verification was attempted before submitting.
            </Text>
          </View>
        </View>

        {/* Reason Selector */}
        <View style={styles.card}>
          <Text style={styles.sectionHeading}>PRIMARY REASON FOR FAILURE</Text>

          <View style={styles.reasonsList}>
            {FAILURE_REASONS.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.reasonOption,
                  selectedReason === item.label && styles.reasonOptionSelected,
                ]}
                onPress={() => setSelectedReason(item.label)}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.radioCircle,
                    selectedReason === item.label && styles.radioCircleSelected,
                  ]}
                >
                  {selectedReason === item.label && (
                    <View style={styles.radioDot} />
                  )}
                </View>
                <Text
                  style={[
                    styles.reasonText,
                    selectedReason === item.label && styles.reasonTextSelected,
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Reschedule Slot Chips */}
        <View style={styles.card}>
          <View style={styles.slotHeader}>
            <Calendar size={16} color="#00288E" />
            <Text style={styles.sectionHeading}>RESCHEDULE WINDOW</Text>
          </View>

          <View style={styles.slotsList}>
            {RESCHEDULE_SLOTS.map((slot, sIdx) => (
              <TouchableOpacity
                key={sIdx}
                style={[
                  styles.slotChip,
                  selectedSlot === slot && styles.slotChipSelected,
                ]}
                onPress={() => setSelectedSlot(slot)}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.slotCheckDot,
                    selectedSlot === slot && styles.slotCheckDotSelected,
                  ]}
                >
                  {selectedSlot === slot && <Check size={12} color="#FFFFFF" />}
                </View>
                <Text
                  style={[
                    styles.slotText,
                    selectedSlot === slot && styles.slotTextSelected,
                  ]}
                >
                  {slot}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Additional Remarks */}
        <View style={styles.card}>
          <Text style={styles.sectionHeading}>ADDITIONAL DISPATCHER REMARKS</Text>
          <TextInput
            style={styles.notesInput}
            placeholder="e.g. Security guard Mr. Kadam confirmed resident is out of town until Wednesday..."
            placeholderTextColor="#94A3B8"
            multiline
            numberOfLines={3}
            value={notes}
            onChangeText={setNotes}
            textAlignVertical="top"
          />
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={styles.submitBtn}
          onPress={handleSubmit}
          activeOpacity={0.85}
          disabled={loading}
        >
          <RotateCcw size={18} color="#FFFFFF" />
          <Text style={styles.submitBtnText}>
            {loading ? 'Logging Report...' : 'Submit Undelivered Report'}
          </Text>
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
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    gap: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitleCol: {
    flex: 1,
  },
  headerTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 16,
    color: '#0F172A',
  },
  orderNumberSub: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 12,
    color: '#00288E',
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: 40,
    gap: SPACING.md,
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FEF3C7',
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: '#FDE68A',
    gap: 10,
  },
  warningTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#92400E',
  },
  warningText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: '#78350F',
    marginTop: 2,
    lineHeight: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
    ...SHADOWS.level1,
  },
  sectionHeading: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: '#64748B',
    letterSpacing: 0.5,
  },
  reasonsList: {
    gap: 8,
  },
  reasonOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: RADIUS.md,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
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
    color: '#334155',
  },
  reasonTextSelected: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: '#991B1B',
  },
  slotHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  slotsList: {
    gap: 8,
  },
  slotChip: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: RADIUS.md,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  slotChipSelected: {
    backgroundColor: '#EEF2FF',
    borderColor: '#00288E',
  },
  slotCheckDot: {
    width: 18,
    height: 18,
    borderRadius: RADIUS.full,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  slotCheckDotSelected: {
    backgroundColor: '#00288E',
    borderColor: '#00288E',
  },
  slotText: {
    flex: 1,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 12,
    color: '#334155',
  },
  slotTextSelected: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: '#00288E',
  },
  notesInput: {
    height: 80,
    backgroundColor: '#F8FAFC',
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    padding: 10,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: '#0F172A',
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: '#DC2626',
    gap: 8,
    marginTop: 4,
    ...SHADOWS.level1,
  },
  submitBtnText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  errorContainer: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
    gap: 12,
  },
  errorTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 16,
    color: '#0F172A',
  },
  backBtnAction: {
    backgroundColor: '#00288E',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
  },
  backBtnActionText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#FFFFFF',
  },
});
