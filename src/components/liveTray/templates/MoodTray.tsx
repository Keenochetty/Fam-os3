import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';

import { LiveTrayExpandedGrid, LiveTrayPrimaryButton } from '@/components/liveTray/LiveTrayExpandedGrid';
import type { LiveTrayTemplateProps, MoodLiveTray } from '@/components/liveTray/types';
import { getLiveTrayRealmColor, liveTrayAlpha, liveTrayTypography } from '@/theme/liveTrayTokens';

export function MoodTray({ tray, onPrimaryAction }: LiveTrayTemplateProps<MoodLiveTray>) {
  const scheme = useColorScheme();
  const color = getLiveTrayRealmColor(tray.realm, scheme);
  const [selectedMoodId, setSelectedMoodId] = useState(tray.selectedMoodId);

  return (
    <LiveTrayExpandedGrid
      detail={tray.detail}
      realm={tray.realm}
      realmLabel={tray.title}
      right={
        <>
          <View style={styles.moodRow}>
            {tray.moodOptions.map((option) => {
              const selected = option.id === selectedMoodId;

              return (
                <Pressable
                  key={option.id}
                  accessibilityRole="button"
                  onPress={() => {
                    setSelectedMoodId(option.id);
                    onPrimaryAction({ ...tray, selectedMoodId: option.id });
                  }}
                  style={({ pressed }) => [
                    styles.moodButton,
                    {
                      opacity: pressed ? 0.72 : 1,
                    },
                  ]}>
                  <Text
                    adjustsFontSizeToFit
                    minimumFontScale={0.78}
                    numberOfLines={1}
                    style={[
                      styles.moodText,
                      { color: selected ? color.base : liveTrayAlpha(color.ink, scheme === 'dark' ? 0.78 : 0.72) },
                    ]}>
                    {option.label}
                  </Text>
                  {selected ? <View style={[styles.selectedLine, { backgroundColor: color.base }]} /> : null}
                </Pressable>
              );
            })}
          </View>
          <LiveTrayPrimaryButton label={tray.otherLabel ?? 'Other'} realm={tray.realm} onPress={() => onPrimaryAction(tray)} />
        </>
      }
      title={tray.subtitle}
    />
  );
}

const styles = StyleSheet.create({
  moodRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center' },
  moodButton: {
    alignItems: 'center',
    height: 28,
    justifyContent: 'center',
    minWidth: 34,
    paddingHorizontal: 2,
  },
  moodText: liveTrayTypography.caption,
  selectedLine: { borderRadius: 999, height: 2, marginTop: 2, width: 18 },
});
