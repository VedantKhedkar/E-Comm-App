import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  ShieldCheck,
  Plus,
  MapPin,
  Phone,
  Zap,
  Check,
  Edit2,
  Trash2,
  X,
  ArrowRight,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { SHADOWS } from '../../src/constants/shadows';
import { Button } from '../../src/components/Button';
import { Badge } from '../../src/components/Badge';
import { ScreenContainer } from '../../src/components/ScreenContainer';
import { useAuthStore } from '../../src/store/authStore';

export default function ShippingAddressScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const authState = useAuthStore();
  const getAddresses = authState.getAddresses;
  const addresses = typeof getAddresses === 'function'
    ? getAddresses()
    : (authState.user?.addresses || authState.guestAddresses || []).map((a) => ({
        ...a,
        name: a.name || a.fullName || '',
        fullName: a.fullName || a.name || '',
        addressLine1: a.addressLine1 || a.line1 || '',
        addressLine2: a.addressLine2 || a.line2 || '',
      }));
  const { addAddress, removeAddress, setDefaultAddress, fetchAddresses } = authState;

  React.useEffect(() => {
    fetchAddresses?.().then((list) => {
      if (list && list.length > 0 && !selectedAddressId) {
        const def = list.find((a) => a.isDefault);
        setSelectedAddressId(def ? def.id : list[0].id);
      }
    }).catch(() => {});
  }, []);

  const [selectedAddressId, setSelectedAddressId] = useState(
    addresses.find((a) => a.isDefault)?.id || addresses[0]?.id || ''
  );

  const [modalVisible, setModalVisible] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
    type: 'HOME',
  });
  const [formError, setFormError] = useState('');

  const handleSaveNewAddress = async () => {
    if (!formData.name.trim() || !formData.phone.trim() || !formData.addressLine1.trim() || !formData.pincode.trim()) {
      setFormError('Please fill all required fields');
      return;
    }
    if (formData.phone.replace(/\D/g, '').length < 10) {
      setFormError('Please enter a valid 10-digit mobile number');
      return;
    }
    if (formData.pincode.replace(/\D/g, '').length !== 6) {
      setFormError('Please enter a valid 6-digit Indian PIN code');
      return;
    }

    try {
      setFormError('');
      const created = await addAddress(formData);
      if (created?.id) {
        setSelectedAddressId(created.id);
      }
      setModalVisible(false);
      setFormData({
        name: '',
        phone: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        pincode: '',
        type: 'HOME',
      });
    } catch (err) {
      setFormError(err.message || 'Failed to save address');
    }
  };

  const handleProceedToPayment = () => {
    if (!selectedAddressId && addresses.length > 0) {
      setSelectedAddressId(addresses[0].id);
    }
    router.push({
      pathname: '/checkout/payment',
      params: { addressId: selectedAddressId },
    });
  };

  return (
    <ScreenContainer backgroundColor={COLORS.surfaceCard} statusBarStyle="dark" edges={['top']}>
      <View style={styles.screen}>
        {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
            accessibilityLabel="Go back"
          >
            <ArrowLeft size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>

          <View style={styles.headerTitleCol}>
            <Text style={styles.headerTitle}>Select Delivery Address</Text>
            <Text style={styles.headerSub}>Step 1 of 2: Shipping</Text>
          </View>

          <View style={styles.secureBadge}>
            <ShieldCheck size={14} color={COLORS.tertiary} />
            <Text style={styles.secureText}>100% SECURE</Text>
          </View>
        </View>

        {/* 2-Step Progress Indicator */}
        <View style={styles.stepIndicator}>
          <View style={[styles.stepBar, styles.stepActive]} />
          <View style={styles.stepBar} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Add New Address Button */}
        <TouchableOpacity
          style={styles.addAddressCard}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.8}
        >
          <View style={styles.plusIconWrap}>
            <Plus size={20} color={COLORS.primary} />
          </View>
          <Text style={styles.addAddressCardText}>+ Add New Delivery Address</Text>
        </TouchableOpacity>

        {/* Saved Addresses List */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeaderText}>
            SAVED ADDRESSES ({addresses.length})
          </Text>
        </View>

        {addresses.map((addr) => {
          const isSelected = selectedAddressId === addr.id;
          return (
            <TouchableOpacity
              key={addr.id}
              style={[styles.addressCard, isSelected && styles.addressCardSelected]}
              onPress={() => setSelectedAddressId(addr.id)}
              activeOpacity={0.9}
            >
              <View style={styles.cardTopRow}>
                {/* Radio Circle */}
                <View style={[styles.radioOuter, isSelected && styles.radioOuterSelected]}>
                  {isSelected ? <View style={styles.radioInner} /> : null}
                </View>

                {/* Details */}
                <View style={styles.cardDetails}>
                  <View style={styles.nameBadgeRow}>
                    <Text style={styles.addressName}>{addr.name}</Text>
                    <Badge
                      label={addr.type || 'HOME'}
                      variant={addr.type === 'WORK' ? 'neutral' : 'primary'}
                      size="sm"
                    />
                    {addr.isDefault ? (
                      <View style={styles.defaultPill}>
                        <Check size={12} color={COLORS.tertiary} />
                        <Text style={styles.defaultPillText}>DEFAULT</Text>
                      </View>
                    ) : null}
                  </View>

                  <Text style={styles.addressLine}>
                    {addr.addressLine1}
                    {addr.addressLine2 ? `, ${addr.addressLine2}` : ''}
                  </Text>
                  <Text style={styles.addressCityPincode}>
                    {addr.city}, {addr.state} - {addr.pincode}
                  </Text>

                  <View style={styles.phoneRow}>
                    <Phone size={14} color={COLORS.textSecondary} />
                    <Text style={styles.phoneText}>{addr.phone}</Text>
                  </View>

                  {/* Express Delivery Pill */}
                  <View style={styles.expressTag}>
                    <Zap size={14} color={COLORS.secondary} />
                    <Text style={styles.expressTagText}>
                      Eligible for Express Doorstep Delivery
                    </Text>
                  </View>

                  {/* Actions */}
                  <View style={styles.cardActionsRow}>
                    {!addr.isDefault ? (
                      <TouchableOpacity
                        onPress={() => setDefaultAddress(addr.id)}
                        style={styles.actionBtn}
                      >
                        <Text style={styles.actionBtnText}>Set as Default</Text>
                      </TouchableOpacity>
                    ) : null}

                    <TouchableOpacity
                      onPress={() => removeAddress(addr.id)}
                      style={styles.deleteBtn}
                    >
                      <Trash2 size={16} color={COLORS.error} />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Sticky Bottom Bar */}
      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <Button
          title="Deliver to this Address"
          variant="primary"
          size="lg"
          onPress={handleProceedToPayment}
          rightIcon={<ArrowRight size={20} color={COLORS.onPrimary} />}
        />
      </View>

      {/* Add New Address Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
        statusBarTranslucent={Platform.OS === 'android'}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <View style={[styles.modalContent, { paddingBottom: Math.max(insets.bottom, SPACING.lg) }]}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleRow}>
                <MapPin size={20} color={COLORS.primary} />
                <Text style={styles.modalTitle}>Add Delivery Address</Text>
              </View>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                style={styles.closeBtn}
              >
                <X size={20} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>

            {formError ? <Text style={styles.formErrorText}>{formError}</Text> : null}

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.inputLabel}>Full Name *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Full Name"
                value={formData.name}
                onChangeText={(name) => setFormData({ ...formData, name })}
              />

              <Text style={styles.inputLabel}>10-Digit Mobile Number *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 9876543210"
                keyboardType="phone-pad"
                maxLength={10}
                value={formData.phone}
                onChangeText={(phone) => setFormData({ ...formData, phone })}
              />

              <Text style={styles.inputLabel}>PIN Code *</Text>
              <TextInput
                style={styles.input}
                placeholder="6-digit Indian PIN Code"
                keyboardType="numeric"
                maxLength={6}
                value={formData.pincode}
                onChangeText={(pincode) => setFormData({ ...formData, pincode })}
              />

              <Text style={styles.inputLabel}>Flat, House No., Building *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Flat 402, Sea Breeze Apts"
                value={formData.addressLine1}
                onChangeText={(addressLine1) => setFormData({ ...formData, addressLine1 })}
              />

              <Text style={styles.inputLabel}>Area, Colony, Street, Sector</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Street, Locality"
                value={formData.addressLine2}
                onChangeText={(addressLine2) => setFormData({ ...formData, addressLine2 })}
              />

              <View style={styles.rowInputs}>
                <View style={styles.halfInput}>
                  <Text style={styles.inputLabel}>City</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.city}
                    onChangeText={(city) => setFormData({ ...formData, city })}
                  />
                </View>
                <View style={styles.halfInput}>
                  <Text style={styles.inputLabel}>State</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.state}
                    onChangeText={(state) => setFormData({ ...formData, state })}
                  />
                </View>
              </View>

              <Text style={styles.inputLabel}>Address Type</Text>
              <View style={styles.typeRow}>
                {['HOME', 'WORK'].map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.typeChip,
                      formData.type === type && styles.typeChipSelected,
                    ]}
                    onPress={() => setFormData({ ...formData, type })}
                  >
                    <Text
                      style={[
                        styles.typeChipText,
                        formData.type === type && styles.typeChipTextSelected,
                      ]}
                    >
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.modalBtnRow}>
                <Button
                  title="Save & Select Address"
                  variant="primary"
                  size="md"
                  onPress={handleSaveNewAddress}
                />
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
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
    backgroundColor: COLORS.surfaceCard,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingTop: SPACING.md,
    paddingHorizontal: SPACING.screenPadding,
    paddingBottom: SPACING.xs,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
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
    color: COLORS.primaryContainer,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  secureBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.savingsBg,
    paddingHorizontal: SPACING.xs + 4,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    gap: 4,
  },
  secureText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.tertiary,
    fontWeight: '700',
    fontSize: 10,
  },
  stepIndicator: {
    flexDirection: 'row',
    gap: SPACING.xs,
    paddingVertical: SPACING.xs + 2,
  },
  stepBar: {
    flex: 1,
    height: 4,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surfaceContainerHigh,
  },
  stepActive: {
    backgroundColor: COLORS.primary,
  },
  scrollContent: {
    padding: SPACING.screenPadding,
    paddingBottom: 110,
  },
  addAddressCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderStyle: 'dashed',
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  plusIconWrap: {
    width: 28,
    height: 28,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primaryFixed,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addAddressCardText: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.primary,
    fontWeight: '700',
  },
  sectionHeaderRow: {
    marginBottom: SPACING.sm,
  },
  sectionHeaderText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  addressCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    marginBottom: SPACING.sm + 2,
    ...SHADOWS.level1,
  },
  addressCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: '#FAF5FF',
  },
  cardTopRow: {
    flexDirection: 'row',
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.outline,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm + 2,
    marginTop: 2,
  },
  radioOuterSelected: {
    borderColor: COLORS.primary,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },
  cardDetails: {
    flex: 1,
  },
  nameBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
    marginBottom: 4,
  },
  addressName: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  defaultPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.savingsBg,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
    gap: 2,
  },
  defaultPillText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.tertiary,
    fontSize: 9,
    fontWeight: '800',
  },
  addressLine: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textPrimary,
    lineHeight: 18,
  },
  addressCityPincode: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: SPACING.xs + 2,
  },
  phoneText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  expressTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceContainerLow,
    paddingHorizontal: SPACING.xs + 4,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
    gap: 4,
    marginBottom: SPACING.sm,
    alignSelf: 'flex-start',
  },
  expressTagText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.secondary,
    fontWeight: '700',
    fontSize: 10,
  },
  cardActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.xs + 2,
  },
  actionBtn: {
    paddingVertical: 2,
  },
  actionBtnText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.primary,
    fontWeight: '700',
  },
  deleteBtn: {
    padding: 4,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.surfaceCard,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    padding: SPACING.screenPadding,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  modalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
  },
  modalTitle: {
    ...TYPOGRAPHY.headlineSm,
    color: COLORS.textPrimary,
  },
  closeBtn: {
    padding: SPACING.xs,
  },
  inputLabel: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontWeight: '700',
    marginBottom: 4,
    marginTop: SPACING.xs + 2,
  },
  input: {
    height: 44,
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  rowInputs: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  halfInput: {
    flex: 1,
  },
  typeRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: 4,
  },
  typeChip: {
    flex: 1,
    height: 38,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeChipSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryFixed,
  },
  typeChipText: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textSecondary,
  },
  typeChipTextSelected: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  formErrorText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.error,
    marginBottom: SPACING.sm,
  },
  modalBtnRow: {
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
  },
});
