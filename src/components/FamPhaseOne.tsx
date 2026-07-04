import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import {
  Bell,
  CalendarDays,
  Camera,
  Check,
  ChevronRight,
  HeartPulse,
  Home,
  MoreHorizontal,
  Sparkles,
  UsersRound,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LiveTrayHeader } from '@/components/liveTray/LiveTrayHeader';
import {
  alpha,
  FamRealm,
  famRadius,
  famRealmColors,
  famSpacing,
  famTypography,
  getFamTheme,
} from '@/theme/famTokens';
import { getLiveTrayTheme } from '@/theme/liveTrayTokens';

type LucideIcon = typeof Home;

export type SmartAction = {
  id: string;
  title: string;
  subtitle: string;
  Icon: LucideIcon;
  realm: FamRealm;
  primaryLabel: string;
  secondaryLabel?: string;
  privacyLabel?: string;
};

const actions: SmartAction[] = [
  {
    id: 'soccer',
    title: 'Soccer at 18:00',
    subtitle: 'Kit, bottle, and lift are ready to confirm.',
    Icon: CalendarDays,
    realm: 'sports',
    primaryLabel: 'Start',
    secondaryLabel: 'Reschedule',
  },
  {
    id: 'water',
    title: 'Quick water log',
    subtitle: 'A small check-in keeps the day clear.',
    Icon: HeartPulse,
    realm: 'vitals',
    primaryLabel: 'Log',
    secondaryLabel: 'Later',
  },
  {
    id: 'mood',
    title: 'Mood check ready',
    subtitle: 'A private check-in is waiting.',
    Icon: Sparkles,
    realm: 'mental',
    primaryLabel: 'Check in',
    secondaryLabel: 'Skip',
    privacyLabel: 'Private',
  },
];

const menuActions = [
  'Start now',
  'Reschedule',
  'Mark done',
  'Skip today',
  'Change reminder',
  'Assign to someone',
  'Share with family',
  'Hide from header',
  'Open details',
];

const routeIcons: Record<string, LucideIcon> = {
  index: Home,
  calendar: CalendarDays,
  scan: Camera,
  health: HeartPulse,
  family: UsersRound,
};

async function haptic() {
  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch {
    // Haptics can be unavailable on web and simulators.
  }
}

export function HomePhaseOneScreen() {
  const scheme = useColorScheme();
  const liveTrayTheme = getLiveTrayTheme(scheme);

  return (
    <View style={[styles.screen, { backgroundColor: liveTrayTheme.pageBackground }]}>
      <LiveTrayHeader />
      <Animated.ScrollView contentContainerStyle={styles.homeContent}>
        <PlaceholderCard
          title="Latest Moment"
          body="Week 24 is saved. Create a calm memory card from today's progress."
        />
        <PlaceholderCard title="Family update" body="Nothing urgent right now. You are clear." />
        <PlaceholderCard
          title="Weekly glance"
          body="This area stays simple while the header and navigation shell settle."
        />
        <View style={styles.scrollEnd} />
      </Animated.ScrollView>
    </View>
  );
}

// Deprecated. Do not use for new Fam OS Live Tray work.
export function HomeSmartHeader({
  scrollY,
  displayName = 'Keeno',
}: {
  scrollY: Animated.Value;
  displayName?: string;
}) {
  const insets = useSafeAreaInsets();
  const theme = getFamTheme(useColorScheme());
  const [selected, setSelected] = useState<SmartAction | null>(null);

  const expandedHeight = 236 + insets.top;
  const collapsedHeight = 82 + insets.top;

  const height = scrollY.interpolate({
    inputRange: [0, 120],
    outputRange: [expandedHeight, collapsedHeight],
    extrapolate: 'clamp',
  });
  const expandedOpacity = scrollY.interpolate({
    inputRange: [0, 80],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });
  const compactOpacity = scrollY.interpolate({
    inputRange: [20, 100],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const greeting = useMemo(() => {
    const hour = new Date().getHours();

    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    if (hour < 22) return 'Good evening';
    return 'Good day';
  }, []);

  return (
    <>
      <Animated.View
        style={[
          styles.header,
          {
            height,
            paddingTop: insets.top + famSpacing.md,
            backgroundColor: theme.glass,
            borderColor: theme.border,
            shadowColor: theme.shadow,
          },
        ]}>
        <Animated.View
          style={[styles.compactRow, { opacity: compactOpacity, top: insets.top + famSpacing.md }]}>
          <Avatar name={displayName} />
          <View style={styles.fill}>
            <Text style={[styles.compactName, { color: theme.text }]}>{displayName}</Text>
            <Text style={[styles.compactMeta, { color: theme.textMuted }]}>3 due today</Text>
          </View>
          <BellButton count={2} />
        </Animated.View>

        <Animated.View style={{ opacity: expandedOpacity }}>
          <View style={styles.headerTop}>
            <Avatar name={displayName} />
            <View style={styles.fill}>
              <Text style={[styles.greeting, { color: theme.text }]}>
                {greeting}, {displayName}
              </Text>
              <Text style={[styles.summary, { color: theme.textMuted }]}>
                Today has 3 things ready.
              </Text>
            </View>
            <BellButton count={2} />
          </View>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            style={styles.carousel}
            contentContainerStyle={styles.carouselContent}>
            {actions.map((action) => (
              <SmartHeaderActionCard
                key={action.id}
                action={action}
                onLongPress={async () => {
                  await haptic();
                  setSelected(action);
                }}
              />
            ))}
          </ScrollView>
        </Animated.View>
      </Animated.View>

      <Modal transparent visible={!!selected} animationType="fade" onRequestClose={() => setSelected(null)}>
        <Pressable style={styles.backdrop} onPress={() => setSelected(null)} />
        <View style={[styles.menu, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.menuTitle, { color: theme.text }]}>{selected?.title}</Text>
          <Text style={[styles.menuSubtitle, { color: theme.textMuted }]}>
            Choose what you want to do.
          </Text>
          {menuActions.map((item) => (
            <Pressable
              key={item}
              onPress={async () => {
                await haptic();
                setSelected(null);
              }}
              style={({ pressed }) => [
                styles.menuRow,
                pressed && { backgroundColor: theme.surfacePressed },
              ]}>
              <Text style={[styles.menuText, { color: theme.text }]}>{item}</Text>
              <ChevronRight size={16} color={theme.textSoft} />
            </Pressable>
          ))}
        </View>
      </Modal>
    </>
  );
}

export function SmartHeaderActionCard({
  action,
  onLongPress,
}: {
  action: SmartAction;
  onLongPress: () => void;
}) {
  const theme = getFamTheme(useColorScheme());
  const color = famRealmColors[action.realm];
  const ActionIcon = action.Icon;

  return (
    <Pressable
      onLongPress={onLongPress}
      delayLongPress={280}
      style={({ pressed }) => [
        styles.actionCard,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
          shadowColor: theme.shadow,
          transform: [{ scale: pressed ? 0.985 : 1 }],
        },
      ]}>
      <View style={styles.actionTop}>
        <View
          style={[
            styles.actionIcon,
            { backgroundColor: alpha(color, 0.14), borderColor: alpha(color, 0.34) },
          ]}>
          <ActionIcon size={24} color={color} strokeWidth={2.4} />
        </View>
        <View style={styles.fill}>
          <Text numberOfLines={1} style={[styles.actionTitle, { color: theme.text }]}>
            {action.title}
          </Text>
          <Text numberOfLines={2} style={[styles.actionSubtitle, { color: theme.textMuted }]}>
            {action.subtitle}
          </Text>
          {action.privacyLabel ? (
            <View
              style={[
                styles.privacyPill,
                { borderColor: alpha(color, 0.45), backgroundColor: alpha(color, 0.1) },
              ]}>
              <Text style={[styles.privacyText, { color }]}>{action.privacyLabel}</Text>
            </View>
          ) : null}
        </View>
        <View style={styles.miniBars}>
          {[16, 26, 20, 34].map((barHeight, index) => (
            <View
              key={barHeight}
              style={[
                styles.miniBar,
                {
                  height: barHeight,
                  backgroundColor: alpha(color, index === 3 ? 1 : 0.44),
                },
              ]}
            />
          ))}
        </View>
      </View>
      <View style={styles.actionButtons}>
        <Pressable style={[styles.primaryButton, { backgroundColor: color }]}>
          <Text style={styles.primaryText}>{action.primaryLabel}</Text>
        </Pressable>
        {action.secondaryLabel ? (
          <Pressable style={[styles.secondaryButton, { backgroundColor: alpha(color, 0.12) }]}>
            <Text style={[styles.secondaryText, { color }]}>{action.secondaryLabel}</Text>
          </Pressable>
        ) : null}
      </View>
    </Pressable>
  );
}

export function PlaceholderScreen({ title, body }: { title: string; body: string }) {
  const theme = getFamTheme(useColorScheme());

  return (
    <View style={[styles.placeholderScreen, { backgroundColor: theme.background }]}>
      <Text style={[styles.pageTitle, { color: theme.text }]}>{title}</Text>
      <PlaceholderCard title={`${title} comes next`} body={body} />
    </View>
  );
}

export function FloatingAICapsule() {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const theme = getFamTheme(scheme);

  return (
    <Pressable
      onPress={haptic}
      style={({ pressed }) => [
        styles.aiWrapper,
        { bottom: Math.max(insets.bottom, 12) + 88, opacity: pressed ? 0.78 : 1 },
      ]}>
      <BlurView
        intensity={scheme === 'light' ? 50 : 36}
        tint={scheme === 'light' ? 'light' : 'dark'}
        style={[styles.aiCapsule, { borderColor: theme.border }]}>
        <Sparkles size={18} color={famRealmColors.ai} />
        <Text numberOfLines={1} style={[styles.aiText, { color: theme.textMuted }]}>
          Ask, scan, search, or create...
        </Text>
      </BlurView>
    </Pressable>
  );
}

export function FamGlassTabBar({ state, descriptors, navigation }: any) {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const theme = getFamTheme(scheme);

  return (
    <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      <FloatingAICapsule />
      <View pointerEvents="box-none" style={[styles.navWrapper, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <BlurView
          intensity={scheme === 'light' ? 48 : 34}
          tint={scheme === 'light' ? 'light' : 'dark'}
          style={[styles.navBlur, { borderColor: theme.border }]}>
          {state.routes.map((route: any, index: number) => {
            const focused = state.index === index;
            const RouteIcon = routeIcons[route.name] ?? MoreHorizontal;
            const label = descriptors[route.key]?.options?.title ?? route.name;

            return (
              <Pressable
                key={route.key}
                accessibilityRole="button"
                accessibilityState={focused ? { selected: true } : {}}
                onPress={() => navigation.navigate(route.name)}
                style={({ pressed }) => [styles.tabItem, pressed && { opacity: 0.7 }]}>
                <View style={[styles.iconShell, focused && { backgroundColor: theme.surfaceElevated }]}>
                  <RouteIcon
                    size={21}
                    strokeWidth={focused ? 2.6 : 2.1}
                    color={focused ? theme.text : theme.textMuted}
                  />
                </View>
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  style={[styles.tabLabel, { color: focused ? theme.text : theme.textMuted }]}>
                  {String(label)}
                </Text>
              </Pressable>
            );
          })}
        </BlurView>
      </View>
    </View>
  );
}

function PlaceholderCard({ title, body }: { title: string; body: string }) {
  const theme = getFamTheme(useColorScheme());

  return (
    <View style={[styles.placeholderCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <View style={styles.placeholderHeader}>
        <Check size={18} color={famRealmColors.nutrition} />
        <Text style={[styles.placeholderTitle, { color: theme.text }]}>{title}</Text>
      </View>
      <Text style={[styles.placeholderText, { color: theme.textMuted }]}>{body}</Text>
    </View>
  );
}

function Avatar({ name }: { name: string }) {
  const theme = getFamTheme(useColorScheme());

  return (
    <View style={[styles.avatar, { backgroundColor: alpha(theme.text, 0.1), borderColor: theme.borderStrong }]}>
      <Text style={[styles.avatarText, { color: theme.text }]}>{name.slice(0, 1).toUpperCase()}</Text>
    </View>
  );
}

function BellButton({ count }: { count: number }) {
  const theme = getFamTheme(useColorScheme());

  return (
    <Pressable
      onPress={haptic}
      style={({ pressed }) => [
        styles.bell,
        {
          backgroundColor: alpha(theme.text, 0.1),
          borderColor: theme.borderStrong,
          opacity: pressed ? 0.78 : 1,
        },
      ]}>
      <Bell size={19} color={theme.text} />
      <View style={[styles.badge, { backgroundColor: theme.danger }]}>
        <Text style={styles.badgeText}>{count}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  fill: { flex: 1 },
  header: {
    borderBottomLeftRadius: famRadius.xxl,
    borderBottomRightRadius: famRadius.xxl,
    borderWidth: 1,
    elevation: 18,
    left: 0,
    overflow: 'hidden',
    paddingHorizontal: famSpacing.xl,
    position: 'absolute',
    right: 0,
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.18,
    shadowRadius: 28,
    top: 0,
    zIndex: 20,
  },
  compactRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: famSpacing.md,
    left: famSpacing.xl,
    position: 'absolute',
    right: famSpacing.xl,
  },
  compactName: { fontSize: 18, fontWeight: '900' },
  compactMeta: { ...famTypography.caption, marginTop: 1 },
  headerTop: { alignItems: 'center', flexDirection: 'row', gap: famSpacing.md },
  greeting: { ...famTypography.title },
  summary: { ...famTypography.body, marginTop: 2 },
  avatar: {
    alignItems: 'center',
    borderRadius: famRadius.lg,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  avatarText: { fontSize: 17, fontWeight: '900' },
  bell: {
    alignItems: 'center',
    borderRadius: famRadius.lg,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    position: 'relative',
    width: 44,
  },
  badge: {
    alignItems: 'center',
    borderRadius: famRadius.full,
    height: 18,
    justifyContent: 'center',
    minWidth: 18,
    paddingHorizontal: 4,
    position: 'absolute',
    right: -4,
    top: -4,
  },
  badgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '900' },
  carousel: { marginTop: famSpacing.xl, overflow: 'visible' },
  carouselContent: { gap: famSpacing.md, paddingRight: famSpacing.xl },
  actionCard: {
    borderRadius: famRadius.xl,
    borderWidth: 1,
    elevation: 10,
    padding: famSpacing.lg,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.14,
    shadowRadius: 20,
    width: 314,
  },
  actionTop: { alignItems: 'center', flexDirection: 'row', gap: famSpacing.md },
  actionIcon: {
    alignItems: 'center',
    borderRadius: famRadius.lg,
    borderWidth: 1,
    height: 54,
    justifyContent: 'center',
    width: 54,
  },
  actionTitle: { ...famTypography.cardTitle },
  actionSubtitle: { ...famTypography.caption, lineHeight: 18, marginTop: 3 },
  privacyPill: {
    alignSelf: 'flex-start',
    borderRadius: famRadius.full,
    borderWidth: 1,
    marginTop: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  privacyText: { fontSize: 10, fontWeight: '900' },
  miniBars: { alignItems: 'flex-end', flexDirection: 'row', gap: 4, height: 38, width: 38 },
  miniBar: { borderRadius: famRadius.full, width: 5 },
  actionButtons: { flexDirection: 'row', gap: famSpacing.sm, marginTop: famSpacing.lg },
  primaryButton: {
    alignItems: 'center',
    borderRadius: famRadius.md,
    flex: 1,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: famSpacing.md,
  },
  primaryText: { ...famTypography.button, color: '#FFFFFF' },
  secondaryButton: {
    alignItems: 'center',
    borderRadius: famRadius.md,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: famSpacing.md,
  },
  secondaryText: { ...famTypography.button },
  backdrop: {
    backgroundColor: 'rgba(0,0,0,0.42)',
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  menu: {
    alignSelf: 'center',
    borderRadius: famRadius.xl,
    borderWidth: 1,
    marginTop: 110,
    padding: famSpacing.lg,
    width: '88%',
  },
  menuTitle: { ...famTypography.cardTitle },
  menuSubtitle: { ...famTypography.caption, marginBottom: 10, marginTop: 3 },
  menuRow: {
    alignItems: 'center',
    borderRadius: famRadius.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 42,
    paddingHorizontal: famSpacing.md,
  },
  menuText: { fontSize: 15, fontWeight: '800' },
  homeContent: { paddingBottom: 180, paddingHorizontal: famSpacing.xl, paddingTop: 340 },
  scrollEnd: { height: 520 },
  placeholderCard: {
    borderRadius: famRadius.xl,
    borderWidth: 1,
    marginBottom: famSpacing.lg,
    padding: famSpacing.xl,
  },
  placeholderHeader: { alignItems: 'center', flexDirection: 'row', gap: famSpacing.sm },
  placeholderTitle: { ...famTypography.cardTitle, flex: 1 },
  placeholderText: { ...famTypography.body, marginTop: 8 },
  placeholderScreen: { flex: 1, paddingHorizontal: famSpacing.xl, paddingTop: 74 },
  pageTitle: { ...famTypography.pageTitle, marginBottom: famSpacing.xl },
  aiWrapper: { alignSelf: 'center', position: 'absolute', zIndex: 40 },
  aiCapsule: {
    alignItems: 'center',
    borderRadius: famRadius.full,
    borderWidth: 1,
    flexDirection: 'row',
    gap: famSpacing.sm,
    minHeight: 48,
    maxWidth: 340,
    overflow: 'hidden',
    paddingHorizontal: famSpacing.lg,
  },
  aiText: { ...famTypography.button, flexShrink: 1, fontSize: 13 },
  navWrapper: {
    bottom: 0,
    left: 0,
    paddingHorizontal: famSpacing.xl,
    position: 'absolute',
    right: 0,
    zIndex: 50,
  },
  navBlur: {
    borderRadius: famRadius.nav,
    borderWidth: 1,
    flexDirection: 'row',
    minHeight: 74,
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  tabItem: { alignItems: 'center', flex: 1, gap: 2, justifyContent: 'center', minWidth: 0 },
  iconShell: {
    alignItems: 'center',
    borderRadius: famRadius.full,
    height: 34,
    justifyContent: 'center',
    width: 46,
  },
  tabLabel: { ...famTypography.caption, fontSize: 10.5, maxWidth: '100%' },
});
