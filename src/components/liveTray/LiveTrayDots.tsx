import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { liveTrayAlpha, liveTrayRadius, liveTraySpacing } from '@/theme/liveTrayTokens';

export function LiveTrayDots({
  activeIndex,
  count,
  color,
  maxVisible = count,
}: {
  activeIndex: number;
  count: number;
  color: string;
  maxVisible?: number;
}) {
  const visibleCount = Math.max(0, Math.min(count, maxVisible));
  const startIndex = Math.min(Math.max(activeIndex - Math.floor(visibleCount / 2), 0), Math.max(count - visibleCount, 0));
  const visibleIndexes = Array.from({ length: visibleCount }, (_, index) => startIndex + index);
  const hiddenCount = Math.max(0, count - visibleCount);

  return (
    <View style={styles.row}>
      {visibleIndexes.map((index) => (
        <View
          key={index}
          style={[
            styles.dot,
            {
              backgroundColor: index === activeIndex ? color : liveTrayAlpha(color, 0.28),
              width: index === activeIndex ? 18 : 6,
            },
          ]}
        />
      ))}
      {hiddenCount > 0 ? <Text style={[styles.more, { color: liveTrayAlpha(color, 0.62) }]}>+{hiddenCount}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { alignItems: 'center', flexDirection: 'row', gap: liveTraySpacing.xs },
  dot: { borderRadius: liveTrayRadius.full, height: 6 },
  more: { fontSize: 10, fontWeight: '900', letterSpacing: 0, lineHeight: 12 },
});
