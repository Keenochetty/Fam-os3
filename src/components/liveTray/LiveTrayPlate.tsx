import React, { useEffect, useRef } from 'react';
import { ScrollView, StyleSheet, useColorScheme, View } from 'react-native';

import { LiveTrayDots } from '@/components/liveTray/LiveTrayDots';
import { LiveTrayHandle } from '@/components/liveTray/LiveTrayHandle';
import type { LiveTray, LiveTrayAction } from '@/components/liveTray/types';
import { ActionTray } from '@/components/liveTray/templates/ActionTray';
import { EventTray } from '@/components/liveTray/templates/EventTray';
import { MoodTray } from '@/components/liveTray/templates/MoodTray';
import { QuantityTray } from '@/components/liveTray/templates/QuantityTray';
import { ReminderTray } from '@/components/liveTray/templates/ReminderTray';
import { TaskTray } from '@/components/liveTray/templates/TaskTray';
import { TimelineTray } from '@/components/liveTray/templates/TimelineTray';
import { TravelTray } from '@/components/liveTray/templates/TravelTray';
import { getLiveTrayRealmColor } from '@/theme/liveTrayTokens';

export function LiveTrayPlate({
  trays,
  slideWidth,
  activeIndex,
  onActiveIndexChange,
  onToggle,
  onPrimaryAction,
  onSecondaryAction,
}: {
  trays: LiveTray[];
  slideWidth: number;
  activeIndex: number;
  onActiveIndexChange: (index: number) => void;
  onToggle: () => void;
  onPrimaryAction: (tray: LiveTray) => void;
  onSecondaryAction: (tray: LiveTray, action: LiveTrayAction) => void;
}) {
  const scheme = useColorScheme();
  const scrollRef = useRef<ScrollView>(null);
  const activeTray = trays[activeIndex] ?? trays[0];
  const color = getLiveTrayRealmColor(activeTray.realm, scheme);
  const contentWidth = Math.max(1, slideWidth - 24);

  useEffect(() => {
    scrollRef.current?.scrollTo({ x: activeIndex * contentWidth, animated: false });
  }, [activeIndex, contentWidth]);

  return (
    <View
      style={[
        styles.plate,
        {
          backgroundColor: scheme === 'dark' ? '#282D3A' : '#FFFFFF',
          shadowColor: scheme === 'dark' ? '#000000' : '#222222',
        },
      ]}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        bounces={false}
        contentOffset={{ x: activeIndex * contentWidth, y: 0 }}
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        snapToInterval={contentWidth}
        style={styles.scroller}
        onMomentumScrollEnd={(event) => {
          const nextIndex = Math.round(event.nativeEvent.contentOffset.x / contentWidth);
          onActiveIndexChange(nextIndex);
        }}>
        {trays.map((tray) => (
          <View key={tray.id} style={[styles.slide, { width: contentWidth }]}>
            <TrayContent tray={tray} onPrimaryAction={onPrimaryAction} onSecondaryAction={onSecondaryAction} />
          </View>
        ))}
      </ScrollView>
      <View style={styles.footer}>
        <LiveTrayDots activeIndex={activeIndex} count={trays.length} color={color.base} maxVisible={4} />
        <LiveTrayHandle color={color.base} onPress={onToggle} />
      </View>
    </View>
  );
}

function TrayContent({
  tray,
  onPrimaryAction,
  onSecondaryAction,
}: {
  tray: LiveTray;
  onPrimaryAction: (tray: LiveTray) => void;
  onSecondaryAction: (tray: LiveTray, action: LiveTrayAction) => void;
}) {
  if (tray.type === 'quantity') {
    return <QuantityTray tray={tray} onPrimaryAction={onPrimaryAction} onSecondaryAction={onSecondaryAction} />;
  }

  if (tray.type === 'mood') {
    return <MoodTray tray={tray} onPrimaryAction={onPrimaryAction} onSecondaryAction={onSecondaryAction} />;
  }

  if (tray.type === 'action') {
    return <ActionTray tray={tray} onPrimaryAction={onPrimaryAction} onSecondaryAction={onSecondaryAction} />;
  }

  if (tray.type === 'timeline') {
    return <TimelineTray tray={tray} onPrimaryAction={onPrimaryAction} onSecondaryAction={onSecondaryAction} />;
  }

  if (tray.type === 'reminder') {
    return <ReminderTray tray={tray} onPrimaryAction={onPrimaryAction} onSecondaryAction={onSecondaryAction} />;
  }

  if (tray.type === 'event') {
    return <EventTray tray={tray} onPrimaryAction={onPrimaryAction} onSecondaryAction={onSecondaryAction} />;
  }

  if (tray.type === 'travel') {
    return <TravelTray tray={tray} onPrimaryAction={onPrimaryAction} onSecondaryAction={onSecondaryAction} />;
  }

  return <TaskTray tray={tray} onPrimaryAction={onPrimaryAction} onSecondaryAction={onSecondaryAction} />;
}

const styles = StyleSheet.create({
  plate: {
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    elevation: 5,
    height: 172,
    overflow: 'hidden',
    paddingBottom: 7,
    paddingHorizontal: 12,
    paddingTop: 40,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    width: '100%',
  },
  scroller: { flex: 1 },
  slide: { flex: 1, minHeight: 0 },
  footer: {
    alignItems: 'center',
    flexDirection: 'row',
    height: 22,
    justifyContent: 'space-between',
  },
});
