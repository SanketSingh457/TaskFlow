import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CalendarDays, Clock3 } from 'lucide-react-native';
import { colors, radius, spacing } from '../theme';
import { formatShortDate, formatShortTime } from '../utils/date';

interface Props {
  label: string;
  value: Date;
  error?: string;
  onSelectDate: () => void;
  onSelectTime: () => void;
}

export function DateTimeField({
  label,
  value,
  error,
  onSelectDate,
  onSelectTime,
}: Props): React.JSX.Element {
  return (
    <View style={styles.group}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        <Pressable
          onPress={onSelectDate}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          <CalendarDays color={colors.primaryLight} size={18} />
          <Text style={styles.value}>{formatShortDate(value)}</Text>
        </Pressable>
        <Pressable
          onPress={onSelectTime}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          <Clock3 color={colors.accent} size={18} />
          <Text style={styles.value}>{formatShortTime(value)}</Text>
        </Pressable>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.sm },
  label: { color: colors.textMuted, fontSize: 13, fontWeight: '600' },
  row: { flexDirection: 'row', gap: spacing.sm },
  button: {
    flex: 1,
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSoft,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: { borderColor: colors.primaryLight, transform: [{ scale: 0.99 }] },
  value: { color: colors.text, fontSize: 13, fontWeight: '700', flexShrink: 1 },
  error: { color: colors.danger, fontSize: 12 },
});
