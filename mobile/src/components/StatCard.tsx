import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../theme';

interface Props {
  label: string;
  value: number;
  color: string;
  icon: React.ReactNode;
}

export function StatCard({
  label,
  value,
  color,
  icon,
}: Props): React.JSX.Element {
  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={[styles.icon, { backgroundColor: `${color}1F` }]}>
          {icon}
        </View>
        <View style={[styles.dot, { backgroundColor: color }]} />
      </View>
      <Text style={[styles.value, { color }]}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  icon: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  value: { fontSize: 25, fontWeight: '900', marginTop: spacing.md },
  label: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
    marginTop: 1,
  },
});
