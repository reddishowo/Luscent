/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    accent: '#2563EB',
    background: '#F8F7F4',
    backgroundElement: '#EEECE6',
    backgroundSelected: '#DFDDD5',
    border: '#E3E0D7',
    danger: '#DC2626',
    positive: '#059669',
    surface: '#FFFFFF',
    text: '#141414',
    textMuted: '#8A857A',
    textSecondary: '#5F5B53',
  },
  dark: {
    accent: '#7DA2FF',
    background: '#101010',
    backgroundElement: '#232323',
    backgroundSelected: '#303030',
    border: '#2D2D2D',
    danger: '#FB7185',
    positive: '#34D399',
    surface: '#181818',
    text: '#FAFAFA',
    textMuted: '#8C8C8C',
    textSecondary: '#C7C7C7',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80, web: 96 }) ?? 0;
export const MaxContentWidth = 800;
