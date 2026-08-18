import type { Theme } from '@react-navigation/native';

export const colors = {
  background: '#080C18',
  backgroundElevated: '#0C1222',
  surface: '#121A2D',
  surfaceSoft: '#172138',
  surfaceRaised: '#1B2742',
  border: '#273554',
  borderStrong: '#3A4B72',
  primary: '#8066FF',
  primaryDeep: '#5A3FE0',
  primaryLight: '#B3A4FF',
  accent: '#42E0B5',
  accentSoft: '#8BF1D4',
  text: '#F6F7FB',
  textMuted: '#9CAAC8',
  textSubtle: '#6F7D9C',
  danger: '#FF7188',
  warning: '#FFC067',
  info: '#65C4FF',
  white: '#FFFFFF',
  overlay: 'rgba(5, 8, 17, 0.78)',
  primaryWash: 'rgba(128, 102, 255, 0.14)',
  accentWash: 'rgba(66, 224, 181, 0.12)',
  dangerWash: 'rgba(255, 113, 136, 0.12)',
  glass: 'rgba(24, 34, 58, 0.88)',
} as const;

export const priorityColors = {
  low: '#55B8FF',
  medium: '#37D6B0',
  high: '#FFB65C',
  urgent: '#FF6B81',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 40,
} as const;
export const radius = { sm: 9, md: 15, lg: 22, xl: 28, pill: 999 } as const;

export const shadows = {
  card: {
    elevation: 3,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 18,
  },
  glow: {
    elevation: 8,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.32,
    shadowRadius: 18,
  },
} as const;

export const navigationTheme: Theme = {
  dark: true,
  colors: {
    primary: colors.primary,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
    notification: colors.danger,
  },
  fonts: {
    regular: { fontFamily: 'sans-serif', fontWeight: '400' },
    medium: { fontFamily: 'sans-serif-medium', fontWeight: '500' },
    bold: { fontFamily: 'sans-serif', fontWeight: '700' },
    heavy: { fontFamily: 'sans-serif', fontWeight: '900' },
  },
};
