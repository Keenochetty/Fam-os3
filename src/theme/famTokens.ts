import { ColorSchemeName } from 'react-native';

export type FamRealm =
  | 'fitness'
  | 'nutrition'
  | 'mental'
  | 'family'
  | 'period'
  | 'pregnancy'
  | 'baby'
  | 'kids'
  | 'caregiver'
  | 'medication'
  | 'vitals'
  | 'documents'
  | 'ai'
  | 'sports';

export const famRealmColors: Record<FamRealm, string> = {
  fitness: '#FF7A3D',
  nutrition: '#2FA66A',
  mental: '#7F6DFF',
  family: '#3278F6',
  period: '#E85B9E',
  pregnancy: '#E78372',
  baby: '#2CBDB4',
  kids: '#D8A81F',
  caregiver: '#27AFCF',
  medication: '#1DA995',
  vitals: '#3278F6',
  documents: '#7B8494',
  ai: '#8E63FF',
  sports: '#F15F42',
};

export const famRadius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  xxl: 30,
  nav: 30,
  full: 999,
} as const;

export const famSpacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  xxxl: 36,
} as const;

export const famTypography = {
  pageTitle: { fontSize: 32, lineHeight: 38, fontWeight: '900' as const, letterSpacing: 0 },
  title: { fontSize: 23, lineHeight: 29, fontWeight: '900' as const, letterSpacing: 0 },
  cardTitle: { fontSize: 18, lineHeight: 23, fontWeight: '900' as const, letterSpacing: 0 },
  body: { fontSize: 15, lineHeight: 21, fontWeight: '700' as const, letterSpacing: 0 },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '800' as const, letterSpacing: 0 },
  button: { fontSize: 14, lineHeight: 18, fontWeight: '900' as const, letterSpacing: 0 },
};

const dark = {
  mode: 'dark' as const,
  background: '#090B10',
  surface: '#141A24',
  surfaceElevated: '#1D2634',
  surfacePressed: '#263144',
  glass: 'rgba(18,24,35,0.9)',
  border: 'rgba(255,255,255,0.1)',
  borderStrong: 'rgba(255,255,255,0.18)',
  text: '#F7F8FC',
  textMuted: 'rgba(247,248,252,0.68)',
  textSoft: 'rgba(247,248,252,0.46)',
  shadow: '#000000',
  danger: '#EF5E64',
  warning: '#F0B84B',
};

const light = {
  mode: 'light' as const,
  background: '#F7F8FA',
  surface: '#FFFFFF',
  surfaceElevated: '#EEF2F7',
  surfacePressed: '#E5EAF1',
  glass: 'rgba(255,255,255,0.9)',
  border: 'rgba(22,29,41,0.1)',
  borderStrong: 'rgba(22,29,41,0.18)',
  text: '#151D2A',
  textMuted: 'rgba(21,29,42,0.68)',
  textSoft: 'rgba(21,29,42,0.46)',
  shadow: '#1C2533',
  danger: '#D84C51',
  warning: '#B77E16',
};

export function getFamTheme(colorScheme: ColorSchemeName) {
  return colorScheme === 'light' ? light : dark;
}

export function alpha(hex: string, opacity: number) {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);

  return `rgba(${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}, ${opacity})`;
}
