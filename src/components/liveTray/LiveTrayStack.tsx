import * as Haptics from 'expo-haptics';
import React, { useCallback, useMemo, useState } from 'react';
import { PanResponder, StyleSheet, useWindowDimensions, View } from 'react-native';

import { LiveTrayCompact } from '@/components/liveTray/LiveTrayCompact';
import { LiveTrayPlate } from '@/components/liveTray/LiveTrayPlate';
import type { LiveTray, LiveTrayAction } from '@/components/liveTray/types';
import { liveTrayHeaderMargin } from '@/theme/liveTrayTokens';

async function liveTrayHaptic() {
  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch {
    // Haptics are optional on web and some simulators.
  }
}

export function LiveTrayStack({
  expanded,
  onExpandedChange,
  trays,
}: {
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  trays: LiveTray[];
}) {
  const { width } = useWindowDimensions();
  const trayWidth = Math.max(1, width - liveTrayHeaderMargin * 2);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeTray = trays[activeIndex] ?? trays[0];

  const moveActiveIndex = useCallback(async (direction: -1 | 1) => {
    const nextIndex = (activeIndex + direction + trays.length) % trays.length;

    if (trays[nextIndex]) {
      setActiveIndex(nextIndex);
      await liveTrayHaptic();
    }
  }, [activeIndex, trays]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) =>
          (Math.abs(gesture.dy) > 8 && Math.abs(gesture.dy) > Math.abs(gesture.dx)) ||
          (!expanded && Math.abs(gesture.dx) > 12 && Math.abs(gesture.dx) > Math.abs(gesture.dy)),
        onPanResponderRelease: async (_, gesture) => {
          if (!expanded && Math.abs(gesture.dx) > 22 && Math.abs(gesture.dx) > Math.abs(gesture.dy)) {
            await moveActiveIndex(gesture.dx < 0 ? 1 : -1);
            return;
          }

          if (gesture.dy < -18) {
            await liveTrayHaptic();
            onExpandedChange(false);
          }
          if (gesture.dy > 18) {
            await liveTrayHaptic();
            onExpandedChange(true);
          }
        },
      }),
    [expanded, moveActiveIndex, onExpandedChange],
  );

  async function handlePrimaryAction(_tray: LiveTray) {
    await liveTrayHaptic();
  }

  async function handleSecondaryAction(_tray: LiveTray, _action: LiveTrayAction) {
    await liveTrayHaptic();
  }

  async function handleToggle(nextExpanded: boolean) {
    await liveTrayHaptic();
    onExpandedChange(nextExpanded);
  }

  if (!activeTray) return null;

  return (
    <View {...panResponder.panHandlers} style={styles.stack}>
      {expanded ? (
        <LiveTrayPlate
          activeIndex={activeIndex}
          onActiveIndexChange={async (nextIndex) => {
            if (nextIndex !== activeIndex && trays[nextIndex]) {
              setActiveIndex(nextIndex);
              await liveTrayHaptic();
            }
          }}
          onToggle={() => handleToggle(false)}
          slideWidth={trayWidth}
          trays={trays}
          onPrimaryAction={handlePrimaryAction}
          onSecondaryAction={handleSecondaryAction}
        />
      ) : (
        <LiveTrayCompact
          activeIndex={activeIndex}
          tray={activeTray}
          trayCount={trays.length}
          onPress={() => handleToggle(true)}
          onPrimaryAction={handlePrimaryAction}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { marginTop: -30, width: '100%', zIndex: 1 },
});
