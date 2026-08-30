/**
 * Typography System
 * Scalable font sizes, line heights, and weights for clean mobile legibility.
 */

export interface TypographyTokens {
  h1: { fontSize: number; lineHeight: number; fontWeight: '700' };
  h2: { fontSize: number; lineHeight: number; fontWeight: '700' };
  h3: { fontSize: number; lineHeight: number; fontWeight: '600' };
  h4: { fontSize: number; lineHeight: number; fontWeight: '600' };
  bodyLarge: { fontSize: number; lineHeight: number; fontWeight: '400' };
  bodyMedium: { fontSize: number; lineHeight: number; fontWeight: '400' };
  bodySmall: { fontSize: number; lineHeight: number; fontWeight: '400' };
  labelLarge: { fontSize: number; lineHeight: number; fontWeight: '600' };
  labelMedium: { fontSize: number; lineHeight: number; fontWeight: '600' };
  labelSmall: { fontSize: number; lineHeight: number; fontWeight: '500' };
  caption: { fontSize: number; lineHeight: number; fontWeight: '400' };
}

export const typography: TypographyTokens = {
  h1: { fontSize: 26, lineHeight: 32, fontWeight: '700' },
  h2: { fontSize: 22, lineHeight: 28, fontWeight: '700' },
  h3: { fontSize: 18, lineHeight: 24, fontWeight: '600' },
  h4: { fontSize: 16, lineHeight: 22, fontWeight: '600' },
  bodyLarge: { fontSize: 16, lineHeight: 24, fontWeight: '400' },
  bodyMedium: { fontSize: 14, lineHeight: 20, fontWeight: '400' },
  bodySmall: { fontSize: 12, lineHeight: 16, fontWeight: '400' },
  labelLarge: { fontSize: 15, lineHeight: 20, fontWeight: '600' },
  labelMedium: { fontSize: 13, lineHeight: 18, fontWeight: '600' },
  labelSmall: { fontSize: 11, lineHeight: 14, fontWeight: '500' },
  caption: { fontSize: 10, lineHeight: 14, fontWeight: '400' },
};
