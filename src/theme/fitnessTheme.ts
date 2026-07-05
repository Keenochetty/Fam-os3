import { useAppTheme } from "@/lib/theme";

export type FitnessTheme = {
  background: string;
  card: string;
  cardBorder: string;
  danger: string;
  elevated: string;
  muted: string;
  realm: string;
  realmGlow: string;
  realmSoft: string;
  success: string;
  surface: string;
  text: string;
  textSecondary: string;
  vitals: string;
  warning: string;
};

const darkFitnessTheme: FitnessTheme = {
  background: "#050711",
  card: "rgba(255,255,255,0.06)",
  cardBorder: "rgba(255,255,255,0.12)",
  danger: "#FF4C4C",
  elevated: "#141A28",
  muted: "#6F768A",
  realm: "#6C4CFF",
  realmGlow: "rgba(108,76,255,0.35)",
  realmSoft: "rgba(108,76,255,0.16)",
  success: "#39D98A",
  surface: "#0D111C",
  text: "#F7F8FA",
  textSecondary: "#A9B0C3",
  vitals: "#45B8FF",
  warning: "#FFD54A",
};

const lightFitnessTheme: FitnessTheme = {
  background: "#F6F7FB",
  card: "#FFFFFF",
  cardBorder: "rgba(20,26,40,0.10)",
  danger: "#E94444",
  elevated: "#F0F2F8",
  muted: "#8E95A8",
  realm: "#6C4CFF",
  realmGlow: "rgba(108,76,255,0.22)",
  realmSoft: "#EEE9FF",
  success: "#1BA96B",
  surface: "#FFFFFF",
  text: "#101320",
  textSecondary: "#586074",
  vitals: "#177DDC",
  warning: "#D79B00",
};

export function useFitnessTheme(): { fitnessTheme: FitnessTheme; isDark: boolean } {
  const { isDark } = useAppTheme();

  return { fitnessTheme: isDark ? darkFitnessTheme : lightFitnessTheme, isDark };
}
