import React from 'react';
import { StyleSheet, useColorScheme, View } from 'react-native';

import type { LiveTrayTemplateProps, TimelineLiveTray } from '@/components/liveTray/types';
import { ActionTrayContent } from '@/components/liveTray/templates/ActionTray';
import { getLiveTrayRealmColor, liveTrayAlpha, liveTrayRadius } from '@/theme/liveTrayTokens';

export function TimelineTray({ tray, onPrimaryAction, onSecondaryAction }: LiveTrayTemplateProps<TimelineLiveTray>) {
  const scheme = useColorScheme();
  const color = getLiveTrayRealmColor(tray.realm, scheme);
  const progress = Math.max(0, Math.min(1, tray.progress ?? 0));

  return (
    <ActionTrayContent
      detail={tray.detail}
      footer={
        <View style={[styles.track, { backgroundColor: liveTrayAlpha(color.ink, 0.14) }]}>
          <View style={[styles.fill, { backgroundColor: color.base, width: `${progress * 100}%` }]} />
        </View>
      }
      onPrimaryPress={() => onPrimaryAction(tray)}
      onSecondaryPress={(action) => onSecondaryAction(tray, action)}
      primaryActionLabel={tray.primaryActionLabel}
      privacy={tray.privacy}
      realm={tray.realm}
      secondaryActions={tray.secondaryActions}
      subtitle={[tray.currentStep, tray.progressLabel].filter(Boolean).join(' / ') || tray.subtitle}
      title={tray.title}
    />
  );
}

const styles = StyleSheet.create({
  track: { borderRadius: liveTrayRadius.full, height: 7, marginTop: 12, overflow: 'hidden' },
  fill: { borderRadius: liveTrayRadius.full, height: '100%' },
});
