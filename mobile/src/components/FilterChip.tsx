import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../theme';

interface Props {
  label: string;
  selected?: boolean;
  onPress: () => void;
  color?: string;
}

export function FilterChip({
  label,
  selected = false,
  onPress,
  color,
}: Props): React.JSX.Element {
  const activeColor = color ?? colors.primary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected && {
          backgroundColor: `${activeColor}22`,
          borderColor: activeColor,
        },
        pressed && styles.pressed,
      ]}
    >
      {selected ? (
        <View style={[styles.dot, { backgroundColor: activeColor }]} />
      ) : null}
      <Text style={[styles.text, selected && { color: activeColor }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  text: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  pressed: { opacity: 0.72 },
});
