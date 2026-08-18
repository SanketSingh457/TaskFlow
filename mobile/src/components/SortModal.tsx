import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { ArrowDownUp, Check, SlidersHorizontal, X } from 'lucide-react-native';
import type { TaskSort } from '../types';
import { colors, radius, spacing } from '../theme';

const choices: { value: TaskSort; label: string; detail: string }[] = [
  {
    value: 'smart',
    label: 'Smart focus',
    detail: 'Priority + deadline + scheduled time',
  },
  { value: 'deadline', label: 'Deadline', detail: 'Due soonest first' },
  { value: 'priority', label: 'Priority', detail: 'Low to urgent' },
  { value: 'scheduledAt', label: 'Scheduled', detail: 'Start time order' },
  { value: 'createdAt', label: 'Created', detail: 'Creation time order' },
];

interface Props {
  visible: boolean;
  value: TaskSort;
  order: 'asc' | 'desc';
  onSelect: (value: TaskSort) => void;
  onOrderChange: (value: 'asc' | 'desc') => void;
  onClose: () => void;
}

export function SortModal({
  visible,
  value,
  order,
  onSelect,
  onOrderChange,
  onClose,
}: Props) {
  return (
    <Modal
      transparent
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable
          style={styles.sheet}
          onPress={event => event.stopPropagation()}
        >
          <View style={styles.handle} />
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <View style={styles.titleIcon}>
                <SlidersHorizontal color={colors.primaryLight} size={20} />
              </View>
              <View>
                <Text style={styles.eyebrow}>VIEW OPTIONS</Text>
                <Text style={styles.title}>Sort tasks</Text>
              </View>
            </View>
            <Pressable
              style={styles.closeButton}
              onPress={onClose}
              hitSlop={10}
              accessibilityLabel="Close sort options"
            >
              <X color={colors.textMuted} size={22} />
            </Pressable>
          </View>
          {choices.map(choice => (
            <Pressable
              key={choice.value}
              onPress={() => onSelect(choice.value)}
              style={[styles.choice, value === choice.value && styles.selected]}
            >
              <View
                style={[
                  styles.radio,
                  value === choice.value && styles.radioSelected,
                ]}
              >
                {value === choice.value ? (
                  <Check color={colors.background} size={13} strokeWidth={3} />
                ) : null}
              </View>
              <View style={styles.choiceText}>
                <Text style={styles.label}>{choice.label}</Text>
                <Text style={styles.detail}>{choice.detail}</Text>
              </View>
            </Pressable>
          ))}
          {value !== 'smart' ? (
            <View style={styles.orderRow}>
              <View style={styles.orderTitleRow}>
                <ArrowDownUp color={colors.textMuted} size={15} />
                <Text style={styles.orderLabel}>DIRECTION</Text>
              </View>
              <View style={styles.orderButtons}>
                {(['asc', 'desc'] as const).map(item => (
                  <Pressable
                    key={item}
                    onPress={() => onOrderChange(item)}
                    style={[
                      styles.orderButton,
                      order === item && styles.orderSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.orderText,
                        order === item && styles.orderTextSelected,
                      ]}
                    >
                      {item === 'asc' ? 'Ascending' : 'Descending'}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: colors.overlay,
  },
  sheet: {
    backgroundColor: colors.surfaceRaised,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: spacing.xl,
    paddingBottom: 36,
    paddingTop: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  handle: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: spacing.xl,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  titleIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryWash,
  },
  eyebrow: {
    color: colors.primaryLight,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.3,
  },
  title: { color: colors.text, fontSize: 22, fontWeight: '800' },
  closeButton: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: radius.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  selected: {
    backgroundColor: colors.accentWash,
    borderColor: 'rgba(66, 224, 181, 0.24)',
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  radioSelected: { backgroundColor: colors.accent, borderColor: colors.accent },
  choiceText: { flex: 1 },
  label: { color: colors.text, fontSize: 16, fontWeight: '700' },
  detail: { color: colors.textMuted, fontSize: 12, marginTop: 3 },
  orderRow: {
    marginTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.lg,
  },
  orderTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: spacing.sm,
  },
  orderLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
  },
  orderButtons: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    padding: 4,
    borderRadius: radius.md,
  },
  orderButton: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: 10,
  },
  orderSelected: { backgroundColor: colors.surfaceRaised },
  orderText: { color: colors.textMuted, fontWeight: '600' },
  orderTextSelected: { color: colors.primaryLight },
});
