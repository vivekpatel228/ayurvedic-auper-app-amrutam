/**
 * Cross-platform Shadow & Elevation Tokens
 */

import { Platform, ViewStyle } from 'react-native';

export interface ShadowTokens {
  none: ViewStyle;
  subtle: ViewStyle;
  card: ViewStyle;
  modal: ViewStyle;
  floating: ViewStyle;
}

export function createShadows(isDark: boolean): ShadowTokens {
  const shadowColor = isDark ? '#000000' : '#1C2421';

  return {
    none: {
      shadowColor: 'transparent',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0,
      shadowRadius: 0,
      elevation: 0,
    },
    subtle: {
      shadowColor,
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: isDark ? 0.3 : 0.05,
      shadowRadius: 2,
      elevation: Platform.OS === 'android' ? 1 : 0,
    },
    card: {
      shadowColor,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: isDark ? 0.4 : 0.08,
      shadowRadius: 6,
      elevation: Platform.OS === 'android' ? 3 : 0,
    },
    modal: {
      shadowColor,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: isDark ? 0.6 : 0.16,
      shadowRadius: 16,
      elevation: Platform.OS === 'android' ? 8 : 0,
    },
    floating: {
      shadowColor,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: isDark ? 0.7 : 0.2,
      shadowRadius: 24,
      elevation: Platform.OS === 'android' ? 12 : 0,
    },
  };
}
