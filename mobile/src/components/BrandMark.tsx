import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { colors } from '../theme';

interface Props {
  size?: number;
}

const brandIcon = require('../assets/brand-icon.png');

/** Keeps the in-app identity aligned with the Android launcher icon. */
export function BrandMark({ size = 52 }: Props): React.JSX.Element {
  return (
    <View
      style={[
        styles.frame,
        { width: size, height: size, borderRadius: size * 0.31 },
      ]}
    >
      <Image source={brandIcon} resizeMode="cover" style={styles.image} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    overflow: 'hidden',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: 'rgba(179, 164, 255, 0.34)',
  },
  image: { width: '100%', height: '100%' },
});
