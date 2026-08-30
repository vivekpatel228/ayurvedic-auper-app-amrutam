/**
 * Ayurvedic Botanical Design System Color Tokens
 * Premium, harmonious palette:
 * - Forest & Jade Greens (Ayurvedic herbs & wellness)
 * - Terracotta & Saffron Gold (Natural minerals & authenticity)
 * - Calming Cream & Slate (High legibility, zero harsh contrasts)
 */

export interface ColorTheme {
  primary: string;
  primaryLight: string;
  primaryDark: string;
  primaryMuted: string;
  
  secondary: string;
  secondaryLight: string;
  secondaryDark: string;
  
  accent: string;
  accentLight: string;
  accentDark: string;

  background: string;
  surface: string;
  surfaceElevated: string;
  surfaceMuted: string;
  card: string;

  text: string;
  textSecondary: string;
  textMuted: string;
  textInverse: string;

  border: string;
  borderSubtle: string;
  divider: string;

  success: string;
  successLight: string;
  warning: string;
  warningLight: string;
  error: string;
  errorLight: string;
  info: string;
  infoLight: string;

  // Offline / Sync status colors
  offline: string;
  pendingSync: string;
  syncSuccess: string;

  // Rating & highlights
  starRating: string;
  badgeBackground: string;
}

export const lightColors: ColorTheme = {
  primary: '#1B4931', // Deep Forest Ayurvedic Green
  primaryLight: '#2C6E49',
  primaryDark: '#123322',
  primaryMuted: '#E8F1EC',

  secondary: '#C86D3B', // Warm Terracotta
  secondaryLight: '#E28B58',
  secondaryDark: '#9F4F24',

  accent: '#D4A373', // Saffron Gold
  accentLight: '#E8C5A0',
  accentDark: '#B08050',

  background: '#F9F8F5', // Soft Ayurvedic Cream
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceMuted: '#F2EFEB',
  card: '#FFFFFF',

  text: '#1C2421', // Deep Slate
  textSecondary: '#4A5B53',
  textMuted: '#7D8E86',
  textInverse: '#FFFFFF',

  border: '#E1DCD3',
  borderSubtle: '#EDE8E1',
  divider: '#EBE5DC',

  success: '#2E7D32',
  successLight: '#E8F5E9',
  warning: '#ED6C02',
  warningLight: '#FFF4E5',
  error: '#D32F2F',
  errorLight: '#FFEBEE',
  info: '#0288D1',
  infoLight: '#E1F5FE',

  offline: '#6B7280',
  pendingSync: '#D97706',
  syncSuccess: '#059669',

  starRating: '#F59E0B',
  badgeBackground: '#E8F1EC',
};

export const darkColors: ColorTheme = {
  primary: '#3D9969',
  primaryLight: '#52B788',
  primaryDark: '#1B4931',
  primaryMuted: '#173024',

  secondary: '#E28B58',
  secondaryLight: '#F0AA7D',
  secondaryDark: '#C86D3B',

  accent: '#E8C5A0',
  accentLight: '#F3DFC9',
  accentDark: '#D4A373',

  background: '#101713', // Deep Botanical Night
  surface: '#18221D',
  surfaceElevated: '#202E27',
  surfaceMuted: '#141C17',
  card: '#18221D',

  text: '#F2F5F3',
  textSecondary: '#A9BDB3',
  textMuted: '#6D8277',
  textInverse: '#101713',

  border: '#283830',
  borderSubtle: '#1E2B24',
  divider: '#233029',

  success: '#4CAF50',
  successLight: '#1B3822',
  warning: '#FF9800',
  warningLight: '#3D2800',
  error: '#EF5350',
  errorLight: '#3D1515',
  info: '#29B6F6',
  infoLight: '#0D2D3E',

  offline: '#9CA3AF',
  pendingSync: '#FBBF24',
  syncSuccess: '#34D399',

  starRating: '#FBBF24',
  badgeBackground: '#1E382B',
};
