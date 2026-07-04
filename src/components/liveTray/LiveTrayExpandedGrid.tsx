import React from 'react';
import { Pressable, StyleSheet, Text, useColorScheme, useWindowDimensions, View } from 'react-native';

import type { LiveTrayAction, LiveTrayRealm } from '@/components/liveTray/types';
import {
  getLiveTrayRealmColor,
  liveTrayAlpha,
  liveTrayRadius,
  liveTraySpacing,
  liveTrayTypography,
} from '@/theme/liveTrayTokens';

export function LiveTrayExpandedGrid({
  realm,
  realmLabel,
  title,
  detail,
  footer,
  right,
}: {
  realm: LiveTrayRealm;
  realmLabel: string;
  title: string;
  detail?: string;
  footer?: React.ReactNode;
  right: React.ReactNode;
}) {
  const scheme = useColorScheme();
  const color = getLiveTrayRealmColor(realm, scheme);
  const { width } = useWindowDimensions();
  const rightWidth = width <= 380 ? 122 : width <= 440 ? 138 : 156;

  return (
    <View style={styles.grid}>
      <View style={styles.leftColumn}>
        <View style={styles.realmRow}>
          <View style={[styles.realmDot, { backgroundColor: color.base }]} />
          <Text numberOfLines={1} style={[styles.realm, { color: liveTrayAlpha(color.ink, 0.68) }]}>
            {realmLabel}
          </Text>
        </View>
        <Text adjustsFontSizeToFit minimumFontScale={0.82} numberOfLines={1} style={[styles.title, { color: color.ink }]}>
          {title}
        </Text>
        {detail ? (
          <Text numberOfLines={2} style={[styles.detail, { color: liveTrayAlpha(color.ink, 0.68) }]}>
            {detail}
          </Text>
        ) : null}
        {footer}
      </View>
      <View style={[styles.rightColumn, { width: rightWidth }]}>{right}</View>
    </View>
  );
}

export function LiveTrayPrimaryButton({
  label,
  realm,
  onPress,
}: {
  label: string;
  realm: LiveTrayRealm;
  onPress: () => void;
}) {
  const scheme = useColorScheme();
  const color = getLiveTrayRealmColor(realm, scheme);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.primary,
        {
          backgroundColor: color.base,
          opacity: pressed ? 0.74 : 1,
        },
      ]}>
      <Text adjustsFontSizeToFit minimumFontScale={0.78} numberOfLines={1} style={[styles.primaryText, { color: scheme === 'dark' ? color.ink : '#FFFFFF' }]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function LiveTraySecondaryLinks({
  actions,
  color,
  onPress,
}: {
  actions: LiveTrayAction[];
  color: string;
  onPress: (action: LiveTrayAction) => void;
}) {
  const { width } = useWindowDimensions();

  if (width < 390 || actions.length === 0) return null;

  return (
    <View style={styles.secondaryRow}>
      {actions.slice(0, 2).map((action, index) => (
        <React.Fragment key={action.id}>
          <Pressable onPress={() => onPress(action)} style={styles.secondaryHit}>
            <Text numberOfLines={1} style={[styles.secondaryText, { color }]}>
              {action.label}
            </Text>
          </Pressable>
          {index < Math.min(actions.length, 2) - 1 ? (
            <Text style={[styles.divider, { color: liveTrayAlpha(color, 0.34) }]}>/</Text>
          ) : null}
        </React.Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    alignItems: 'stretch',
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    minWidth: 0,
  },
  leftColumn: {
    flex: 1,
    justifyContent: 'center',
    minWidth: 0,
  },
  rightColumn: {
    alignItems: 'stretch',
    flexShrink: 0,
    gap: 6,
    justifyContent: 'center',
  },
  realmRow: { alignItems: 'center', flexDirection: 'row', gap: 6, minWidth: 0 },
  realmDot: { borderRadius: liveTrayRadius.full, height: 7, width: 7 },
  realm: { ...liveTrayTypography.eyebrow, flexShrink: 1, minWidth: 0 },
  title: { ...liveTrayTypography.title, marginTop: 2 },
  detail: { ...liveTrayTypography.body, marginTop: 4 },
  primary: {
    alignItems: 'center',
    borderRadius: liveTrayRadius.md,
    minHeight: 34,
    justifyContent: 'center',
    paddingHorizontal: liveTraySpacing.md,
  },
  primaryText: liveTrayTypography.button,
  secondaryRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'nowrap',
    gap: 4,
    justifyContent: 'center',
    minHeight: 18,
  },
  secondaryHit: { flexShrink: 1, justifyContent: 'center', minHeight: 18, minWidth: 0 },
  secondaryText: { ...liveTrayTypography.caption, textDecorationLine: 'underline' },
  divider: liveTrayTypography.caption,
});
