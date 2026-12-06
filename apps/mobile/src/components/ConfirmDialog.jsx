import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableWithoutFeedback,
  Platform,
} from 'react-native';
import { COLORS } from '../constants/colors';
import { RADIUS } from '../constants/radius';
import { TYPOGRAPHY } from '../constants/typography';
import { SPACING } from '../constants/spacing';
import { SHADOWS } from '../constants/shadows';
import { Button } from './Button';

/**
 * Centered Confirmation Dialog modal.
 */
export function ConfirmDialog({
  visible,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  isDestructive = false,
  loading = false,
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent={Platform.OS === 'android'}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.backdrop}>
          <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
            <View style={styles.dialogCard}>
              <Text style={styles.title}>{title}</Text>
              {message ? <Text style={styles.message}>{message}</Text> : null}

              <View style={styles.buttonRow}>
                <View style={styles.buttonWrapper}>
                  <Button
                    title={cancelText}
                    variant="outline"
                    onPress={onClose}
                    disabled={loading}
                    size="md"
                  />
                </View>
                <View style={[styles.buttonWrapper, styles.confirmButtonWrapper]}>
                  <Button
                    title={confirmText}
                    variant={isDestructive ? 'outline' : 'primary'}
                    onPress={onConfirm}
                    loading={loading}
                    size="md"
                    style={isDestructive ? styles.destructiveBtn : null}
                    textStyle={isDestructive ? styles.destructiveText : null}
                  />
                </View>
              </View>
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
    backgroundColor: 'rgba(11, 28, 48, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  dialogCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    ...SHADOWS.level3,
  },
  title: {
    ...TYPOGRAPHY.headlineSm,
    fontSize: 18,
    color: COLORS.textPrimary,
    fontWeight: '700',
    marginBottom: SPACING.xs + 2,
  },
  message: {
    ...TYPOGRAPHY.bodyMd,
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.textSecondary,
    marginBottom: SPACING.lg,
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  buttonWrapper: {
    flex: 1,
  },
  confirmButtonWrapper: {
    marginLeft: SPACING.sm,
  },
  destructiveBtn: {
    borderColor: COLORS.errorAccent,
    backgroundColor: COLORS.errorContainer,
  },
  destructiveText: {
    color: COLORS.error,
    fontWeight: '700',
  },
});
