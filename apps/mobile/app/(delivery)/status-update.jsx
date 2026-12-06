import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Warehouse,
  Truck,
  MapPin,
  KeyRound,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { SHADOWS } from '../../src/constants/shadows';
import { formatINR } from '../../src/utils/formatters';
import { useDeliveryStore } from '../../src/delivery/store/deliveryStore';
import { ScreenContainer } from '../../src/components/ScreenContainer';

export default function DeliveryStatusUpdateScreen() {
  const router = useRouter();
  const { orderId } = useLocalSearchParams();
  const { getOrderById, updateDeliveryStep } = useDeliveryStore();

  const order = getOrderById(orderId) || useDeliveryStore.getState().getActiveOrder();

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

  const [currentStep, setCurrentStep] = useState(order.currentStepIndex || 2);

  const steps = [
    {
      index: 0,
      title: 'Order Assigned & Accepted',
      subtitle: 'Driver assigned at Central Hub dispatch',
      time: order.assignedTime || '02:30 PM',
      icon: <Warehouse size={18} color="#00288E" />,
    },
    {
      index: 1,
      title: 'Package Picked Up & Inspected',
      subtitle: 'Barcodes verified at Dispatch Hub',
      time: order.pickedUpTime || '02:45 PM',
      icon: <Truck size={18} color="#00288E" />,
    },
    {
      index: 2,
      title: 'Out for Doorstep Delivery',
      subtitle: 'Partner en route with two-wheeler cargo box',
      time: 'In Progress (Active Route)',
      icon: <MapPin size={18} color="#FD761A" />,
    },
    {
      index: 3,
      title: 'Reached Customer Doorstep',
      subtitle: 'Lobby security clearance & doorbell arrival',
      time: currentStep >= 3 ? 'Completed' : 'Pending',
      icon: <ShieldCheck size={18} color="#00563A" />,
    },
    {
      index: 4,
      title: 'OTP Handover & Payment Collection',
      subtitle: 'Customer enters secure 4-digit code',
      time: currentStep >= 4 ? 'Completed' : 'Pending',
      icon: <KeyRound size={18} color="#00288E" />,
    },
  ];

  const handleAdvanceStep = () => {
    if (currentStep < 3) {
      const next = currentStep + 1;
      setCurrentStep(next);
      updateDeliveryStep(order.id, next);
    } else {
      // Step 3 reached: proceed to OTP handover screen
      router.push({
        pathname: '/(delivery)/otp-handover',
        params: { orderId: order.id },
      });
    }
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
          <Text style={styles.headerTitle}>Delivery Milestones</Text>
          <Text style={styles.orderNumberSub}>
            {order.orderNumber} • {order.customerName}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Order Summary Strip */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <View>
              <Text style={styles.summaryCustomer}>{order.customerName}</Text>
              <Text style={styles.summaryAddress}>
                {order.deliveryAddress.addressLine1}, {order.deliveryAddress.addressLine2}
              </Text>
            </View>
            <View style={order.isCod ? styles.codPill : styles.prepaidPill}>
              <Text style={order.isCod ? styles.codPillText : styles.prepaidPillText}>
                {order.isCod ? `COD: ${formatINR(order.codAmount)}` : 'Prepaid'}
              </Text>
            </View>
          </View>
        </View>

        {/* Milestones Stepper Card */}
        <View style={styles.stepperCard}>
          <Text style={styles.stepperHeading}>FULFILLMENT PROGRESS</Text>

          <View style={styles.stepperContainer}>
            {steps.map((step, idx) => {
              const isCompleted = currentStep > step.index;
              const isCurrent = currentStep === step.index;
              const isPending = currentStep < step.index;
              const isLast = idx === steps.length - 1;

              return (
                <View key={step.index} style={styles.stepItemRow}>
                  {/* Left Column: Timeline Indicator & Line */}
                  <View style={styles.timelineCol}>
                    <View
                      style={[
                        styles.stepDotCircle,
                        isCompleted && styles.dotCompleted,
                        isCurrent && styles.dotCurrent,
                        isPending && styles.dotPending,
                      ]}
                    >
                      {isCompleted ? (
                        <CheckCircle2 size={16} color="#FFFFFF" />
                      ) : (
                        <Circle size={10} color={isCurrent ? '#FFFFFF' : '#94A3B8'} />
                      )}
                    </View>
                    {!isLast && (
                      <View
                        style={[
                          styles.timelineLine,
                          isCompleted && styles.lineCompleted,
                        ]}
                      />
                    )}
                  </View>

                  {/* Right Column: Step Info Card */}
                  <View
                    style={[
                      styles.stepContentBox,
                      isCurrent && styles.stepContentBoxCurrent,
                    ]}
                  >
                    <View style={styles.stepTitleRow}>
                      <Text
                        style={[
                          styles.stepTitle,
                          isCurrent && styles.stepTitleCurrent,
                        ]}
                      >
                        {step.title}
                      </Text>
                      <Text style={styles.stepTimeText}>{step.time}</Text>
                    </View>
                    <Text style={styles.stepSub}>{step.subtitle}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Action Button */}
        <TouchableOpacity
          style={styles.advanceBtn}
          onPress={handleAdvanceStep}
          activeOpacity={0.85}
        >
          <Text style={styles.advanceBtnText}>
            {currentStep === 0
              ? 'Confirm Package Pickup'
              : currentStep === 1
              ? 'Start Route to Destination'
              : currentStep === 2
              ? 'Confirm Reached Customer Doorstep'
              : 'Proceed to OTP Handover & Verification'}
          </Text>
          <ArrowRight size={18} color="#FFFFFF" />
        </TouchableOpacity>

        {/* Failed Delivery Option */}
        <TouchableOpacity
          style={styles.failedLinkBtn}
          onPress={() =>
            router.push({
              pathname: '/(delivery)/failed-delivery',
              params: { orderId: order.id },
            })
          }
          activeOpacity={0.7}
        >
          <AlertTriangle size={15} color="#DC2626" />
          <Text style={styles.failedLinkText}>
            Unable to Deliver? Report Undelivered Issue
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
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.level1,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryCustomer: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 15,
    color: '#0F172A',
  },
  summaryAddress: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  codPill: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  codPillText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: '#92400E',
  },
  prepaidPill: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  prepaidPillText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: '#15803D',
  },
  stepperCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: SPACING.md,
    ...SHADOWS.level1,
  },
  stepperHeading: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: '#64748B',
    letterSpacing: 0.5,
  },
  stepperContainer: {
    gap: 4,
  },
  stepItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  timelineCol: {
    alignItems: 'center',
    width: 24,
  },
  stepDotCircle: {
    width: 24,
    height: 24,
    borderRadius: RADIUS.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dotCompleted: {
    backgroundColor: '#16A34A',
  },
  dotCurrent: {
    backgroundColor: '#1E40AF',
  },
  dotPending: {
    backgroundColor: '#E2E8F0',
  },
  timelineLine: {
    width: 2,
    height: 38,
    backgroundColor: '#E2E8F0',
    marginVertical: 2,
  },
  lineCompleted: {
    backgroundColor: '#16A34A',
  },
  stepContentBox: {
    flex: 1,
    paddingBottom: 16,
  },
  stepContentBoxCurrent: {
    backgroundColor: '#F8FAFC',
    padding: 8,
    borderRadius: RADIUS.md,
  },
  stepTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stepTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#334155',
  },
  stepTitleCurrent: {
    color: '#00288E',
  },
  stepTimeText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 10,
    color: '#64748B',
  },
  stepSub: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  advanceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 50,
    borderRadius: RADIUS.md,
    backgroundColor: '#1E40AF',
    gap: 8,
    marginTop: 4,
    ...SHADOWS.level1,
  },
  advanceBtnText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  failedLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    gap: 6,
  },
  failedLinkText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    color: '#DC2626',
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
