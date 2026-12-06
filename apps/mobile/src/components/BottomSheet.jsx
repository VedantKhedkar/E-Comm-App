import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TouchableWithoutFeedback,
  ScrollView,
  Platform,
} from 'react-native';
import { X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../constants/colors';
import { RADIUS } from '../constants/radius';
import { TYPOGRAPHY } from '../constants/typography';
import { SPACING } from '../constants/spacing';
import { SHADOWS } from '../constants/shadows';

/**
 * Slide-up Bottom Sheet Drawer conforming to Stitch UI Level 3 Elevation specs.
 */
export function BottomSheet({
  visible,
  onClose,
  title,
  subtitle,
  children,
  scrollable = false,
  maxHeight = '80%',
}) {
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, SPACING.lg);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent={Platform.OS === 'android'}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.backdrop}>
          <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
            <View style={[styles.sheetContainer, { maxHeight, paddingBottom: bottomPad }]}>
              {/* Drag Indicator Handle */}
              <View style={styles.handleContainer}>
                <View style={styles.handle} />
              </View>

              {/* Header */}
              {title || onClose ? (
                <View style={styles.header}>
                  <View style={styles.titleArea}>
                    {title ? <Text style={styles.title}>{title}</Text> : null}
                    {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
                  </View>
                  {onClose ? (
                    <TouchableOpacity
                      onPress={onClose}
                      style={styles.closeBtn}
                      accessibilityLabel="Close bottom sheet"
                      accessibilityRole="button"
                    >
                      <X size={20} color={COLORS.textSecondary} />
                    </TouchableOpacity>
                  ) : null}
                </View>
              ) : null}

              {/* Content */}
              {scrollable ? (
                <ScrollView
                  contentContainerStyle={styles.scrollContent}
                  showsVerticalScrollIndicator={false}
                >
                  {children}
                </ScrollView>
              ) : (
                <View style={styles.content}>{children}</View>
              )}
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(11, 28, 48, 0.55)', // Stitch UI dark overlay
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    backgroundColor: COLORS.surfaceCard,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    ...SHADOWS.level3,
  },
  handleContainer: {
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.borderMedium,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.screenPadding,
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  titleArea: {
    flex: 1,
  },
  title: {
    ...TYPOGRAPHY.headlineSm,
    fontSize: 18,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  subtitle: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  closeBtn: {
    padding: SPACING.xs,
  },
  content: {
    padding: SPACING.screenPadding,
  },
  scrollContent: {
    padding: SPACING.screenPadding,
  },
});
