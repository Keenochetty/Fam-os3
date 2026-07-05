import { Bell, Settings } from 'lucide-react-native';
import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';

import { getLiveTrayTheme, liveTrayAlpha, liveTrayRadius, liveTraySpacing, liveTrayTypography } from '@/theme/liveTrayTokens';

export function LiveTrayIdentityHeader({
  displayName = 'Keeno',
  onPressBell,
}: {
  displayName?: string;
  onPressBell: () => void;
}) {
  const scheme = useColorScheme();
  const theme = getLiveTrayTheme(scheme);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();

    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    if (hour < 22) return 'Good evening';
    return 'Good day';
  }, []);

  return (
    <View style={styles.identity}>
      <View style={[styles.avatar, { backgroundColor: liveTrayAlpha(theme.identityText, 0.08), borderColor: theme.border }]}>
        <Text style={[styles.avatarText, { color: theme.identityText }]}>{displayName.slice(0, 1).toUpperCase()}</Text>
      </View>
      <View style={styles.copy}>
        <Text adjustsFontSizeToFit minimumFontScale={0.82} numberOfLines={1} style={[styles.greeting, { color: theme.identityText }]}>
          {greeting}, {displayName}
        </Text>
        <Text adjustsFontSizeToFit minimumFontScale={0.88} numberOfLines={1} style={[styles.summary, { color: theme.identityMuted }]}>
          What matters now
        </Text>
      </View>
      <View style={styles.iconRow}>
        <HeaderIcon accessibilityLabel="Open notifications" onPress={onPressBell}>
          <Bell size={22} color={theme.identityText} />
          <View style={styles.bellDot} />
        </HeaderIcon>
        <HeaderIcon accessibilityLabel="Open settings" onPress={onPressBell}>
          <Settings size={22} color={theme.identityText} />
        </HeaderIcon>
      </View>
    </View>
  );
}

function HeaderIcon({
  accessibilityLabel,
  children,
  onPress,
}: {
  accessibilityLabel: string;
  children: React.ReactNode;
  onPress: () => void;
}) {
  const scheme = useColorScheme();
  const theme = getLiveTrayTheme(scheme);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconButton,
        {
          backgroundColor: liveTrayAlpha(theme.identityText, 0.08),
          opacity: pressed ? 0.72 : 1,
        },
      ]}>
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  identity: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: liveTraySpacing.sm,
    minHeight: 60,
    paddingHorizontal: 12,
    paddingBottom: 4,
    zIndex: 3,
  },
  avatar: {
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  avatarText: { fontSize: 18, fontWeight: '900', letterSpacing: 0 },
  copy: { flex: 1, flexShrink: 1, minWidth: 0, paddingRight: 4 },
  greeting: liveTrayTypography.identityTitle,
  summary: { ...liveTrayTypography.identitySubtitle, marginTop: 2 },
  iconRow: { flexDirection: 'row', flexShrink: 0, gap: 6 },
  iconButton: {
    alignItems: 'center',
    borderRadius: 13,
    height: 36,
    justifyContent: 'center',
    position: 'relative',
    width: 36,
  },
  bellDot: {
    backgroundColor: '#FF3B30',
    borderRadius: liveTrayRadius.full,
    height: 8,
    position: 'absolute',
    right: 8,
    top: 8,
    width: 8,
  },
});
