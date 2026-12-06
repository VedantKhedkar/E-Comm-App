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
  MapPin,
  Plus,
  Phone,
  Check,
  Trash2,
  X,
  Home,
  Briefcase,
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

export default function SavedAddressesScreen() {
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
    fetchAddresses?.().catch(() => {});
  }, []);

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

  const handleSaveAddress = async () => {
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
      await addAddress(formData);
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
          <Text style={styles.headerTitle}>Saved Delivery Addresses</Text>
          <Text style={styles.headerSub}>
            {addresses.length} {addresses.length === 1 ? 'Address' : 'Addresses'} Available
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Add New Address Action Button */}
        <TouchableOpacity
          style={styles.addBtnCard}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.8}
        >
          <View style={styles.plusIconWrap}>
            <Plus size={20} color={COLORS.primary} />
          </View>
          <Text style={styles.addBtnCardText}>+ Add New Address</Text>
        </TouchableOpacity>

        {/* Addresses List */}
        {addresses.map((addr) => (
          <View key={addr.id} style={styles.addressCard}>
            <View style={styles.cardHeader}>
              <View style={styles.nameRow}>
                {addr.type === 'WORK' ? (
                  <Briefcase size={16} color={COLORS.primary} />
                ) : (
                  <Home size={16} color={COLORS.primary} />
                )}
                <Text style={styles.addressName}>{addr.name}</Text>
                <Badge
                  label={addr.type || 'HOME'}
                  variant={addr.type === 'WORK' ? 'neutral' : 'primary'}
                  size="sm"
                />
              </View>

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
            <Text style={styles.cityPincode}>
              {addr.city}, {addr.state} - {addr.pincode}
            </Text>

            <View style={styles.phoneRow}>
              <Phone size={14} color={COLORS.textSecondary} />
              <Text style={styles.phoneText}>{addr.phone}</Text>
            </View>

            <View style={styles.cardActionsRow}>
              {!addr.isDefault ? (
                <TouchableOpacity
                  onPress={() => setDefaultAddress(addr.id)}
                  style={styles.actionBtn}
                >
                  <Text style={styles.actionBtnText}>Make Default</Text>
                </TouchableOpacity>
              ) : (
                <Text style={styles.defaultActiveNote}>Default Shipping Address</Text>
              )}

              {addresses.length > 1 ? (
                <TouchableOpacity
                  onPress={() => removeAddress(addr.id)}
                  style={styles.deleteBtn}
                >
                  <Trash2 size={16} color={COLORS.error} />
                </TouchableOpacity>
              ) : null}
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Add Address Modal */}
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

              <Text style={styles.inputLabel}>Area, Colony, Street</Text>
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
                  title="Save Address"
                  variant="primary"
                  size="md"
                  onPress={handleSaveAddress}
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
    paddingBottom: SPACING.xl * 2,
  },
  addBtnCard: {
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
  addBtnCardText: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.primary,
    fontWeight: '700',
  },
  addressCard: {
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
    marginBottom: SPACING.xs,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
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
    marginTop: 2,
  },
  cityPincode: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  phoneText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  cardActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.xs + 4,
  },
  actionBtn: {
    paddingVertical: 4,
  },
  actionBtnText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.primary,
    fontWeight: '700',
  },
  defaultActiveNote: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.tertiary,
    fontWeight: '600',
  },
  deleteBtn: {
    padding: 4,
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
