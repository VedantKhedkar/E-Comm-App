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
  LifeBuoy,
  Plus,
  MessageSquare,
  Clock,
  Send,
  X,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Package,
} from 'lucide-react-native';
import { COLORS } from '../../src/constants/colors';
import { TYPOGRAPHY } from '../../src/constants/typography';
import { SPACING } from '../../src/constants/spacing';
import { RADIUS } from '../../src/constants/radius';
import { SHADOWS } from '../../src/constants/shadows';
import { Button } from '../../src/components/Button';
import { Badge } from '../../src/components/Badge';
import { EmptyState } from '../../src/components/EmptyState';
import { ScreenContainer } from '../../src/components/ScreenContainer';
import { useTicketStore } from '../../src/store/ticketStore';

const CATEGORIES = [
  'Order Delay & Tracking',
  'Return & Replacement',
  'Payment & Refund Status',
  'Product Authenticity & GI Tag',
  'Other General Query',
];

export default function SupportTicketsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { tickets, createTicket, addMessageToTicket } = useTicketStore();

  const [activeTicket, setActiveTicket] = useState(null);
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [replyText, setReplyText] = useState('');

  // Form states
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [orderId, setOrderId] = useState('BHR-84920');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState('');

  const handleCreate = () => {
    if (!subject.trim() || !message.trim()) {
      setFormError('Please enter both subject and message.');
      return;
    }
    setFormError('');
    const newT = createTicket({
      subject: subject.trim(),
      category,
      orderId: orderId.trim(),
      message: message.trim(),
    });
    setCreateModalVisible(false);
    setSubject('');
    setMessage('');
    setActiveTicket(newT);
  };

  const handleSendReply = () => {
    if (!replyText.trim() || !activeTicket) return;
    addMessageToTicket(activeTicket.id, replyText.trim());
    setReplyText('');
    // Refresh active ticket view
    setTimeout(() => {
      const updated = tickets.find((t) => t.id === activeTicket.id);
      if (updated) setActiveTicket(updated);
    }, 100);
  };

  // If a ticket is currently open in detail/conversation view
  if (activeTicket) {
    const currentTicket = tickets.find((t) => t.id === activeTicket.id) || activeTicket;

    return (
      <ScreenContainer backgroundColor={COLORS.surfaceCard} statusBarStyle="dark" edges={['top', 'bottom']}>
        <View style={styles.screen}>
          {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => setActiveTicket(null)}
            accessibilityLabel="Back to tickets list"
          >
            <ArrowLeft size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <View style={styles.headerTitleCol}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              #{currentTicket.id}
            </Text>
            <Text style={styles.headerSub} numberOfLines={1}>
              {currentTicket.subject}
            </Text>
          </View>
          <Badge
            label={currentTicket.status}
            variant={
              currentTicket.status === 'RESOLVED'
                ? 'success'
                : currentTicket.status === 'IN_PROGRESS'
                ? 'primary'
                : 'warning'
            }
            size="sm"
          />
        </View>

        {/* Conversation Message List */}
        <ScrollView
          contentContainerStyle={styles.chatScroll}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.ticketMetaBox}>
            <Text style={styles.ticketMetaTitle}>{currentTicket.subject}</Text>
            <Text style={styles.ticketMetaCategory}>
              Category: {currentTicket.category} • Related: {currentTicket.orderId}
            </Text>
            <Text style={styles.ticketMetaTime}>Created on {currentTicket.createdAt}</Text>
          </View>

          {currentTicket.messages.map((msg) => {
            const isUser = msg.sender === 'USER';
            return (
              <View
                key={msg.id}
                style={[
                  styles.messageBubbleWrap,
                  isUser ? styles.userBubbleWrap : styles.supportBubbleWrap,
                ]}
              >
                <View
                  style={[
                    styles.messageBubble,
                    isUser ? styles.userBubble : styles.supportBubble,
                  ]}
                >
                  <Text style={[styles.authorName, isUser && styles.userAuthor]}>
                    {msg.author}
                  </Text>
                  <Text style={[styles.messageText, isUser && styles.userText]}>
                    {msg.text}
                  </Text>
                  <Text style={[styles.messageTime, isUser && styles.userTime]}>
                    {msg.time}
                  </Text>
                </View>
              </View>
            );
          })}
        </ScrollView>

        {/* Reply Bar */}
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.replyBar}
        >
          <TextInput
            style={styles.replyInput}
            placeholder="Type your response..."
            placeholderTextColor={COLORS.textTertiary}
            value={replyText}
            onChangeText={setReplyText}
          />
          <TouchableOpacity
            style={styles.sendBtn}
            onPress={handleSendReply}
            activeOpacity={0.8}
          >
            <Send size={18} color={COLORS.onPrimary} />
          </TouchableOpacity>
        </KeyboardAvoidingView>
        </View>
      </ScreenContainer>
    );
  }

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
          <Text style={styles.headerTitle}>Support Tickets</Text>
          <Text style={styles.headerSub}>Help desk inquiries & history</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Create Ticket Trigger Card */}
        <TouchableOpacity
          style={styles.createCard}
          onPress={() => setCreateModalVisible(true)}
          activeOpacity={0.85}
        >
          <View style={styles.plusIconWrap}>
            <Plus size={20} color={COLORS.primary} />
          </View>
          <Text style={styles.createCardText}>+ Raise New Support Ticket</Text>
        </TouchableOpacity>

        {/* Tickets List */}
        {tickets.length === 0 ? (
          <EmptyState
            icon={<LifeBuoy size={48} color={COLORS.primaryContainer} />}
            title="No Support Tickets"
            description="You don't have any open inquiries. If you need assistance with an order, tap above."
          />
        ) : (
          <View style={styles.ticketsList}>
            {tickets.map((t) => (
              <TouchableOpacity
                key={t.id}
                style={styles.ticketCard}
                onPress={() => setActiveTicket(t)}
                activeOpacity={0.88}
              >
                <View style={styles.cardHeader}>
                  <View style={styles.ticketIdCol}>
                    <Text style={styles.ticketIdText}>#{t.id}</Text>
                    <Text style={styles.ticketDateText}>{t.createdAt}</Text>
                  </View>
                  <Badge
                    label={t.status}
                    variant={
                      t.status === 'RESOLVED'
                        ? 'success'
                        : t.status === 'IN_PROGRESS'
                        ? 'primary'
                        : 'warning'
                    }
                    size="sm"
                  />
                </View>

                <Text style={styles.ticketSubject} numberOfLines={2}>
                  {t.subject}
                </Text>

                <View style={styles.cardFooter}>
                  <Text style={styles.orderTag}>Related: {t.orderId}</Text>
                  <View style={styles.viewConvoBtn}>
                    <Text style={styles.viewConvoText}>View Conversation</Text>
                    <ChevronRight size={14} color={COLORS.primary} />
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Create Ticket Modal */}
      <Modal
        visible={createModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setCreateModalVisible(false)}
        statusBarTranslucent={Platform.OS === 'android'}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <View style={[styles.modalContent, { paddingBottom: Math.max(insets.bottom, SPACING.lg) }]}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleRow}>
                <LifeBuoy size={20} color={COLORS.primary} />
                <Text style={styles.modalTitle}>Raise Support Ticket</Text>
              </View>
              <TouchableOpacity
                onPress={() => setCreateModalVisible(false)}
                style={styles.closeBtn}
              >
                <X size={20} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>

            {formError ? <Text style={styles.errorText}>{formError}</Text> : null}

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.inputLabel}>Subject *</Text>
              <TextInput
                style={styles.input}
                placeholder="Brief summary of your inquiry"
                value={subject}
                onChangeText={setSubject}
              />

              <Text style={styles.inputLabel}>Related Order ID</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. BHR-84920"
                value={orderId}
                onChangeText={setOrderId}
              />

              <Text style={styles.inputLabel}>Issue Category</Text>
              <View style={styles.categoriesList}>
                {CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[
                      styles.catChip,
                      category === cat && styles.catChipActive,
                    ]}
                    onPress={() => setCategory(cat)}
                  >
                    <Text
                      style={[
                        styles.catChipText,
                        category === cat && styles.catChipTextActive,
                      ]}
                    >
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.inputLabel}>Detailed Description *</Text>
              <TextInput
                style={styles.textArea}
                placeholder="Explain your issue in detail..."
                value={message}
                onChangeText={setMessage}
                multiline={true}
                numberOfLines={4}
                textAlignVertical="top"
              />

              <View style={styles.modalActions}>
                <Button
                  title="Submit Ticket"
                  variant="primary"
                  size="md"
                  onPress={handleCreate}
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
    paddingBottom: 40,
  },
  createCard: {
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
  createCardText: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.primary,
    fontWeight: '700',
  },
  ticketsList: {
    gap: SPACING.sm + 2,
  },
  ticketCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.level1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  ticketIdCol: {},
  ticketIdText: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  ticketDateText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontSize: 10,
    marginTop: 1,
  },
  ticketSubject: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    marginVertical: SPACING.xs,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.xs + 2,
    marginTop: SPACING.xs,
  },
  orderTag: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  viewConvoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  viewConvoText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.primary,
    fontWeight: '700',
  },
  chatScroll: {
    padding: SPACING.screenPadding,
    paddingBottom: 20,
  },
  ticketMetaBox: {
    backgroundColor: COLORS.surfaceContainerLow,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.md,
  },
  ticketMetaTitle: {
    ...TYPOGRAPHY.labelMd,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  ticketMetaCategory: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  ticketMetaTime: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textTertiary,
    fontSize: 10,
    marginTop: 4,
  },
  messageBubbleWrap: {
    marginBottom: SPACING.sm,
    flexDirection: 'row',
  },
  userBubbleWrap: {
    justifyContent: 'flex-end',
  },
  supportBubbleWrap: {
    justifyContent: 'flex-start',
  },
  messageBubble: {
    maxWidth: '82%',
    padding: SPACING.sm + 2,
    borderRadius: RADIUS.lg,
  },
  userBubble: {
    backgroundColor: COLORS.primaryContainer,
    borderBottomRightRadius: 2,
  },
  supportBubble: {
    backgroundColor: COLORS.surfaceCard,
    borderBottomLeftRadius: 2,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  authorName: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.secondary,
    fontWeight: '700',
    fontSize: 10,
    marginBottom: 2,
  },
  userAuthor: {
    color: COLORS.primaryFixed,
  },
  messageText: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textPrimary,
    lineHeight: 18,
  },
  userText: {
    color: COLORS.onPrimary,
  },
  messageTime: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textTertiary,
    fontSize: 9,
    marginTop: 4,
    textAlign: 'right',
  },
  userTime: {
    color: COLORS.primaryFixed,
  },
  replyBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceCard,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingHorizontal: SPACING.screenPadding,
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
  },
  replyInput: {
    flex: 1,
    height: 42,
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textPrimary,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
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
  categoriesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginVertical: 4,
  },
  catChip: {
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 6,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceContainerLow,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  catChipActive: {
    backgroundColor: COLORS.primaryFixed,
    borderColor: COLORS.primary,
  },
  catChipText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.textSecondary,
  },
  catChipTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  textArea: {
    minHeight: 90,
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    ...TYPOGRAPHY.bodySm,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modalActions: {
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
  },
  errorText: {
    ...TYPOGRAPHY.labelXs,
    color: COLORS.error,
    marginBottom: SPACING.sm,
  },
});
