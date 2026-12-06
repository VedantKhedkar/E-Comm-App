import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  TouchableOpacity,
  Modal,
  TextInput,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ShoppingBag,
  ShieldCheck,
  Tag,
  ArrowRight,
  MapPin,
  Truck,
  Trash2,
  Bookmark,
  CheckCircle2,
  ChevronRight,
  X,
  Sparkles,
  Percent,
  AlertCircle,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { SHADOWS } from '../../src/constants/shadows';
import { Header } from '../../src/components/Header';
import { QuantityStepper } from '../../src/components/QuantityStepper';
import { PriceText } from '../../src/components/PriceText';
import { Button } from '../../src/components/Button';
import { EmptyState } from '../../src/components/EmptyState';
import { Badge } from '../../src/components/Badge';
import { Divider } from '../../src/components/Divider';
import { formatINR } from '../../src/utils/formatters';
import { useCartStore } from '../../src/store/cartStore';
import { useAuthStore } from '../../src/store/authStore';
import { cartService } from '../../src/lib/api/services/cartService';

export default function CartScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    items,
    savedForLater,
    appliedCoupon,
    warnings,
    pendingItemIds = {},
    fetchServerCart,
    updateQuantity,
    removeFromCart,
    saveForLater,
    moveToCartFromSaved,
    removeSavedForLater,
    applyCoupon,
    removeCoupon,
    getSubtotal,
    getTotalMrp,
    getTotalSavings,
    getCouponDiscount,
    getDeliveryFee,
    getGrandTotal,
    getTotalCount,
  } = useCartStore();

  const { isAuthenticated, getAddresses } = useAuthStore();
  const addresses = typeof getAddresses === 'function' ? getAddresses() : [];
  const defaultAddress = addresses.find((a) => a.isDefault) || addresses[0] || null;

  const [couponModalVisible, setCouponModalVisible] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [availableCoupons, setAvailableCoupons] = useState([]);
  const [loadingCoupons, setLoadingCoupons] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      fetchServerCart();
    }
  }, [isAuthenticated, fetchServerCart]);

  useEffect(() => {
    if (couponModalVisible && isAuthenticated) {
      setLoadingCoupons(true);
      setCouponError('');
      cartService
        .getAvailableCoupons()
        .then((res) => {
          setAvailableCoupons(Array.isArray(res?.coupons) ? res.coupons : []);
        })
        .catch((err) => {
          setAvailableCoupons([]);
          setCouponError(err.message || 'Failed to load available coupons');
        })
        .finally(() => setLoadingCoupons(false));
    } else if (couponModalVisible && !isAuthenticated) {
      setAvailableCoupons([]);
    }
  }, [couponModalVisible, isAuthenticated]);

  const subtotal = getSubtotal();
  const totalMrp = getTotalMrp();
  const savings = getTotalSavings();
  const couponDiscount = getCouponDiscount();
  const deliveryFee = getDeliveryFee();
  const grandTotal = getGrandTotal();
  const totalCount = getTotalCount();

  const handleApplyCoupon = async (coupon) => {
    try {
      setCouponError('');
      await applyCoupon(coupon);
      setCouponModalVisible(false);
      setCouponInput('');
    } catch (err) {
      setCouponError(err.message || 'Unable to apply coupon');
    }
  };

  const handleApplyCustomCode = async () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponError('Please enter a coupon code');
      return;
    }
    try {
      setCouponError('');
      await applyCoupon(code);
      setCouponModalVisible(false);
      setCouponInput('');
    } catch (err) {
      setCouponError(err.message || 'Invalid or expired coupon code');
    }
  };

  return (
    <View style={styles.screen}>
      <Header
        title="Shopping Cart"
        subtitle={`${totalCount} ${totalCount === 1 ? 'Item' : 'Items'}`}
      />

      {items.length === 0 && savedForLater.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag size={48} color={COLORS.primaryContainer} />}
          title="Your Cart is Empty"
          description="Explore our best selling authentic Indian retail collections and add items to your bag."
          actionTitle="Shop Now"
          onActionPress={() => router.push('/(tabs)')}
        />
      ) : (
        <>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Delivery Address & SLA Strip */}
            <View style={styles.deliveryAddressStrip}>
              <View style={styles.addressRow}>
                <View style={styles.addressLeft}>
                  <MapPin size={18} color={COLORS.primary} style={styles.pinIcon} />
                  <View style={styles.addressTextCol}>
                    {defaultAddress ? (
                      <>
                        <Text style={styles.deliverToText} numberOfLines={1}>
                          Deliver to: <Text style={styles.boldText}>{defaultAddress.name || defaultAddress.fullName}, {defaultAddress.pincode}</Text>
                        </Text>
                        <Text style={styles.subAddressText} numberOfLines={1}>
                          {defaultAddress.addressLine2 || defaultAddress.line2 || defaultAddress.city || ''}
                        </Text>
                      </>
                    ) : (
                      <>
                        <Text style={styles.deliverToText} numberOfLines={1}>
                          Add delivery address
                        </Text>
                        <Text style={styles.subAddressText} numberOfLines={1}>
                          Select or add an address to check delivery
                        </Text>
                      </>
                    )}
                  </View>
                </View>
                <TouchableOpacity
                  onPress={() => router.push('/checkout/shipping')}
                  style={styles.changeAddressBtn}
                >
                  <Text style={styles.changeAddressText}>Change</Text>
                </TouchableOpacity>
              </View>

              {/* Express SLA Pill */}
              <View style={styles.slaPill}>
                <Truck size={14} color={COLORS.tertiary} />
                <Text style={styles.slaText}>
                  Estimated Delivery: <Text style={styles.boldText}>2–4 business days</Text>
                </Text>
              </View>
            </View>

            {/* Free Delivery Bar */}
            <View style={styles.freeDeliveryStrip}>
              <Tag size={16} color={COLORS.savingsText} />
              <Text style={styles.freeDeliveryText}>
                {deliveryFee === 0
                  ? 'Yay! You unlocked FREE Express Delivery on this order.'
                  : `Add ${formatINR(499 - subtotal > 0 ? 499 - subtotal : 0)} more for FREE Delivery.`}
              </Text>
            </View>

            {/* Server Cart Warnings Banner */}
            {Array.isArray(warnings) && warnings.length > 0 ? (
              <View style={styles.warningContainer}>
                {warnings.map((w, idx) => (
                  <View key={idx} style={styles.warningItem}>
                    <AlertCircle size={16} color={COLORS.error} />
                    <Text style={styles.warningText}>{w.message}</Text>
                  </View>
                ))}
              </View>
            ) : null}

            {/* Cart Items List */}
            {items.length > 0 ? (
              <View style={styles.itemsList}>
                {items.map((item) => {
                  const isLineBusy = Boolean(pendingItemIds[item.id]);
                  return (
                  <View key={`${item.productId}-${item.variantSku}`} style={styles.cartItemCard}>
                    <View style={styles.itemRow}>
                      <View style={[styles.itemImage, { backgroundColor: '#F1F5F9', overflow: 'hidden', justifyContent: 'center', alignItems: 'center' }]}>
                        {item.image ? (
                          <Image
                            source={{ uri: item.image }}
                            style={{ width: '100%', height: '100%' }}
                            resizeMode="cover"
                          />
                        ) : (
                          <ShoppingBag size={24} color="#94A3B8" />
                        )}
                      </View>

                      <View style={styles.itemInfo}>
                        <Text style={styles.itemBrand}>{item.brand}</Text>
                        <Text style={styles.itemTitle} numberOfLines={2}>
                          {item.title}
                        </Text>

                        {item.variantLabel ? (
                          <Text style={styles.variantBadge}>{item.variantLabel}</Text>
                        ) : null}

                        <View style={styles.priceRow}>
                          <PriceText price={item.price} mrp={item.mrp} size="card" />
                        </View>
                      </View>
                    </View>

                    <Divider marginVertical={SPACING.sm} />

                    <View style={styles.itemActionRow}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <QuantityStepper
                          value={item.quantity}
                          max={item.stock}
                          disabled={isLineBusy}
                          onChange={(newQty) =>
                            updateQuantity(item.id, item.variantSku, newQty)
                          }
                          size="sm"
                        />
                        {isLineBusy ? (
                          <ActivityIndicator size="small" color={COLORS.primary} />
                        ) : null}
                      </View>

                      {/* Secondary Actions */}
                      <View style={styles.secondaryActions}>
                        <TouchableOpacity
                          disabled={isLineBusy}
                          onPress={() => saveForLater(item.id, item.variantSku)}
                          style={[styles.saveForLaterBtn, isLineBusy && { opacity: 0.5 }]}
                        >
                          <Bookmark size={14} color={COLORS.textSecondary} />
                          <Text style={styles.saveForLaterText}>Save for Later</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          disabled={isLineBusy}
                          onPress={() => removeFromCart(item.id, item.variantSku)}
                          style={[styles.removeBtn, isLineBusy && { opacity: 0.5 }]}
                          accessibilityLabel="Remove item"
                        >
                          <Trash2 size={16} color={COLORS.error} />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                  );
                })}
              </View>
            ) : (
              <View style={styles.emptyCartCard}>
                <Text style={styles.emptyCartText}>No active items in cart.</Text>
              </View>
            )}

            {/* Apply Coupon & Bank Offers Clickable Card */}
            <TouchableOpacity
              style={styles.couponCard}
              onPress={() => setCouponModalVisible(true)}
              activeOpacity={0.8}
            >
              <View style={styles.couponCardLeft}>
                <View style={styles.couponIconWrap}>
                  <Percent size={18} color={COLORS.primary} />
                </View>
                <View style={styles.couponMeta}>
                  {appliedCoupon ? (
                    <>
                      <View style={styles.appliedRow}>
                        <Text style={styles.couponCodeBadge}>{appliedCoupon.code}</Text>
                        <Badge label="Applied" variant="success" size="sm" />
                      </View>
                      <Text style={styles.couponSavingsSubtext}>
                        You saved {formatINR(couponDiscount)} with this offer
                      </Text>
                    </>
                  ) : (
                    <>
                      <Text style={styles.couponTitle}>Apply Store Coupon / Offers</Text>
                      <Text style={styles.couponSubtitle}>
                        Save up to 10% or ₹500 with Bharat coupons
                      </Text>
                    </>
                  )}
                </View>
              </View>

              {appliedCoupon ? (
                <TouchableOpacity
                  onPress={(e) => {
                    e.stopPropagation();
                    removeCoupon();
                  }}
                  style={styles.removeCouponBtn}
                >
                  <Text style={styles.removeCouponText}>Remove</Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.viewOffersCol}>
                  <Text style={styles.viewOffersText}>View Offers</Text>
                  <ChevronRight size={16} color={COLORS.primary} />
                </View>
              )}
            </TouchableOpacity>

            {/* Saved for Later Section */}
            {savedForLater.length > 0 ? (
              <View style={styles.savedSection}>
                <View style={styles.savedHeader}>
                  <Text style={styles.savedHeading}>Saved for Later ({savedForLater.length})</Text>
                </View>

                {savedForLater.map((savedItem) => (
                  <View key={savedItem.variantSku} style={styles.savedCard}>
                    <Image source={{ uri: savedItem.image }} style={styles.savedThumb} />
                    <View style={styles.savedDetails}>
                      <Text style={styles.savedBrand}>{savedItem.brand}</Text>
                      <Text style={styles.savedTitle} numberOfLines={1}>
                        {savedItem.title}
                      </Text>
                      <PriceText price={savedItem.price} mrp={savedItem.mrp} size="card" />

                      <View style={styles.savedBtnRow}>
                        <TouchableOpacity
                          style={styles.moveToCartBtn}
                          onPress={() => moveToCartFromSaved(savedItem)}
                        >
                          <Text style={styles.moveToCartText}>Move to Cart</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          onPress={() => removeSavedForLater(savedItem.variantSku)}
                          style={styles.deleteSavedBtn}
                        >
                          <Trash2 size={16} color={COLORS.textSecondary} />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            ) : null}

            {/* Price Breakdown / Bill Details */}
            {items.length > 0 ? (
              <View style={styles.billCard}>
                <Text style={styles.billHeading}>PRICE DETAILS ({totalCount} Items)</Text>
                <Divider marginVertical={SPACING.xs + 2} />

                <View style={styles.billRow}>
                  <Text style={styles.billLabel}>Total MRP</Text>
                  <Text style={styles.billValue}>{formatINR(totalMrp)}</Text>
                </View>

                <View style={styles.billRow}>
                  <Text style={styles.billLabel}>Discount on MRP</Text>
                  <Text style={styles.discountValue}>- {formatINR(savings)}</Text>
                </View>

                {appliedCoupon ? (
                  <View style={styles.billRow}>
                    <Text style={styles.billLabel}>Coupon Discount ({appliedCoupon.code})</Text>
                    <Text style={styles.discountValue}>- {formatINR(couponDiscount)}</Text>
                  </View>
                ) : null}

                <View style={styles.billRow}>
                  <Text style={styles.billLabel}>Delivery Charges</Text>
                  <Text style={deliveryFee === 0 ? styles.freeValue : styles.billValue}>
                    {deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}
                  </Text>
                </View>

                <View style={styles.billRow}>
                  <Text style={styles.billLabel}>Applicable Taxes (GST included)</Text>
                  <Text style={styles.includedValue}>Included</Text>
                </View>

                <Divider marginVertical={SPACING.sm} />

                <View style={styles.billRow}>
                  <Text style={styles.totalLabel}>Total Amount</Text>
                  <Text style={styles.totalValue}>{formatINR(grandTotal)}</Text>
                </View>

                {savings + couponDiscount > 0 ? (
                  <View style={styles.savingsCallout}>
                    <CheckCircle2 size={16} color={COLORS.savingsText} />
                    <Text style={styles.savingsCalloutText}>
                      You will save {formatINR(savings + couponDiscount)} on this order
                    </Text>
                  </View>
                ) : null}
              </View>
            ) : null}

            {/* Safe Payment Guarantee */}
            <View style={styles.securityStrip}>
              <ShieldCheck size={18} color={COLORS.tertiaryAccent} />
              <Text style={styles.securityText}>
                100% Genuine Handlooms • Doorstep Inspection • 256-Bit Encrypted
              </Text>
            </View>
          </ScrollView>

          {/* Sticky Bottom Action Sheet */}
          {items.length > 0 ? (
            <View style={styles.stickyBottomBar}>
              <View style={styles.bottomPriceCol}>
                <Text style={styles.bottomPriceLabel}>Total Payable</Text>
                <Text style={styles.bottomPriceValue}>{formatINR(grandTotal)}</Text>
              </View>

              <View style={styles.bottomButtonCol}>
                <Button
                  title="Proceed to Checkout"
                  variant="primary"
                  size="md"
                  onPress={() => router.push('/checkout/shipping')}
                  rightIcon={<ArrowRight size={18} color={COLORS.onPrimary} />}
                />
              </View>
            </View>
          ) : null}
        </>
      )}

      {/* Coupon Selection Modal */}
      <Modal
        visible={couponModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setCouponModalVisible(false)}
        statusBarTranslucent={Platform.OS === 'android'}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { paddingBottom: Math.max(insets.bottom, SPACING.lg) }]}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleRow}>
                <Sparkles size={20} color={COLORS.secondary} />
                <Text style={styles.modalTitle}>Available Coupons</Text>
              </View>
              <TouchableOpacity
                onPress={() => setCouponModalVisible(false)}
                style={styles.modalCloseBtn}
              >
                <X size={20} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>

            {/* Coupon Code Input */}
            <View style={styles.couponInputRow}>
              <TextInput
                style={styles.couponInput}
                placeholder="Enter coupon code"
                placeholderTextColor={COLORS.textTertiary}
                value={couponInput}
                onChangeText={(text) => {
                  setCouponInput(text);
                  setCouponError('');
                }}
                autoCapitalize="characters"
              />
              <TouchableOpacity
                style={styles.applyCodeBtn}
                onPress={handleApplyCustomCode}
              >
                <Text style={styles.applyCodeBtnText}>Apply</Text>
              </TouchableOpacity>
            </View>

            {couponError ? (
              <Text style={styles.couponErrorText}>{couponError}</Text>
            ) : null}

            {/* Coupon Cards List */}
            <ScrollView style={styles.couponsList} showsVerticalScrollIndicator={false}>
              {loadingCoupons ? (
                <View style={{ padding: 24, alignItems: 'center' }}>
                  <ActivityIndicator size="small" color={COLORS.primary} />
                  <Text style={[styles.couponSubtitle, { marginTop: 8 }]}>Loading best offers...</Text>
                </View>
              ) : !isAuthenticated ? (
                <View style={{ padding: 24, alignItems: 'center', gap: 10 }}>
                  <Text style={{ color: COLORS.textSecondary, fontSize: 13, textAlign: 'center' }}>
                    Log in to view and apply promotional coupons to your order.
                  </Text>
                  <Button
                    title="Log In"
                    variant="primary"
                    size="sm"
                    onPress={() => {
                      setCouponModalVisible(false);
                      router.push('/(auth)/login');
                    }}
                  />
                </View>
              ) : availableCoupons.length === 0 ? (
                <View style={{ padding: 24, alignItems: 'center' }}>
                  <Text style={{ color: COLORS.textSecondary, fontSize: 13, textAlign: 'center' }}>
                    No active coupons available right now.
                  </Text>
                </View>
              ) : (
                availableCoupons.map((coupon) => {
                  const isSelected = appliedCoupon?.code === coupon.code;
                  const isEligible = coupon.eligible !== false;
                  return (
                    <View key={coupon.code} style={[styles.couponItemCard, !isEligible && { opacity: 0.75 }]}>
                      <View style={styles.couponItemTop}>
                        <View style={styles.codeTag}>
                          <Text style={styles.codeTagText}>{coupon.code}</Text>
                        </View>
                        <TouchableOpacity
                          disabled={!isEligible && !isSelected}
                          style={[
                            styles.couponApplyBtn,
                            isSelected && styles.couponAppliedBtn,
                            !isEligible && !isSelected && { backgroundColor: COLORS.surfaceBorder },
                          ]}
                          onPress={() =>
                            isSelected ? removeCoupon() : handleApplyCoupon(coupon)
                          }
                        >
                          <Text
                            style={[
                              styles.couponApplyBtnText,
                              isSelected && styles.couponAppliedBtnText,
                              !isEligible && !isSelected && { color: COLORS.textTertiary },
                            ]}
                          >
                            {isSelected ? 'Applied' : 'Apply'}
                          </Text>
                        </TouchableOpacity>
                      </View>

                      <Text style={styles.couponItemTitle}>{coupon.title || coupon.description}</Text>
                      <Text style={styles.couponItemDesc}>{coupon.description || coupon.terms}</Text>

                      {!isEligible && coupon.message ? (
                        <View style={{ marginTop: 6, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                          <AlertCircle size={12} color={COLORS.textSecondary} />
                          <Text style={{ fontSize: 12, color: COLORS.textSecondary }}>{coupon.message}</Text>
                        </View>
                      ) : null}
                    </View>
                  );
                })
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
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
    paddingBottom: 120,
  },
  deliveryAddressStrip: {
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: RADIUS.lg,
    padding: SPACING.sm + 4,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs + 2,
  },
  addressLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: SPACING.sm,
  },
  pinIcon: {
    marginRight: SPACING.xs + 4,
  },
  addressTextCol: {
    flex: 1,
  },
  deliverToText: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.onSurface,
  },
  boldText: {
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  subAddressText: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  changeAddressBtn: {
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surfaceCard,
    borderWidth: 1,
    borderColor: COLORS.primaryContainer,
  },
  changeAddressText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.primaryContainer,
    fontWeight: '700',
  },
  slaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceCard,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.md,
    alignSelf: 'flex-start',
  },
  slaText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.tertiary,
    marginLeft: SPACING.xs,
  },
  freeDeliveryStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.savingsBg,
    padding: SPACING.sm + 2,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    marginBottom: SPACING.md,
  },
  freeDeliveryText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.savingsText,
    marginLeft: SPACING.xs + 2,
    flex: 1,
  },
  itemsList: {
    marginBottom: SPACING.md,
  },
  cartItemCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.sm,
    ...SHADOWS.level1,
  },
  itemRow: {
    flexDirection: 'row',
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceContainerLow,
    marginRight: SPACING.sm + 4,
  },
  itemInfo: {
    flex: 1,
    justifyContent: 'center',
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
    marginTop: 2,
    marginBottom: 4,
  },
  variantBadge: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    backgroundColor: COLORS.surfaceContainerLow,
    paddingHorizontal: SPACING.xs + 2,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  priceRow: {
    marginTop: 2,
  },
  itemActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  secondaryActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  saveForLaterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceContainerLow,
    gap: 4,
  },
  saveForLaterText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  removeBtn: {
    padding: SPACING.xs + 2,
    borderRadius: RADIUS.md,
    backgroundColor: '#FEE2E2',
  },
  emptyCartCard: {
    padding: SPACING.lg,
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  emptyCartText: {
    ...TYPOGRAPHY.bodyMd,
    color: COLORS.textSecondary,
  },
  couponCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOWS.level1,
  },
  couponCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  couponIconWrap: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primaryFixed,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm + 2,
  },
  couponMeta: {
    flex: 1,
  },
  appliedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
  },
  couponCodeBadge: {
    ...TYPOGRAPHY.labelMd,
    fontWeight: '700',
    color: COLORS.primary,
    letterSpacing: 1,
  },
  couponSavingsSubtext: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.tertiary,
    fontWeight: '600',
    marginTop: 2,
  },
  couponTitle: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  couponSubtitle: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  viewOffersCol: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: SPACING.sm,
  },
  viewOffersText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.primaryContainer,
    fontWeight: '700',
  },
  removeCouponBtn: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  removeCouponText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.error,
    fontWeight: '700',
  },
  savedSection: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  savedHeader: {
    marginBottom: SPACING.sm,
  },
  savedHeading: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  savedCard: {
    flexDirection: 'row',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  savedThumb: {
    width: 60,
    height: 60,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceContainerLow,
    marginRight: SPACING.sm,
  },
  savedDetails: {
    flex: 1,
    justifyContent: 'center',
  },
  savedBrand: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.secondary,
    fontWeight: '700',
  },
  savedTitle: {
    ...TYPOGRAPHY.labelSm,
    color: COLORS.textPrimary,
  },
  savedBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.xs,
  },
  moveToCartBtn: {
    backgroundColor: COLORS.primaryFixed,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
  },
  moveToCartText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.primary,
    fontWeight: '700',
  },
  deleteSavedBtn: {
    padding: 4,
  },
  billCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOWS.level1,
  },
  billHeading: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textSecondary,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: SPACING.xs,
  },
  billLabel: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textSecondary,
  },
  billValue: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
  },
  discountValue: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.savingsText,
    fontWeight: '700',
  },
  freeValue: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.savingsText,
    fontWeight: '700',
  },
  includedValue: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
  },
  totalLabel: {
    ...TYPOGRAPHY.headlineSm,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  totalValue: {
    ...TYPOGRAPHY.headlineSm,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  savingsCallout: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.savingsBg,
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
    marginTop: SPACING.sm,
    gap: SPACING.xs,
  },
  savingsCalloutText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.savingsText,
    fontWeight: '700',
    flex: 1,
  },
  securityStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.sm,
    gap: SPACING.xs,
  },
  securityText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontSize: 10,
    textAlign: 'center',
  },
  stickyBottomBar: {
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
    maxHeight: '80%',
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
  modalCloseBtn: {
    padding: SPACING.xs,
  },
  couponInputRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  couponInput: {
    flex: 1,
    height: 44,
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  applyCodeBtn: {
    backgroundColor: COLORS.primaryContainer,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  applyCodeBtnText: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.onPrimary,
    fontWeight: '700',
  },
  couponErrorText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.error,
    marginBottom: SPACING.sm,
  },
  couponsList: {
    marginTop: SPACING.sm,
  },
  couponItemCard: {
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  couponItemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  codeTag: {
    backgroundColor: COLORS.primaryFixed,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderStyle: 'dashed',
  },
  codeTagText: {
    ...TYPOGRAPHY.labelMd,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 1,
  },
  couponApplyBtn: {
    paddingHorizontal: SPACING.md + 4,
    paddingVertical: 7,
    minWidth: 76,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primaryContainer,
  },
  couponAppliedBtn: {
    backgroundColor: COLORS.tertiaryContainer,
  },
  couponApplyBtnText: {
    ...TYPOGRAPHY.labelXs,
    fontWeight: '700',
    color: COLORS.onPrimary,
  },
  couponAppliedBtnText: {
    color: COLORS.onTertiary,
  },
  couponItemTitle: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '700',
    marginTop: 4,
  },
  couponItemDesc: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textSecondary,
    marginTop: 2,
    fontSize: 12,
  },
});
