import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { ArrowRight, SearchX } from 'lucide-react-native';
import { colors, radius, shadows, spacing } from '../theme';
import { AppButton } from './AppButton';

const focusOrbit = require('../assets/focus-orbit.png');

interface Props {
  filtered: boolean;
  onAdd: () => void;
}

export function EmptyState({ filtered, onAdd }: Props): React.JSX.Element {
  return (
    <View style={styles.container}>
      {filtered ? (
        <View style={styles.searchIcon}>
          <SearchX color={colors.primaryLight} size={34} strokeWidth={1.8} />
        </View>
      ) : (
        <View style={styles.artFrame}>
          <Image source={focusOrbit} resizeMode="cover" style={styles.art} />
          <View style={styles.artGlow} />
        </View>
      )}
      <Text style={styles.title}>
        {filtered ? 'No matching tasks' : 'Your focus space is clear'}
      </Text>
      <Text style={styles.body}>
        {filtered
          ? 'Try changing your search or filters.'
          : 'Capture your first task and TaskFlow will help prioritize it.'}
      </Text>
      {!filtered ? (
        <AppButton
          label="Create first task"
          icon={<ArrowRight color={colors.white} size={18} />}
          onPress={onAdd}
          style={styles.button}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingHorizontal: spacing.xxl,
    paddingVertical: 48,
  },
  artFrame: {
    width: 178,
    height: 132,
    borderRadius: radius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.xl,
    ...shadows.card,
  },
  art: { width: '100%', height: '100%' },
  artGlow: {
    position: 'absolute',
    width: 56,
    height: 56,
    borderRadius: 28,
    right: 24,
    top: 28,
    backgroundColor: 'rgba(66, 224, 181, 0.13)',
  },
  searchIcon: {
    width: 72,
    height: 72,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryWash,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    marginBottom: spacing.xl,
  },
  title: {
    color: colors.text,
    fontSize: 21,
    fontWeight: '900',
    textAlign: 'center',
  },
  body: {
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 22,
    marginTop: spacing.sm,
    maxWidth: 280,
  },
  button: { marginTop: spacing.xl },
});
