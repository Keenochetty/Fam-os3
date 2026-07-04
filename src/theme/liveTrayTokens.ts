import { ColorSchemeName } from 'react-native';

import type { LiveTrayPriority, LiveTrayRealm } from '@/components/liveTray/types';

export type LiveTrayRealmColor = {
  light: string;
  dark: string;
  soft: string;
  deep: string;
  inkLight: string;
  inkDark: string;
};

export const liveTrayRealmColors: Record<LiveTrayRealm, LiveTrayRealmColor> = {
  water: {
    light: '#00C7BE',
    dark: '#00C7BE',
    soft: '#D8F7F5',
    deep: '#075E5A',
    inkLight: '#063633',
    inkDark: '#EEFFFD',
  },
  baby: {
    light: '#0A84FF',
    dark: '#0A84FF',
    soft: '#DCEAFF',
    deep: '#173E7A',
    inkLight: '#071E42',
    inkDark: '#F1F6FF',
  },
  mood: {
    light: '#AF52DE',
    dark: '#AF52DE',
    soft: '#F0DDFB',
    deep: '#4B1764',
    inkLight: '#2C0D3A',
    inkDark: '#FBF1FF',
  },
  fitness: {
    light: '#30D158',
    dark: '#30D158',
    soft: '#DDF8E4',
    deep: '#165C29',
    inkLight: '#0B3217',
    inkDark: '#F0FFF4',
  },
  sports: {
    light: '#FF9F0A',
    dark: '#FF9F0A',
    soft: '#FFE8C2',
    deep: '#7A3E00',
    inkLight: '#251300',
    inkDark: '#FFF5E6',
  },
  nutrition: {
    light: '#34C759',
    dark: '#34C759',
    soft: '#DDF7E5',
    deep: '#135D2A',
    inkLight: '#092D16',
    inkDark: '#EEFFF3',
  },
  period: {
    light: '#FF375F',
    dark: '#FF375F',
    soft: '#FFE0E7',
    deep: '#7A1028',
    inkLight: '#450817',
    inkDark: '#FFF1F4',
  },
  pregnancy: {
    light: '#FF9F8A',
    dark: '#FF9F8A',
    soft: '#FFE3DD',
    deep: '#743527',
    inkLight: '#35140E',
    inkDark: '#FFF5F2',
  },
  medication: {
    light: '#64D2FF',
    dark: '#64D2FF',
    soft: '#DFF6FF',
    deep: '#17637C',
    inkLight: '#082F3E',
    inkDark: '#EFFBFF',
  },
  family: {
    light: '#BF5AF2',
    dark: '#BF5AF2',
    soft: '#F0DDFB',
    deep: '#4B1764',
    inkLight: '#2C0D3A',
    inkDark: '#FBF1FF',
  },
  kids: {
    light: '#FFD60A',
    dark: '#C7A100',
    soft: '#FFF4BF',
    deep: '#6E5900',
    inkLight: '#332900',
    inkDark: '#FFFBE8',
  },
  caregiver: {
    light: '#32ADE6',
    dark: '#248BB9',
    soft: '#D8F5FC',
    deep: '#155E70',
    inkLight: '#092D37',
    inkDark: '#F0FCFF',
  },
  documents: {
    light: '#8E8E93',
    dark: '#8E8E93',
    soft: '#E6E9EF',
    deep: '#39404C',
    inkLight: '#15171B',
    inkDark: '#F7F8FA',
  },
  travel: {
    light: '#5AC8FA',
    dark: '#5AC8FA',
    soft: '#D8F5FC',
    deep: '#155E70',
    inkLight: '#092D37',
    inkDark: '#F0FCFF',
  },
  event: {
    light: '#FF9500',
    dark: '#C87500',
    soft: '#FFE8C2',
    deep: '#714400',
    inkLight: '#3A2200',
    inkDark: '#FFF8ED',
  },
  task: {
    light: '#8E8E93',
    dark: '#636366',
    soft: '#E6E9EF',
    deep: '#39404C',
    inkLight: '#15171B',
    inkDark: '#F7F8FA',
  },
  work: {
    light: '#5E5CE6',
    dark: '#5E5CE6',
    soft: '#E3E2FF',
    deep: '#24206D',
    inkLight: '#151347',
    inkDark: '#F3F2FF',
  },
  ai: {
    light: '#BF5AF2',
    dark: '#BF5AF2',
    soft: '#F0DDFB',
    deep: '#4B1764',
    inkLight: '#2C0D3A',
    inkDark: '#FBF1FF',
  },
  emergency: {
    light: '#FF453A',
    dark: '#FF453A',
    soft: '#FFD8D5',
    deep: '#78110D',
    inkLight: '#420805',
    inkDark: '#FFF1F0',
  },
};

export const liveTrayPriorityRank: Record<LiveTrayPriority, number> = {
  critical: 0,
  high: 1,
  normal: 2,
  low: 3,
};

export const liveTraySpacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
} as const;

export const liveTrayHeaderMargin = 0;

export const liveTrayRadius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  xxl: 30,
  full: 999,
} as const;

export const liveTrayTypography = {
  eyebrow: { fontSize: 11, lineHeight: 14, fontWeight: '900' as const, letterSpacing: 0 },
  identityTitle: { fontSize: 21, lineHeight: 25, fontWeight: '900' as const, letterSpacing: 0 },
  identitySubtitle: { fontSize: 14, lineHeight: 18, fontWeight: '700' as const, letterSpacing: 0 },
  title: { fontSize: 17, lineHeight: 21, fontWeight: '900' as const, letterSpacing: 0 },
  subtitle: { fontSize: 13, lineHeight: 17, fontWeight: '800' as const, letterSpacing: 0 },
  body: { fontSize: 12, lineHeight: 16, fontWeight: '700' as const, letterSpacing: 0 },
  button: { fontSize: 12, lineHeight: 16, fontWeight: '900' as const, letterSpacing: 0 },
  caption: { fontSize: 11, lineHeight: 14, fontWeight: '800' as const, letterSpacing: 0 },
} as const;

const lightTheme = {
  mode: 'light' as const,
  pageBackground: '#F7F9FC',
  identityBackground: '#FBFCFF',
  identityText: '#141820',
  identityMuted: 'rgba(20,24,32,0.62)',
  border: 'rgba(20,24,32,0.08)',
  shadow: '#222222',
};

const darkTheme = {
  mode: 'dark' as const,
  pageBackground: '#11141B',
  identityBackground: '#232733',
  identityText: '#F8FAFC',
  identityMuted: 'rgba(248,250,252,0.68)',
  border: 'rgba(255,255,255,0.08)',
  shadow: '#000000',
};

export function getLiveTrayTheme(scheme: ColorSchemeName) {
  return scheme === 'dark' ? darkTheme : lightTheme;
}

export function getLiveTrayRealmColor(realm: LiveTrayRealm, scheme: ColorSchemeName) {
  const color = liveTrayRealmColors[realm];
  const isDark = scheme === 'dark';

  return {
    base: isDark ? color.dark : color.light,
    surface: isDark ? color.deep : color.soft,
    ink: isDark ? color.inkDark : color.inkLight,
    glow: color.light,
    deep: color.deep,
  };
}

export function liveTrayAlpha(hex: string, opacity: number) {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);

  return `rgba(${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}, ${opacity})`;
}
