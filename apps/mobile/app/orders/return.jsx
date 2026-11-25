import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  Camera,
  X,
  Truck,
  ArrowRight,
  Clock,
  Lock,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { SHADOWS } from '../../src/constants/shadows';
import { Button } from '../../src/components/Button';
import { Badge } from '../../src/components/Badge';
import { formatINR } from '../../src/utils/formatters';
import { useOrderStore } from '../../src/store/orderStore';

const RETURN_REASONS = [
  'Defect in fabric or loose zari thread',
  'Color differs slightly from studio photos',
  'Size or drape fit issue',
  'Received incorrect item',
  'Quality does not meet expectations',
  'Ordered by mistake',
];

export default function ReturnRequestScreen() {
  const router = useRouter();
  const { orderId } = useLocalSearchParams();
  const { getOrderById } = useOrderStore();
  const order = getOrderById(orderId) || {
    id: 'BHR-84920',
    items: [
      {
        title: 'Pure Katan Silk Banarasi Saree with Antique Zari Weave',
        brand: 'Varanasi Master Weavers',
        price: 14499,
        image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500&q=80',
      },
    ],
    shippingAddress: {
      name: 'Rahul Sharma',
      phone: '+91 98765 43210',
      addressLine1: 'Flat 402, Sea Breeze Apts, Bandra West',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400050',
    },
  };

  const item = order.items?.[0] || {};
  const [resolutionType, setResolutionType] = useState('REFUND'); // 'REFUND' | 'EXCHANGE'
  const [selectedReason, setSelectedReason] = useState(RETURN_REASONS[1]);
  const [photos, setPhotos] = useState([
    'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500&q=80',
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAddPhoto = () => {
    if (photos.length >= 4) {
      Alert.alert('Maximum Uploads', 'You can upload up to 4 photos.');
      return;
    }
    setPhotos([
      ...photos,
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80',
    ]);
  };

  const handleRemovePhoto = (index) => {
    setPhotos(photos.filter((_, idx) => idx !== index));
  };

  const handleSubmitReturn = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      router.replace({
        pathname: '/orders/refund-status',
        params: { orderId: order.id, refundAmount: item.price || 14499 },
      });
    }, 600);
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
          <Text style={styles.headerTitle}>Return Request</Text>
          <Text style={styles.headerSub}>Order #{order.id}</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Notice Banner */}
        <View style={styles.noticeBanner}>
          <ShieldCheck size={20} color={COLORS.tertiary} />
          <View style={styles.noticeMeta}>
            <Text style={styles.noticeTitle}>7-Day Easy Handloom Window</Text>
            <Text style={styles.noticeSub}>
              Doorstep return & exchange window active for Order #{order.id}.
            </Text>
          </View>
        </View>

        {/* Item Identification Card */}
        <View style={styles.itemCard}>
          <Image source={{ uri: item.image }} style={styles.itemThumb} />
          <View style={styles.itemInfo}>
            <View style={styles.verifiedRow}>
              <CheckCircle2 size={12} color={COLORS.tertiary} />
              <Text style={styles.verifiedText}>VERIFIED HANDLOOM</Text>
            </View>
            <Text style={styles.itemTitle} numberOfLines={2}>
              {item.title}
            </Text>
            <Text style={styles.itemPrice}>{formatINR(item.price || 14499)}</Text>
          </View>
        </View>

        {/* Resolution Type Selector */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionHeading}>Choose Resolution Type</Text>
          <View style={styles.optionsList}>
            <TouchableOpacity
              style={[
                styles.resolutionOption,
                resolutionType === 'REFUND' && styles.resolutionOptionActive,
              ]}
              onPress={() => setResolutionType('REFUND')}
            >
              <View
                style={[
                  styles.radioOuter,
                  resolutionType === 'REFUND' && styles.radioOuterActive,
                ]}
              >
                {resolutionType === 'REFUND' ? <View style={styles.radioInner} /> : null}
              </View>
              <View style={styles.optionTextCol}>
                <Text style={styles.optionTitle}>
                  Refund to Original Method / Bank
                </Text>
                <Text style={styles.optionSub}>
                  Credited within 2-4 business days after pickup quality check
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.resolutionOption,
                resolutionType === 'EXCHANGE' && styles.resolutionOptionActive,
              ]}
              onPress={() => setResolutionType('EXCHANGE')}
            >
              <View
                style={[
                  styles.radioOuter,
                  resolutionType === 'EXCHANGE' && styles.radioOuterActive,
                ]}
              >
                {resolutionType === 'EXCHANGE' ? <View style={styles.radioInner} /> : null}
              </View>
              <View style={styles.optionTextCol}>
                <Text style={styles.optionTitle}>
                  Exchange for Different Size / Color
                </Text>
                <Text style={styles.optionSub}>
                  Direct doorstep swap on pickup date without reordering
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Return Reasons */}
        <View style={styles.sectionCard}>
          <View style={styles.headingRow}>
            <Text style={styles.sectionHeading}>Reason for Return</Text>
            <Text style={styles.requiredTag}>Required</Text>
          </View>

          <View style={styles.reasonsList}>
            {RETURN_REASONS.map((reason) => {
              const isSelected = selectedReason === reason;
              return (
                <TouchableOpacity
                  key={reason}
                  style={[
                    styles.reasonOption,
                    isSelected && styles.reasonOptionActive,
                  ]}
                  onPress={() => setSelectedReason(reason)}
                >
                  <View
                    style={[
                      styles.radioOuter,
                      isSelected && styles.radioOuterActive,
                    ]}
                  >
                    {isSelected ? <View style={styles.radioInner} /> : null}
                  </View>
                  <Text style={styles.reasonText}>{reason}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Photo Upload Section */}
        <View style={styles.sectionCard}>
          <View style={styles.headingRow}>
            <Text style={styles.sectionHeading}>Upload Photos of Item</Text>
            <Text style={styles.photoCount}>{photos.length}/4 Uploaded</Text>
          </View>
          <Text style={styles.photoDesc}>
            Required for artisanal return inspection. Include overall product view and defect/shade difference.
          </Text>

          <View style={styles.photosGrid}>
            {photos.map((uri, idx) => (
              <View key={idx} style={styles.photoThumbWrap}>
                <Image source={{ uri }} style={styles.photoThumb} />
                <TouchableOpacity
                  style={styles.removePhotoBtn}
                  onPress={() => handleRemovePhoto(idx)}
                >
                  <X size={12} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            ))}

            {photos.length < 4 ? (
              <TouchableOpacity
                style={styles.addPhotoBtn}
                onPress={handleAddPhoto}
                activeOpacity={0.8}
              >
                <Camera size={22} color={COLORS.primary} />
                <Text style={styles.addPhotoText}>+ Add Photo</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        {/* Doorstep Pickup Details */}
        <View style={styles.sectionCard}>
          <View style={styles.headingRow}>
            <View style={styles.pickupHeaderRow}>
              <Truck size={18} color={COLORS.primary} />
              <Text style={styles.sectionHeading}>Doorstep Pickup Address</Text>
            </View>
          </View>

          <View style={styles.addressBox}>
            <Text style={styles.pickupName}>
              {order.shippingAddress?.name || 'Rahul Sharma'} (HOME)
            </Text>
            <Text style={styles.pickupLine}>
              {order.shippingAddress?.addressLine1}, {order.shippingAddress?.city} -{' '}
              {order.shippingAddress?.pincode}
            </Text>
            <Text style={styles.pickupPhone}>
              Mobile: {order.shippingAddress?.phone}
            </Text>
          </View>

          <View style={styles.slaAssuranceRow}>
            <Clock size={16} color={COLORS.secondary} />
            <Text style={styles.slaAssuranceText}>
              Free doorstep pickup within 24-48 hours. Our partner will perform a quick 60-second inspection before handover.
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Sticky Bottom Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.bottomPriceCol}>
          <Text style={styles.bottomPriceLabel}>Refund Amount</Text>
          <Text style={styles.bottomPriceValue}>
            {formatINR(item.price || 14499)}
          </Text>
        </View>

        <View style={styles.bottomButtonCol}>
          <Button
            title={isSubmitting ? 'Submitting...' : 'Submit Request'}
            variant="primary"
            size="md"
            loading={isSubmitting}
            onPress={handleSubmitReturn}
            rightIcon={<ArrowRight size={18} color={COLORS.onPrimary} />}
          />
        </View>
      </View>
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
  scrollContent: {
    padding: SPACING.screenPadding,
    paddingBottom: 110,
  },
  noticeBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.savingsBg,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: SPACING.sm,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    marginBottom: SPACING.md,
  },
  noticeMeta: {
    flex: 1,
  },
  noticeTitle: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.savingsText,
    fontWeight: '700',
  },
  noticeSub: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.savingsText,
    marginTop: 2,
    lineHeight: 16,
  },
  itemCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOWS.level1,
  },
  itemThumb: {
    width: 64,
    height: 76,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceContainerLow,
    marginRight: SPACING.sm + 2,
  },
  itemInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  verifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  verifiedText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.tertiary,
    fontSize: 9,
    fontWeight: '800',
  },
  itemTitle: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  itemPrice: {
    ...TYPOGRAPHY.priceCard,
    color: COLORS.primary,
  },
  sectionCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOWS.level1,
  },
  sectionHeading: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  headingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  requiredTag: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.error,
    fontWeight: '700',
  },
  optionsList: {
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  resolutionOption: {
    flexDirection: 'row',
    padding: SPACING.sm + 2,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceContainerLow,
  },
  resolutionOptionActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryFixed,
  },
  radioOuter: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: COLORS.outline,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
    marginTop: 2,
  },
  radioOuterActive: {
    borderColor: COLORS.primary,
  },
  radioInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
  },
  optionTextCol: {
    flex: 1,
  },
  optionTitle: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  optionSub: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 2,
  },
  reasonsList: {
    gap: SPACING.xs + 2,
  },
  reasonOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceContainerLow,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  reasonOptionActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryFixed,
  },
  reasonText: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textPrimary,
    flex: 1,
  },
  photoCount: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.secondary,
    fontWeight: '700',
  },
  photoDesc: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textSecondary,
    fontSize: 12,
    marginBottom: SPACING.sm,
  },
  photosGrid: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  photoThumbWrap: {
    width: 68,
    height: 68,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    position: 'relative',
  },
  photoThumb: {
    width: '100%',
    height: '100%',
  },
  removePhotoBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPhotoBtn: {
    width: 68,
    height: 68,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceContainerLow,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  addPhotoText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 9,
  },
  pickupHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  addressBox: {
    backgroundColor: COLORS.surfaceContainerLow,
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.sm,
  },
  pickupName: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  pickupLine: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textSecondary,
    marginTop: 2,
    lineHeight: 18,
  },
  pickupPhone: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textPrimary,
    fontWeight: '600',
    marginTop: 4,
  },
  slaAssuranceRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  slaAssuranceText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    flex: 1,
    lineHeight: 16,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.surfaceCard,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingHorizontal: SPACING.screenPadding,
    paddingVertical: SPACING.sm + 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...SHADOWS.level2,
  },
  bottomPriceCol: {
    flex: 1,
  },
  bottomPriceLabel: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
  },
  bottomPriceValue: {
    ...TYPOGRAPHY.priceHero,
    color: COLORS.textPrimary,
    fontSize: 20,
    lineHeight: 24,
  },
  bottomButtonCol: {
    flex: 1.4,
  },
});
