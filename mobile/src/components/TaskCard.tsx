import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  CalendarClock,
  Check,
  Circle,
  Pencil,
  Tag,
  Trash2,
} from 'lucide-react-native';
import type { Task } from '../types';
import { colors, priorityColors, radius, shadows, spacing } from '../theme';
import { formatDateTime, getDueLabel, isOverdue } from '../utils/date';

interface Props {
  task: Task;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function TaskCard({
  task,
  onToggle,
  onEdit,
  onDelete,
}: Props): React.JSX.Element {
  const priorityColor = priorityColors[task.priority];
  const overdue = isOverdue(task.deadline, task.completed);
  const entrance = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(entrance, {
      toValue: 1,
      duration: 280,
      useNativeDriver: true,
    }).start();
  }, [entrance]);

  const animatedStyle = {
    opacity: entrance,
    transform: [
      {
        translateY: entrance.interpolate({
          inputRange: [0, 1],
          outputRange: [10, 0],
        }),
      },
    ],
  };

  return (
    <Animated.View style={[styles.card, animatedStyle]}>
      <View style={[styles.priorityRail, { backgroundColor: priorityColor }]} />
      <View style={styles.topRow}>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: task.completed }}
          accessibilityLabel={`Mark ${task.title} as ${
            task.completed ? 'pending' : 'completed'
          }`}
          onPress={onToggle}
          style={({ pressed }) => [
            styles.checkbox,
            task.completed && styles.checkboxComplete,
            pressed && styles.controlPressed,
          ]}
        >
          {task.completed ? (
            <Check color={colors.background} size={16} strokeWidth={3} />
          ) : null}
        </Pressable>

        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text
              numberOfLines={2}
              style={[styles.title, task.completed && styles.completed]}
            >
              {task.title}
            </Text>
            <View
              style={[
                styles.priority,
                { backgroundColor: `${priorityColor}1F` },
              ]}
            >
              <Circle color={priorityColor} fill={priorityColor} size={7} />
              <Text style={[styles.priorityText, { color: priorityColor }]}>
                {task.priority}
              </Text>
            </View>
          </View>
          {task.description ? (
            <Text numberOfLines={2} style={styles.description}>
              {task.description}
            </Text>
          ) : null}
        </View>
      </View>

      <View style={[styles.metaRow, overdue && styles.metaOverdue]}>
        <CalendarClock
          color={overdue ? colors.danger : colors.textMuted}
          size={15}
        />
        <Text style={[styles.meta, overdue && styles.overdue]}>
          {getDueLabel(task.deadline, task.completed)}
        </Text>
        <Text style={styles.date}>· {formatDateTime(task.deadline)}</Text>
      </View>

      <View style={styles.footer}>
        <View style={styles.labels}>
          <View style={styles.category}>
            <Tag color={colors.primaryLight} size={12} />
            <Text style={styles.categoryText}>{task.category}</Text>
          </View>
          {task.tags.slice(0, 2).map(tag => (
            <Text key={tag} style={styles.tag}>
              #{tag}
            </Text>
          ))}
          {task.tags.length > 2 ? (
            <Text style={styles.moreTags}>+{task.tags.length - 2}</Text>
          ) : null}
        </View>

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Edit ${task.title}`}
            onPress={onEdit}
            style={({ pressed }) => [
              styles.actionButton,
              pressed && styles.controlPressed,
            ]}
          >
            <Pencil color={colors.textMuted} size={17} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Delete ${task.title}`}
            onPress={onDelete}
            style={({ pressed }) => [
              styles.actionButton,
              styles.deleteButton,
              pressed && styles.controlPressed,
            ]}
          >
            <Trash2 color={colors.danger} size={17} />
          </Pressable>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
    overflow: 'hidden',
    ...shadows.card,
  },
  priorityRail: { position: 'absolute', top: 0, bottom: 0, left: 0, width: 4 },
  topRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  checkbox: {
    width: 25,
    height: 25,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: colors.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  checkboxComplete: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  controlPressed: { opacity: 0.7, transform: [{ scale: 0.92 }] },
  content: { flex: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  title: {
    flex: 1,
    color: colors.text,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '800',
  },
  completed: { color: colors.textMuted, textDecorationLine: 'line-through' },
  priority: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  priorityText: { fontSize: 10, fontWeight: '900', textTransform: 'uppercase' },
  description: {
    color: colors.textMuted,
    lineHeight: 19,
    marginTop: spacing.xs,
  },
  metaRow: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginLeft: 37,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.backgroundElevated,
  },
  metaOverdue: { backgroundColor: colors.dangerWash },
  meta: { color: colors.textMuted, fontSize: 12, fontWeight: '800' },
  overdue: { color: colors.danger },
  date: { color: colors.textSubtle, fontSize: 11, flexShrink: 1 },
  footer: {
    marginLeft: 37,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  labels: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    overflow: 'hidden',
  },
  category: {
    flexDirection: 'row',
    gap: 4,
    alignItems: 'center',
    backgroundColor: colors.primaryWash,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  categoryText: { color: colors.primaryLight, fontSize: 11, fontWeight: '800' },
  tag: { color: colors.textMuted, fontSize: 11 },
  moreTags: { color: colors.textSubtle, fontSize: 10, fontWeight: '800' },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginLeft: spacing.sm,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceSoft,
    borderWidth: 1,
    borderColor: colors.border,
  },
  deleteButton: {
    backgroundColor: colors.dangerWash,
    borderColor: 'rgba(255,113,136,0.3)',
  },
});
