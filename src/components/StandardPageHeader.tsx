import { Bell, Settings } from "lucide-react-native";
import type { JSX, ReactNode } from "react";
import { Pressable, StyleSheet, Text, useColorScheme, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { getLiveTrayTheme, liveTrayAlpha, liveTrayRadius, liveTraySpacing, liveTrayTypography } from "@/theme/liveTrayTokens";

type StandardPageHeaderProps = {
  right?: ReactNode;
  subtitle?: string;
  title: string;
};

export function StandardPageHeader({ right, subtitle, title }: StandardPageHeaderProps): JSX.Element {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const theme = getLiveTrayTheme(scheme);

  return (
    <View
      style={[
        styles.headerSurface,
        {
          backgroundColor: theme.identityBackground,
          paddingTop: insets.top + liveTraySpacing.xs,
          shadowColor: theme.shadow,
        },
      ]}
    >
      <View style={styles.identity}>
        <View style={[styles.avatar, { backgroundColor: liveTrayAlpha(theme.identityText, 0.08), borderColor: theme.border }]}>
          <Text style={[styles.avatarText, { color: theme.identityText }]}>K</Text>
        </View>
        <View style={styles.copy}>
          <Text adjustsFontSizeToFit minimumFontScale={0.82} numberOfLines={1} style={[styles.title, { color: theme.identityText }]}>
            {title}
          </Text>
          <Text adjustsFontSizeToFit minimumFontScale={0.88} numberOfLines={1} style={[styles.summary, { color: theme.identityMuted }]}>
            {subtitle ?? "Health, family and routines"}
          </Text>
        </View>
        <View style={styles.actions}>
          {right ?? (
            <>
              <HeaderIcon accessibilityLabel="Open notifications">
                <Bell color={theme.identityText} size={22} />
                <View style={styles.bellDot} />
              </HeaderIcon>
              <HeaderIcon accessibilityLabel="Open settings">
                <Settings color={theme.identityText} size={22} />
              </HeaderIcon>
            </>
          )}
        </View>
      </View>
    </View>
  );
}

function HeaderIcon({ accessibilityLabel, children }: { accessibilityLabel: string; children: ReactNode }): JSX.Element {
  const scheme = useColorScheme();
  const theme = getLiveTrayTheme(scheme);

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      onPress={() => undefined}
      style={({ pressed }) => [
        styles.iconButton,
        {
          backgroundColor: liveTrayAlpha(theme.identityText, 0.08),
          opacity: pressed ? 0.72 : 1,
        },
      ]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: "row",
    flexShrink: 0,
    gap: 6,
  },
  avatar: {
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  avatarText: {
    fontSize: 18,
    fontWeight: "900",
    letterSpacing: 0,
  },
  bellDot: {
    backgroundColor: "#FF3B30",
    borderRadius: liveTrayRadius.full,
    height: 8,
    position: "absolute",
    right: 8,
    top: 8,
    width: 8,
  },
  copy: {
    flex: 1,
    flexShrink: 1,
    minWidth: 0,
    paddingRight: 4,
  },
  headerSurface: {
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    elevation: 8,
    overflow: "hidden",
    paddingBottom: 4,
    paddingHorizontal: 12,
    shadowOffset: { height: 8, width: 0 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    width: "100%",
    zIndex: 10,
  },
  identity: {
    alignItems: "center",
    flexDirection: "row",
    gap: liveTraySpacing.sm,
    minHeight: 60,
    paddingBottom: 4,
    zIndex: 3,
  },
  iconButton: {
    alignItems: "center",
    borderRadius: 13,
    height: 36,
    justifyContent: "center",
    position: "relative",
    width: 36,
  },
  summary: {
    ...liveTrayTypography.identitySubtitle,
    marginTop: 2,
  },
  title: liveTrayTypography.identityTitle,
});
