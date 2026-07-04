import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { liveTrayAlpha, liveTrayRadius } from '@/theme/liveTrayTokens';

export function LiveTrayHandle({ color, onPress }: { color: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Toggle live tray"
      onPress={onPress}
      style={({ pressed }) => [styles.hit, { opacity: pressed ? 0.68 : 1 }]}>
      <View style={[styles.handle, { backgroundColor: liveTrayAlpha(color, 0.62) }]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hit: {
    alignItems: 'center',
    alignSelf: 'center',
    justifyContent: 'center',
    minHeight: 20,
    width: 64,
  },
  handle: {
    borderRadius: liveTrayRadius.full,
    height: 4,
    width: 40,
  },
});
