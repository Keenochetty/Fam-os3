import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';

import {
  LiveTrayExpandedGrid,
  LiveTrayPrimaryButton,
  LiveTraySecondaryLinks,
} from '@/components/liveTray/LiveTrayExpandedGrid';
import type { LiveTrayTemplateProps, QuantityLiveTray } from '@/components/liveTray/types';
import {
  getLiveTrayRealmColor,
  liveTrayAlpha,
  liveTrayRadius,
  liveTrayTypography,
} from '@/theme/liveTrayTokens';

export function QuantityTray({ tray, onPrimaryAction, onSecondaryAction }: LiveTrayTemplateProps<QuantityLiveTray>) {
  const scheme = useColorScheme();
  const color = getLiveTrayRealmColor(tray.realm, scheme);
  const [value, setValue] = useState(tray.value);

  const progress = useMemo(() => {
    if (tray.max <= tray.min) return 0;
    return Math.min(1, Math.max(0, (value - tray.min) / (tray.max - tray.min)));
  }, [tray.max, tray.min, value]);

  const secondaryActions = tray.secondaryActions ?? [
    { id: 'history', label: 'History' },
    { id: 'custom', label: 'Custom' },
  ];

  function adjust(direction: -1 | 1, multiplier = 1) {
    setValue((current) => Math.min(tray.max, Math.max(tray.min, current + direction * tray.step * multiplier)));
  }

  return (
    <LiveTrayExpandedGrid
      detail={`${value} / ${tray.max} ${tray.unit}`}
      footer={
        <View style={[styles.track, { backgroundColor: liveTrayAlpha(color.ink, 0.14) }]}>
          <View style={[styles.fill, { backgroundColor: color.base, width: `${progress * 100}%` }]} />
        </View>
      }
      realm={tray.realm}
      realmLabel={tray.title}
      right={
        <>
          <View style={styles.stepper}>
            <StepButton label="-" color={color.ink} onLongPress={() => adjust(-1, 3)} onPress={() => adjust(-1)} />
            <Text numberOfLines={1} style={[styles.stepText, { color: color.ink }]}>
              {tray.step} {tray.unit}
            </Text>
            <StepButton label="+" color={color.ink} onLongPress={() => adjust(1, 3)} onPress={() => adjust(1)} />
          </View>
          <LiveTrayPrimaryButton
            label={tray.primaryActionLabel}
            realm={tray.realm}
            onPress={() => onPrimaryAction({ ...tray, value, progress })}
          />
          <LiveTraySecondaryLinks
            actions={secondaryActions}
            color={color.ink}
            onPress={(action) => onSecondaryAction(tray, action)}
          />
        </>
      }
      title={`${Math.round(progress * 100)}% of today's goal`}
    />
  );
}

function StepButton({
  label,
  color,
  onLongPress,
  onPress,
}: {
  label: string;
  color: string;
  onLongPress: () => void;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      delayLongPress={260}
      onLongPress={onLongPress}
      onPress={onPress}
      style={({ pressed }) => [styles.stepButton, pressed && { opacity: 0.54 }]}>
      <Text style={[styles.stepLabel, { color }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: { borderRadius: liveTrayRadius.full, height: 5, marginTop: 7, overflow: 'hidden' },
  fill: { borderRadius: liveTrayRadius.full, height: '100%' },
  stepper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: 32,
    justifyContent: 'space-between',
  },
  stepButton: { alignItems: 'center', height: 32, justifyContent: 'center', width: 34 },
  stepLabel: { fontSize: 18, fontWeight: '900', letterSpacing: 0 },
  stepText: { ...liveTrayTypography.button, flexShrink: 1, minWidth: 0 },
});
