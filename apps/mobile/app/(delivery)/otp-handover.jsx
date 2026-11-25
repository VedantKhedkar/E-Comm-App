import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ArrowLeft,
  KeyRound,
  ShieldCheck,
  Banknote,
  Check,
  CheckCircle2,
  RefreshCw,
  PenTool,
  AlertCircle,
  Truck,
  ArrowRight,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { SHADOWS } from '../../src/constants/shadows';
import { formatINR } from '../../src/utils/formatters';
import { useDeliveryStore } from '../../src/delivery/store/deliveryStore';

export default function OtpHandoverScreen() {
  const router = useRouter();
  const { orderId } = useLocalSearchParams();
  const { getOrderById, verifyAndCompleteDelivery } = useDeliveryStore();

  const order = getOrderById(orderId) || useDeliveryStore.getState().getActiveOrder();

  const [otpDigits, setOtpDigits] = useState(['', '', '', '']);
  const [cashCollected, setCashCollected] = useState(false);
  const [signatureSigned, setSignatureSigned] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSuccessModalVisible, setIsSuccessModalVisible] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  if (!order) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>Order Not Found</Text>
        <TouchableOpacity
          style={styles.backBtnAction}
          onPress={() => router.back()}
        >
          <Text style={styles.backBtnActionText}>Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleDigitChange = (val, index) => {
    const updated = [...otpDigits];
    updated[index] = val;
    setOtpDigits(updated);
    setErrorMessage('');
  };

  const handleFillDemoOtp = () => {
    const correct = order.deliveryOtp || '4829';
    setOtpDigits(correct.split(''));
    setErrorMessage('');
  };

  const handleResendOtp = () => {
    setResendCooldown(30);
    Alert.alert(
      'OTP Dispatched',
      `A fresh 4-digit verification OTP has been sent via SMS to ${order.customerPhone}. (Demo OTP: ${order.deliveryOtp || '4829'})`
    );
  };

  const handleConfirmHandover = () => {
    const enteredCode = otpDigits.join('');

    if (enteredCode.length !== 4) {
      setErrorMessage('Please enter the full 4-digit customer handover OTP.');
      return;
    }

    if (order.isCod && !cashCollected) {
      setErrorMessage(
        `Please confirm receipt of ${formatINR(order.codAmount)} cash from patron before completing handover.`
      );
      return;
    }

    try {
      verifyAndCompleteDelivery(
        order.id,
        enteredCode,
        order.isCod ? order.codAmount : 0
      );
      setIsSuccessModalVisible(true);
    } catch (err) {
      setErrorMessage(err.message || 'Incorrect OTP code entered. Please retry.');
    }
  };

  return (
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
          <Text style={styles.headerTitle}>Doorstep Handover</Text>
          <Text style={styles.orderNumberSub}>{order.orderNumber}</Text>
        </View>
        <View style={styles.otpHeaderPill}>
          <KeyRound size={13} color="#00288E" />
          <Text style={styles.otpHeaderPillText}>OTP SECURED</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Customer & Item Summary Card */}
        <View style={styles.card}>
          <View style={styles.customerRow}>
            <View>
              <Text style={styles.customerName}>{order.customerName}</Text>
              <Text style={styles.customerPhone}>{order.customerPhone}</Text>
            </View>
            <View style={order.isCod ? styles.codBadge : styles.prepaidBadge}>
              <Text style={order.isCod ? styles.codBadgeText : styles.prepaidBadgeText}>
                {order.isCod ? `COD: ${formatINR(order.codAmount)}` : 'Prepaid Online'}
              </Text>
            </View>
          </View>

          <View style={styles.packageStrip}>
            <Text style={styles.packageStripText}>
              Package: {order.items[0]?.title} ({order.items.length} item)
            </Text>
          </View>
        </View>

        {/* 4-Digit OTP Entry Section */}
        <View style={styles.card}>
          <View style={styles.otpSectionHeader}>
            <ShieldCheck size={20} color="#00288E" />
            <View style={{ flex: 1 }}>
              <Text style={styles.otpSectionTitle}>Enter Customer OTP</Text>
              <Text style={styles.otpSectionSub}>
                Ask patron for the 4-digit code shown on their BharatEcommerce app.
              </Text>
            </View>
          </View>

          {/* 4 Inputs */}
          <View style={styles.otpInputsRow}>
            {otpDigits.map((digit, idx) => (
              <TextInput
                key={idx}
                style={[
                  styles.otpBoxInput,
                  errorMessage ? styles.otpBoxInputError : null,
                  digit ? styles.otpBoxInputFilled : null,
                ]}
                keyboardType="number-pad"
                maxLength={1}
                value={digit}
                onChangeText={(val) => handleDigitChange(val, idx)}
                textAlign="center"
              />
            ))}
          </View>

          {/* Error Message */}
          {errorMessage ? (
            <View style={styles.errorAlertRow}>
              <AlertCircle size={15} color="#DC2626" />
              <Text style={styles.errorAlertText}>{errorMessage}</Text>
            </View>
          ) : null}

          {/* Actions: Demo Autofill & Resend */}
          <View style={styles.otpActionRow}>
            <TouchableOpacity
              style={styles.autofillBtn}
              onPress={handleFillDemoOtp}
              activeOpacity={0.7}
            >
              <Text style={styles.autofillBtnText}>
                Autofill Demo OTP ({order.deliveryOtp || '4829'})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.resendBtn}
              onPress={handleResendOtp}
              activeOpacity={0.7}
            >
              <RefreshCw size={13} color="#00288E" />
              <Text style={styles.resendBtnText}>Resend SMS OTP</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* COD Cash Received Confirmation (If COD) */}
        {order.isCod && (
          <View style={styles.card}>
            <View style={styles.codCardHeader}>
              <Banknote size={20} color="#D97706" />
              <View style={{ flex: 1 }}>
                <Text style={styles.codCardTitle}>Cash Collection Required</Text>
                <Text style={styles.codCardAmount}>
                  Collect Exactly {formatINR(order.codAmount)}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={[
                styles.checkboxRow,
                cashCollected && styles.checkboxRowChecked,
              ]}
              onPress={() => setCashCollected(!cashCollected)}
              activeOpacity={0.8}
            >
              <View
                style={[
                  styles.checkboxBox,
                  cashCollected && styles.checkboxBoxChecked,
                ]}
              >
                {cashCollected && <Check size={14} color="#FFFFFF" />}
              </View>
              <Text style={styles.checkboxLabel}>
                I have received {formatINR(order.codAmount)} cash in full from the customer.
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Digital Signature Pad Mock */}
        <View style={styles.card}>
          <View style={styles.sigHeader}>
            <PenTool size={16} color="#475569" />
            <Text style={styles.sigTitle}>Patron Signature Confirmation</Text>
          </View>

          <TouchableOpacity
            style={styles.signaturePad}
            onPress={() => setSignatureSigned(true)}
            activeOpacity={0.8}
          >
            {signatureSigned ? (
              <View style={styles.signedMock}>
                <Text style={styles.signedMockText}>
                  {order.customerName} (Digitally Signed)
                </Text>
                <Text style={styles.signedTimestamp}>
                  Verified • Timestamped via GPS
                </Text>
              </View>
            ) : (
              <Text style={styles.signPlaceholderText}>
                Tap here to capture customer digital touch signature
              </Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Confirm Handover Button */}
        <TouchableOpacity
          style={styles.confirmHandoverBtn}
          onPress={handleConfirmHandover}
          activeOpacity={0.85}
        >
          <ShieldCheck size={18} color="#FFFFFF" />
          <Text style={styles.confirmHandoverBtnText}>
            Confirm Handover & Settle Dispatch
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Handover Success Modal */}
      <Modal visible={isSuccessModalVisible} transparent animationType="fade">
        <View style={styles.successModalOverlay}>
          <View style={styles.successModalCard}>
            <View style={styles.successIconCircle}>
              <CheckCircle2 size={48} color="#15803D" />
            </View>

            <Text style={styles.successModalTitle}>Delivery Successful!</Text>
            <Text style={styles.successModalSub}>
              Order <Text style={{ fontWeight: 'bold' }}>{order.orderNumber}</Text> has been marked as Delivered.
            </Text>

            <View style={styles.payoutSummaryBox}>
              <Text style={styles.payoutEarnedText}>+₹120 Payout Credited</Text>
              {order.isCod && (
                <Text style={styles.payoutCodText}>
                  +₹{order.codAmount} Cash added to Driver Wallet
                </Text>
              )}
            </View>

            <TouchableOpacity
              style={styles.successNextBtn}
              onPress={() => {
                setIsSuccessModalVisible(false);
                router.replace('/(delivery)');
              }}
              activeOpacity={0.85}
            >
              <Text style={styles.successNextBtnText}>Return to Dashboard</Text>
              <ArrowRight size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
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
    paddingTop: 48,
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
  otpHeaderPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  otpHeaderPillText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 10,
    color: '#00288E',
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: 40,
    gap: SPACING.md,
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
  customerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  customerName: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 15,
    color: '#0F172A',
  },
  customerPhone: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  codBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  codBadgeText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: '#92400E',
  },
  prepaidBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  prepaidBadgeText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: '#15803D',
  },
  packageStrip: {
    backgroundColor: '#F8FAFC',
    padding: 8,
    borderRadius: RADIUS.sm,
  },
  packageStripText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: '#334155',
  },
  otpSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  otpSectionTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 14,
    color: '#0F172A',
  },
  otpSectionSub: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  otpInputsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginVertical: 6,
  },
  otpBoxInput: {
    width: 54,
    height: 56,
    borderRadius: RADIUS.md,
    backgroundColor: '#F1F5F9',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 24,
    color: '#0F172A',
  },
  otpBoxInputFilled: {
    backgroundColor: '#EEF2FF',
    borderColor: '#00288E',
  },
  otpBoxInputError: {
    backgroundColor: '#FEF2F2',
    borderColor: '#DC2626',
  },
  errorAlertRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FEF2F2',
    padding: 8,
    borderRadius: RADIUS.sm,
  },
  errorAlertText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 11,
    color: '#DC2626',
    flex: 1,
  },
  otpActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  autofillBtn: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.sm,
  },
  autofillBtnText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 11,
    color: '#00288E',
  },
  resendBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 5,
  },
  resendBtnText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: '#00288E',
  },
  codCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  codCardTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    color: '#B45309',
  },
  codCardAmount: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 18,
    color: '#78350F',
    marginTop: 2,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFBEB',
    padding: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  checkboxRowChecked: {
    backgroundColor: '#FEF3C7',
    borderColor: '#D97706',
  },
  checkboxBox: {
    width: 22,
    height: 22,
    borderRadius: RADIUS.sm,
    borderWidth: 2,
    borderColor: '#B45309',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxBoxChecked: {
    backgroundColor: '#B45309',
  },
  checkboxLabel: {
    flex: 1,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 12,
    color: '#78350F',
  },
  sigHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sigTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    color: '#475569',
  },
  signaturePad: {
    height: 80,
    borderRadius: RADIUS.md,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#94A3B8',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
  },
  signPlaceholderText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: '#94A3B8',
  },
  signedMock: {
    alignItems: 'center',
  },
  signedMockText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 14,
    color: '#00288E',
    fontStyle: 'italic',
  },
  signedTimestamp: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 10,
    color: '#15803D',
    marginTop: 2,
  },
  confirmHandoverBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 50,
    borderRadius: RADIUS.md,
    backgroundColor: '#15803D',
    gap: 8,
    marginTop: 4,
    ...SHADOWS.level2,
  },
  confirmHandoverBtnText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  successModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  successModalCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    gap: 12,
    ...SHADOWS.level3,
  },
  successIconCircle: {
    width: 68,
    height: 68,
    borderRadius: RADIUS.full,
    backgroundColor: '#DCFCE7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  successModalTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 20,
    color: '#0F172A',
  },
  successModalSub: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 13,
    color: '#475569',
    textAlign: 'center',
  },
  payoutSummaryBox: {
    backgroundColor: '#F1F5F9',
    padding: 12,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    width: '100%',
    gap: 4,
  },
  payoutEarnedText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 14,
    color: '#15803D',
  },
  payoutCodText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: 12,
    color: '#78350F',
  },
  successNextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: '#00288E',
    gap: 8,
    marginTop: 6,
  },
  successNextBtnText: {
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
