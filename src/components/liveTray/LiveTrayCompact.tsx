import React from 'react';
import { Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';

import { LiveTrayDots } from '@/components/liveTray/LiveTrayDots';
import type { LiveTray } from '@/components/liveTray/types';
import {
  getLiveTrayRealmColor,
  liveTrayAlpha,
  liveTrayRadius,
  liveTrayTypography,
} from '@/theme/liveTrayTokens';

export function LiveTrayCompact({
  activeIndex,
  tray,
  trayCount,
  onPress,
  onPrimaryAction,
}: {
  activeIndex: number;
  tray: LiveTray;
  trayCount: number;
  onPress: () => void;
  onPrimaryAction: (tray: LiveTray) => void;
}) {
  const scheme = useColorScheme();
  const color = getLiveTrayRealmColor(tray.realm, scheme);

  const summary = getCompactSummary(tray);
  const actionLabel = getCompactActionLabel(tray);

  return (
    <View
      style={[
        styles.compact,
        {
          backgroundColor: scheme === 'dark' ? '#282D3A' : '#FFFFFF',
          shadowColor: scheme === 'dark' ? '#000000' : '#222222',
        },
      ]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open live tray"
        onPress={onPress}
        style={({ pressed }) => [styles.openHit, { opacity: pressed ? 0.78 : 1 }]}>
        <View style={styles.copy}>
          <Text numberOfLines={1} style={[styles.title, { color: color.ink }]}>
            {summary.primary}
          </Text>
          <Text numberOfLines={1} style={[styles.meta, { color: liveTrayAlpha(color.ink, 0.68) }]}>
            {summary.secondary}
          </Text>
        </View>
        <View style={styles.indicators}>
          <LiveTrayDots activeIndex={activeIndex} count={trayCount} color={color.base} maxVisible={3} />
          <View style={[styles.handle, { backgroundColor: liveTrayAlpha(color.base, 0.58) }]} />
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={() => onPrimaryAction(tray)}
        style={({ pressed }) => [
          styles.primary,
          {
            backgroundColor: color.base,
            opacity: pressed ? 0.74 : 1,
          },
        ]}>
        <Text adjustsFontSizeToFit minimumFontScale={0.78} numberOfLines={1} style={[styles.primaryText, { color: scheme === 'dark' ? color.ink : '#FFFFFF' }]}>
          {actionLabel}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  compact: {
    alignItems: 'center',
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    elevation: 4,
    flexDirection: 'row',
    gap: 8,
    height: 88,
    overflow: 'hidden',
    paddingBottom: 5,
    paddingHorizontal: 10,
    paddingTop: 45,
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.075,
    shadowRadius: 12,
    width: '100%',
  },
  openHit: { alignItems: 'center', flex: 1, flexDirection: 'row', gap: 8, minWidth: 0 },
  copy: { flex: 1, minWidth: 0 },
  title: { ...liveTrayTypography.button },
  meta: { ...liveTrayTypography.caption, marginTop: 2 },
  indicators: { alignItems: 'center', flexShrink: 0, gap: 5, width: 70 },
  handle: { borderRadius: liveTrayRadius.full, height: 4, width: 34 },
  primary: {
    alignItems: 'center',
    borderRadius: 12,
    flexShrink: 0,
    height: 34,
    justifyContent: 'center',
    paddingHorizontal: 10,
    width: 76,
  },
  primaryText: liveTrayTypography.button,
});

function getCompactSummary(tray: LiveTray) {
  if (tray.type === 'quantity') {
    const progress = tray.progress ?? (tray.max > tray.min ? (tray.value - tray.min) / (tray.max - tray.min) : 0);

    return {
      primary: `${tray.title} ${Math.round(progress * 100)}%`,
      secondary: `${tray.value} of ${tray.max} ${tray.unit}`,
    };
  }

  if (tray.type === 'task' && tray.checklistCount) {
    return {
      primary: tray.title,
      secondary: tray.subtitle,
    };
  }

  if (tray.type === 'timeline' && tray.progressLabel) {
    return { primary: tray.title, secondary: tray.subtitle };
  }

  if (tray.type === 'mood') {
    return { primary: tray.title, secondary: tray.subtitle };
  }

  return { primary: tray.title, secondary: tray.subtitle || tray.detail || 'Now' };
}

function getCompactActionLabel(tray: LiveTray) {
  const label = tray.type === 'mood' ? tray.otherLabel ?? tray.primaryActionLabel ?? 'Check' : tray.primaryActionLabel;

  if (!label) return 'Open';
  if (label.startsWith('Log ')) return 'Log';
  if (label.startsWith('Start')) return 'Start';
  if (label.startsWith('View')) return 'View';

  return label.length > 10 ? label.split(' ')[0] : label;
}
