import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import { colors, radius } from '../theme';

interface Props {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

/** A reusable SVG-backed surface avoids another native gradient dependency. */
export function GradientPanel({ children, style }: Props): React.JSX.Element {
  return (
    <View style={[styles.panel, style]}>
      <Svg
        pointerEvents="none"
        width="100%"
        height="100%"
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          <LinearGradient id="taskFlowGradient" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#36296E" />
            <Stop offset="0.55" stopColor="#1B2651" />
            <Stop offset="1" stopColor="#123D48" />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#taskFlowGradient)" />
        <Circle cx="90%" cy="2%" r="105" fill="rgba(128,102,255,0.18)" />
        <Circle cx="5%" cy="105%" r="88" fill="rgba(66,224,181,0.13)" />
      </Svg>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    overflow: 'hidden',
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(179, 164, 255, 0.3)',
    backgroundColor: colors.surfaceRaised,
  },
});
