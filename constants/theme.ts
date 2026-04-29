/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

// Rick and Morty portal green as the accent color
const portalGreen = '#97ce4c';
const portalGreenDark = '#76a83a';

export const Colors = {
  light: {
    text: '#1a1a2e',
    background: '#f5f6fa',
    tint: portalGreenDark,
    icon: '#687076',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: portalGreenDark,
    card: '#ffffff',
    cardBorder: '#e8e8ec',
    subtle: '#6b7280',
    surface: '#ffffff',
    tabBar: '#ffffff',
    tabBarBorder: '#e8e8ec',
  },
  dark: {
    text: '#ECEDEE',
    background: '#0f0f1a',
    tint: portalGreen,
    icon: '#9BA1A6',
    tabIconDefault: '#6b7280',
    tabIconSelected: portalGreen,
    card: '#1a1a2e',
    cardBorder: '#2a2a40',
    subtle: '#9BA1A6',
    surface: '#16162a',
    tabBar: '#0a0a14',
    tabBarBorder: '#1a1a2e',
  },
  // Status colors for character alive/dead/unknown
  status: {
    alive: '#55cc44',
    dead: '#d63d2e',
    unknown: '#9e9e9e',
  },
  // Portal-themed accent palette
  portal: {
    green: portalGreen,
    greenDark: portalGreenDark,
    cyan: '#00b4d8',
    purple: '#6c5ce7',
    pink: '#e84393',
  },
};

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
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
