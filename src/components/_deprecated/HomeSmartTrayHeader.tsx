// Deprecated. Do not use for new Fam OS Live Tray work.

import * as Haptics from 'expo-haptics';
import { Bell, CalendarDays, HeartPulse, Sparkles, UsersRound } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  Animated,
  Dimensions,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  getShellTheme,
  HealthRealmKey,
  healthRealmPalette,
  rgba,
  trayShape,
  traySpacing,
} from '@/theme/famRealmPalette';

type TrayAction = { id: string; label: string };
type LucideIcon = typeof Bell;

type HeaderTray = {
  id: string;
  realm: HealthRealmKey;
  eyebrow: string;
  title: string;
  body: string;
  Icon: LucideIcon;
  actions: TrayAction[];
};

const TRAYS: HeaderTray[] = [
  {
    id: 'soccer',
    realm: 'sports',
    eyebrow: 'Next up',
    title: 'Soccer at 18:00',
    body: 'Want to get ready?',
    Icon: CalendarDays,
    actions: [
      { id: 'start', label: 'Start' },
      { id: 'reschedule', label: 'Reschedule' },
      { id: 'share', label: 'Share' },
    ],
  },
  {
    id: 'water',
    realm: 'vitals',
    eyebrow: 'Quick log',
    title: 'Water check',
    body: 'A small log keeps your day clear.',
    Icon: HeartPulse,
    actions: [
      { id: 'log', label: 'Log' },
      { id: 'later', label: 'Later' },
      { id: 'goal', label: 'Goal' },
    ],
  },
  {
    id: 'mood',
    realm: 'mental',
    eyebrow: 'Private',
    title: 'Mood check ready',
    body: 'How are you feeling right now?',
    Icon: Sparkles,
    actions: [
      { id: 'checkin', label: 'Check in' },
      { id: 'skip', label: 'Skip' },
      { id: 'private', label: 'Private' },
    ],
  },
  {
    id: 'family',
    realm: 'family',
    eyebrow: 'Household',
    title: 'Family task',
    body: 'One shared item needs attention.',
    Icon: UsersRound,
    actions: [
      { id: 'view', label: 'View' },
      { id: 'assign', label: 'Assign' },
      { id: 'done', label: 'Done' },
    ],
  },
];

const STONE_DOTS = [
  { left: '7%', top: '20%', size: 3, opacity: 0.12 },
  { left: '18%', top: '68%', size: 2, opacity: 0.1 },
  { left: '32%', top: '30%', size: 4, opacity: 0.08 },
  { left: '45%', top: '78%', size: 3, opacity: 0.12 },
  { left: '57%', top: '18%', size: 2, opacity: 0.11 },
  { left: '72%', top: '44%', size: 4, opacity: 0.08 },
  { left: '86%', top: '72%', size: 3, opacity: 0.1 },
  { left: '91%', top: '24%', size: 2, opacity: 0.12 },
] satisfies {
  left: `${number}%`;
  top: `${number}%`;
  size: number;
  opacity: number;
}[];

async function trayHaptic() {
  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch {
    // Haptics can be unavailable on web and simulators.
  }
}

export function HomeSmartTrayHeader({ displayName = 'Keeno' }: { displayName?: string }) {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const theme = getShellTheme(scheme);
  const width = Dimensions.get('window').width;
  const trayWidth = width - traySpacing.xl * 2;

  const [expanded, setExpanded] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [heightProgress] = useState(() => new Animated.Value(1));

  const expandedHeight = 266 + insets.top;
  const collapsedHeight = 118 + insets.top;
  const activeTray = TRAYS[activeIndex] ?? TRAYS[0];
  const activeRealm = healthRealmPalette[activeTray.realm];

  const greeting = useMemo(() => {
    const hour = new Date().getHours();

    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    if (hour < 22) return 'Good evening';
    return 'Good day';
  }, []);

  const setTrayExpanded = useMemo(
    () => (next: boolean) => {
      setExpanded(next);
      Animated.spring(heightProgress, {
        toValue: next ? 1 : 0,
        useNativeDriver: false,
        damping: 18,
        stiffness: 145,
        mass: 0.9,
      }).start();
    },
    [heightProgress],
  );

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) =>
          Math.abs(gesture.dy) > 8 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
        onPanResponderRelease: async (_, gesture) => {
          if (gesture.dy < -18) {
            await trayHaptic();
            setTrayExpanded(false);
          } else if (gesture.dy > 18) {
            await trayHaptic();
            setTrayExpanded(true);
          }
        },
      }),
    [setTrayExpanded],
  );

  const headerHeight = heightProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [collapsedHeight, expandedHeight],
  });

  const trayContentOpacity = heightProgress.interpolate({
    inputRange: [0, 0.55, 1],
    outputRange: [0, 0.25, 1],
  });

  const compactOpacity = heightProgress.interpolate({
    inputRange: [0, 0.45, 1],
    outputRange: [1, 0.2, 0],
  });

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[
        styles.headerShell,
        {
          height: headerHeight,
          paddingTop: insets.top + traySpacing.md,
          backgroundColor: theme.background,
        },
      ]}>
      <View
        style={[
          styles.underTrayShadow,
          {
            top: insets.top + traySpacing.md,
            backgroundColor: rgba(activeRealm.deep, scheme === 'light' ? 0.18 : 0.35),
            shadowColor: theme.trayShadow,
          },
        ]}
      />

      <Animated.View
        style={[styles.compactLayer, { top: insets.top + traySpacing.lg, opacity: compactOpacity }]}>
        <View style={styles.compactLeft}>
          <View
            style={[
              styles.avatar,
              {
                borderColor: rgba(activeRealm.ink, 0.28),
                backgroundColor: rgba(activeRealm.primary, 0.9),
              },
            ]}>
            <Text style={[styles.avatarText, { color: activeRealm.ink }]}>
              {displayName.slice(0, 1).toUpperCase()}
            </Text>
          </View>
          <View>
            <Text style={[styles.compactTitle, { color: activeRealm.ink }]}>{displayName}</Text>
            <Text style={[styles.compactMeta, { color: rgba(activeRealm.ink, 0.72) }]}>
              {"Swipe down for today's trays"}
            </Text>
          </View>
        </View>
        <Text style={[styles.compactCount, { color: activeRealm.ink }]}>3</Text>
      </Animated.View>

      <Animated.View style={[styles.trayContentLayer, { opacity: trayContentOpacity }]}>
        <View style={styles.topLine}>
          <View style={[styles.avatar, { borderColor: theme.border, backgroundColor: 'rgba(255,255,255,0.08)' }]}>
            <Text style={[styles.avatarText, { color: theme.text }]}>
              {displayName.slice(0, 1).toUpperCase()}
            </Text>
          </View>
          <View style={styles.titleColumn}>
            <Text style={[styles.greeting, { color: theme.text }]}>
              {greeting}, {displayName}
            </Text>
            <Text style={[styles.summary, { color: theme.muted }]}>{"Slide through today's trays."}</Text>
          </View>
          <View style={[styles.bellButton, { borderColor: theme.border, backgroundColor: 'rgba(255,255,255,0.08)' }]}>
            <Bell size={18} color={theme.text} />
            <View style={[styles.bellDot, { backgroundColor: activeRealm.primary }]} />
          </View>
        </View>

        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          snapToInterval={trayWidth + traySpacing.md}
          decelerationRate="fast"
          contentContainerStyle={styles.trayScroller}
          onMomentumScrollEnd={(event) => {
            const nextIndex = Math.round(event.nativeEvent.contentOffset.x / (trayWidth + traySpacing.md));

            if (nextIndex !== activeIndex && TRAYS[nextIndex]) {
              setActiveIndex(nextIndex);
              trayHaptic();
            }
          }}>
          {TRAYS.map((tray, index) => (
            <RealmTray
              key={tray.id}
              active={index === activeIndex}
              tray={tray}
              width={trayWidth}
              onAction={trayHaptic}
            />
          ))}
        </ScrollView>
      </Animated.View>

      <Pressable
        onPress={async () => {
          await trayHaptic();
          setTrayExpanded(!expanded);
        }}
        style={[
          styles.trayLip,
          { backgroundColor: activeRealm.primary, borderColor: rgba(activeRealm.ink, 0.2) },
        ]}>
        <Text style={[styles.trayLipText, { color: activeRealm.ink }]}>
          {expanded ? 'Swipe up to tuck tray' : 'Swipe down to open tray'}
        </Text>
        <View style={[styles.lipHandle, { backgroundColor: rgba(activeRealm.ink, 0.56) }]} />
      </Pressable>
    </Animated.View>
  );
}

function RealmTray({
  tray,
  width,
  active,
  onAction,
}: {
  tray: HeaderTray;
  width: number;
  active: boolean;
  onAction: () => void;
}) {
  const realm = healthRealmPalette[tray.realm];
  const TrayIcon = tray.Icon;
  const ink = realm.ink;

  return (
    <View
      style={[
        styles.realmTray,
        {
          width,
          backgroundColor: realm.primary,
          borderColor: rgba(ink, active ? 0.25 : 0.14),
          transform: [{ scale: active ? 1 : 0.985 }],
        },
      ]}>
      <StoneTexture ink={ink} />
      <View style={[styles.trayVignette, { backgroundColor: rgba(realm.deep, 0.18) }]} />

      <View style={styles.trayPrintedTop}>
        <Text style={[styles.trayEyebrow, { color: rgba(ink, 0.74) }]}>{tray.eyebrow}</Text>
        <TrayIcon size={22} color={ink} strokeWidth={2.4} />
      </View>

      <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.trayTitle, { color: ink }]}>
        {tray.title}
      </Text>
      <Text style={[styles.trayBody, { color: rgba(ink, 0.82) }]}>{tray.body}</Text>

      <View style={styles.actionTextRow}>
        {tray.actions.map((action, index) => (
          <Pressable key={action.id} onPress={onAction} style={styles.textAction}>
            <Text style={[styles.actionText, { color: ink }]}>{action.label}</Text>
            {index < tray.actions.length - 1 ? (
              <Text style={[styles.actionDivider, { color: rgba(ink, 0.42) }]}>/</Text>
            ) : null}
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function StoneTexture({ ink }: { ink: string }) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={[styles.textureWash, { backgroundColor: rgba(ink, 0.05) }]} />
      {STONE_DOTS.map((dot, index) => (
        <View
          key={index}
          style={[
            styles.textureDot,
            {
              left: dot.left,
              top: dot.top,
              width: dot.size,
              height: dot.size,
              borderRadius: dot.size,
              backgroundColor: rgba(ink, dot.opacity),
            },
          ]}
        />
      ))}
      <View style={[styles.textureLine, { backgroundColor: rgba(ink, 0.07), top: '36%' }]} />
      <View style={[styles.textureLine, { backgroundColor: rgba(ink, 0.05), top: '66%' }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  headerShell: {
    left: 0,
    overflow: 'visible',
    paddingHorizontal: traySpacing.xl,
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 20,
  },
  underTrayShadow: {
    borderBottomLeftRadius: trayShape.trayRadius + 10,
    borderBottomRightRadius: trayShape.trayRadius + 10,
    height: 230,
    left: traySpacing.md,
    position: 'absolute',
    right: traySpacing.md,
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.2,
    shadowRadius: 28,
    transform: [{ translateY: 12 }],
  },
  trayContentLayer: { flex: 1 },
  topLine: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: traySpacing.md,
    marginBottom: traySpacing.md,
  },
  titleColumn: { flex: 1 },
  avatar: {
    alignItems: 'center',
    borderRadius: 18,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  avatarText: { fontSize: 17, fontWeight: '900' },
  greeting: { fontSize: 23, fontWeight: '900', letterSpacing: 0 },
  summary: { fontSize: 14, fontWeight: '700', marginTop: 2 },
  bellButton: {
    alignItems: 'center',
    borderRadius: 18,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    position: 'relative',
    width: 44,
  },
  bellDot: { borderRadius: 999, height: 9, position: 'absolute', right: 7, top: 7, width: 9 },
  trayScroller: { gap: traySpacing.md, paddingRight: traySpacing.xl },
  realmTray: {
    borderRadius: trayShape.trayRadius,
    borderWidth: 1,
    height: 150,
    justifyContent: 'space-between',
    overflow: 'hidden',
    padding: traySpacing.xl,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
  },
  trayVignette: { bottom: -30, height: 88, left: -20, position: 'absolute', right: -20 },
  trayPrintedTop: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  trayEyebrow: { fontSize: 11, fontWeight: '900', letterSpacing: 1.2, textTransform: 'uppercase' },
  trayTitle: {
    fontSize: 29,
    fontWeight: '900',
    letterSpacing: 0,
    textShadowColor: 'rgba(0,0,0,0.12)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
  trayBody: { fontSize: 14, fontWeight: '800', marginTop: -8 },
  actionTextRow: { alignItems: 'center', flexDirection: 'row', gap: 8 },
  textAction: { alignItems: 'center', flexDirection: 'row', gap: 8, minHeight: 34 },
  actionText: { fontSize: 14, fontWeight: '900', letterSpacing: 0, textDecorationLine: 'underline' },
  actionDivider: { fontSize: 16, fontWeight: '800' },
  compactLayer: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    left: traySpacing.xl,
    position: 'absolute',
    right: traySpacing.xl,
    zIndex: 4,
  },
  compactLeft: { alignItems: 'center', flexDirection: 'row', gap: traySpacing.md },
  compactTitle: { fontSize: 18, fontWeight: '900' },
  compactMeta: { fontSize: 12, fontWeight: '800', marginTop: 1 },
  compactCount: { fontSize: 28, fontWeight: '900' },
  trayLip: {
    alignItems: 'center',
    alignSelf: 'center',
    borderRadius: trayShape.lipRadius,
    borderWidth: 1,
    bottom: -14,
    minWidth: 190,
    paddingHorizontal: traySpacing.lg,
    paddingVertical: 8,
    position: 'absolute',
  },
  trayLipText: { fontSize: 11, fontWeight: '900', letterSpacing: 0 },
  lipHandle: { borderRadius: 999, height: 3, marginTop: 5, width: 42 },
  textureWash: { bottom: 0, left: 0, position: 'absolute', right: 0, top: 0 },
  textureDot: { position: 'absolute' },
  textureLine: {
    height: 1,
    left: '8%',
    opacity: 0.8,
    position: 'absolute',
    right: '10%',
    transform: [{ rotate: '-2deg' }],
  },
});
