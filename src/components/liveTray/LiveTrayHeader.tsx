import * as Haptics from 'expo-haptics';
import React, { useState } from 'react';
import { StatusBar, StyleSheet, useColorScheme, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LiveTrayIdentityHeader } from '@/components/liveTray/LiveTrayIdentityHeader';
import { LiveTrayProvider, useLiveTrays } from '@/components/liveTray/LiveTrayProvider';
import { LiveTrayStack } from '@/components/liveTray/LiveTrayStack';
import type { LiveTray } from '@/components/liveTray/types';
import { getLiveTrayTheme, liveTrayHeaderMargin, liveTraySpacing } from '@/theme/liveTrayTokens';

async function headerHaptic() {
  try {
    await Haptics.selectionAsync();
  } catch {
    // Haptics are optional on web and some simulators.
  }
}

export function LiveTrayHeader({
  displayName = 'Keeno',
  trays,
}: {
  displayName?: string;
  trays?: LiveTray[];
}) {
  return (
    <LiveTrayProvider trays={trays}>
      <LiveTrayHeaderContent displayName={displayName} />
    </LiveTrayProvider>
  );
}

function LiveTrayHeaderContent({ displayName }: { displayName: string }) {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const theme = getLiveTrayTheme(scheme);
  const { trays } = useLiveTrays();
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={styles.header}>
      <StatusBar
        animated
        backgroundColor={theme.identityBackground}
        barStyle={scheme === 'dark' ? 'light-content' : 'dark-content'}
        translucent={false}
      />
      <View
        style={[
          styles.headerSurface,
          {
            backgroundColor: theme.identityBackground,
            shadowColor: theme.shadow,
          },
        ]}>
        <View style={[styles.headerContent, { paddingTop: insets.top + liveTraySpacing.sm }]}>
          <LiveTrayIdentityHeader displayName={displayName} onPressBell={headerHaptic} />
        </View>
      </View>
      <LiveTrayStack expanded={expanded} onExpandedChange={setExpanded} trays={trays} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 20,
  },
  headerSurface: {
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    elevation: 8,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    width: '100%',
    zIndex: 3,
  },
  headerContent: {
    paddingBottom: 6,
    paddingHorizontal: liveTrayHeaderMargin,
  },
});
