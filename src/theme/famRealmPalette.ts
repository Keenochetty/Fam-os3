import { ColorSchemeName } from 'react-native';

export type HealthRealmKey =
  | 'fitness'
  | 'sports'
  | 'nutrition'
  | 'vitals'
  | 'mental'
  | 'ai'
  | 'family'
  | 'baby'
  | 'kids'
  | 'pregnancy'
  | 'period'
  | 'caregiver'
  | 'medication'
  | 'documents'
  | 'emergency';

export type RealmColorToken = {
  name: string;
  primary: string;
  soft: string;
  deep: string;
  ink: string;
};

export const healthRealmPalette: Record<HealthRealmKey, RealmColorToken> = {
  fitness: { name: 'Fitness', primary: '#FF7A2F', soft: '#FFE0C7', deep: '#7A310F', ink: '#FFF5EC' },
  sports: { name: 'Sports', primary: '#FF5F3D', soft: '#FFD8CE', deep: '#7A1F12', ink: '#FFF3EF' },
  nutrition: { name: 'Nutrition', primary: '#33A96B', soft: '#D9F4E6', deep: '#145736', ink: '#F0FFF6' },
  vitals: { name: 'Vitals', primary: '#3B8CFF', soft: '#DCEAFF', deep: '#123C79', ink: '#F2F7FF' },
  mental: { name: 'Mental', primary: '#7C6CFF', soft: '#E5E1FF', deep: '#29206F', ink: '#F4F1FF' },
  ai: { name: 'AI', primary: '#A273FF', soft: '#ECE3FF', deep: '#3C1F7A', ink: '#F7F1FF' },
  family: { name: 'Family', primary: '#4C8DFF', soft: '#DCEAFF', deep: '#173E7A', ink: '#F1F6FF' },
  baby: { name: 'Baby', primary: '#61D6CD', soft: '#D9F7F4', deep: '#155F5A', ink: '#EFFDFC' },
  kids: { name: 'Kids', primary: '#F4C84A', soft: '#FFF3C7', deep: '#735B10', ink: '#211905' },
  pregnancy: { name: 'Pregnancy', primary: '#FF9E8A', soft: '#FFE3DD', deep: '#743527', ink: '#FFF5F2' },
  period: { name: 'Period', primary: '#FF6FAE', soft: '#FFE0EF', deep: '#752247', ink: '#FFF2F8' },
  caregiver: { name: 'Caregiver', primary: '#47C7E8', soft: '#D8F5FC', deep: '#155E70', ink: '#F0FCFF' },
  medication: { name: 'Medication', primary: '#26B6A3', soft: '#D8F4F0', deep: '#0E5C52', ink: '#EEFFFC' },
  documents: { name: 'Documents', primary: '#8A94A6', soft: '#E6E9EF', deep: '#39404C', ink: '#F7F8FA' },
  emergency: { name: 'Emergency', primary: '#FF3B30', soft: '#FFD8D5', deep: '#78110D', ink: '#FFF1F0' },
};

export const trayShape = { trayRadius: 34, lipRadius: 18, full: 999 } as const;
export const traySpacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28, xxxl: 36 } as const;

const dark = {
  mode: 'dark' as const,
  background: '#090B10',
  surface: '#121722',
  trayShadow: '#000000',
  text: '#F7F8FC',
  muted: 'rgba(247,248,252,0.68)',
  border: 'rgba(255,255,255,0.12)',
};

const light = {
  mode: 'light' as const,
  background: '#F7F8FA',
  surface: '#FFFFFF',
  trayShadow: '#1A1A1A',
  text: '#151A25',
  muted: 'rgba(21,26,37,0.68)',
  border: 'rgba(21,26,37,0.12)',
};

export function getShellTheme(scheme: ColorSchemeName) {
  return scheme === 'light' ? light : dark;
}

export function rgba(hex: string, opacity: number) {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);

  return `rgba(${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}, ${opacity})`;
}
