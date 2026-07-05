import type { JSX, ReactNode } from "react";
import { useMemo, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter, type Href } from "expo-router";
import {
  Activity,
  Bell,
  ChevronRight,
  Dumbbell,
  Flame,
  Footprints,
  HeartPulse,
  Medal,
  Moon,
  MoreHorizontal,
  Pencil,
  Play,
  Plus,
  Search,
  Share2,
  Shield,
  Sparkles,
  Timer,
  Trophy,
  Users,
  type LucideIcon,
} from "lucide-react-native";

import { FitnessMuscleMap } from "@/components/fitness/FitnessMuscleMap";
import {
  EXERCISES,
  FITNESS_PROFILE,
  FITNESS_STATS,
  FITNESS_WORKOUTS,
  MUSCLE_INTENSITIES,
  RECENT_PEOPLE,
  REWARD_PROGRESS,
  SPORT_JOURNEY,
  START_TRAINING_ACTIONS,
  TODAY_METRICS,
  WORKOUT_FILTERS,
  findExercise,
  findWorkout,
  type ExerciseRecord,
  type FitnessAction,
  type FitnessIconKey,
  type FitnessRoute,
  type FitnessStat,
  type FitnessWorkout,
  type MuscleKey,
  type MuscleMapLayer,
  type MuscleSide,
} from "@/lib/fitnessRealmData";
import { useFitnessTheme } from "@/theme/fitnessTheme";

export type FitnessRealmScreenId =
  | "home"
  | "workouts"
  | "focus"
  | "progress"
  | "more"
  | "builder"
  | "exercises"
  | "exerciseDetail"
  | "heatMap"
  | "sports"
  | "sportsLog"
  | "rewards"
  | "ranks"
  | "share"
  | "profile"
  | "notifications"
  | "freestyle"
  | "workoutDetail"
  | "activityActiveMinutes"
  | "activitySteps"
  | "activityEnergy"
  | "vitalsReadiness"
  | "vitalsHeartRate"
  | "vitalsSleep";

type SheetState = "start" | "hero" | "share" | "pain" | null;

const ICONS: Record<FitnessIconKey, LucideIcon> = {
  activity: Activity,
  bell: Bell,
  dumbbell: Dumbbell,
  flame: Flame,
  footprints: Footprints,
  heart: HeartPulse,
  medal: Medal,
  moon: Moon,
  play: Play,
  search: Search,
  shield: Shield,
  sparkles: Sparkles,
  timer: Timer,
  trophy: Trophy,
  users: Users,
};

const PRIMARY_TABS: { label: string; route: FitnessRoute; screen: FitnessRealmScreenId }[] = [
  { label: "Home", route: "/health/fitness", screen: "home" },
  { label: "Workouts", route: "/health/fitness/workouts", screen: "workouts" },
  { label: "Start", route: "/health/fitness/focus", screen: "focus" },
  { label: "Progress", route: "/health/fitness/progress", screen: "progress" },
  { label: "More", route: "/health/fitness/more", screen: "more" },
];

function tap(): void {
  void Haptics.selectionAsync().catch(() => undefined);
}

function pct(value: number): `${number}%` {
  return `${Math.round(value * 100)}%`;
}

function titleCase(value: string): string {
  return value.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function FitnessIcon({ color, name, size = 18 }: { color: string; name: FitnessIconKey; size?: number }): JSX.Element {
  const Icon = ICONS[name];

  return <Icon color={color} size={size} strokeWidth={2.4} />;
}

function ScreenFrame({ children, screen, title }: { children: ReactNode; screen: FitnessRealmScreenId; title?: string }): JSX.Element {
  const router = useRouter();
  const { fitnessTheme } = useFitnessTheme();

  function navigate(route: FitnessRoute): void {
    tap();
    router.push(route as Href);
  }

  return (
    <View style={[styles.frame, { backgroundColor: fitnessTheme.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <FitnessHeader title={title} />
        <FitnessPrimaryNav activeScreen={screen} onNavigate={navigate} />
        {children}
      </ScrollView>
    </View>
  );
}

function FitnessHeader({ title }: { title?: string }): JSX.Element {
  const router = useRouter();
  const { fitnessTheme } = useFitnessTheme();

  return (
    <View style={styles.header}>
      <Pressable accessibilityRole="button" onPress={() => router.push("/health/fitness/more" as Href)} style={[styles.realmMark, { backgroundColor: fitnessTheme.realmSoft }]}>
        <Dumbbell color={fitnessTheme.realm} size={22} strokeWidth={2.5} />
      </Pressable>
      <View style={styles.headerCopy}>
        <Text style={[styles.realmEyebrow, { color: fitnessTheme.textSecondary }]}>{FITNESS_PROFILE.greeting}, {FITNESS_PROFILE.displayName}</Text>
        <Text numberOfLines={1} style={[styles.realmTitle, { color: fitnessTheme.text }]}>
          {title ?? FITNESS_PROFILE.title}
        </Text>
      </View>
      <Pressable accessibilityLabel="Fitness notifications" accessibilityRole="button" onPress={() => router.push("/health/fitness/notifications" as Href)} style={[styles.iconButton, { borderColor: fitnessTheme.cardBorder }]}>
        <Bell color={fitnessTheme.text} size={19} />
        <View style={[styles.notificationDot, { backgroundColor: fitnessTheme.danger }]}>
          <Text style={styles.notificationText}>{FITNESS_PROFILE.notificationCount}</Text>
        </View>
      </Pressable>
      <Pressable accessibilityLabel="Fitness profile" accessibilityRole="button" onPress={() => router.push("/health/fitness/profile" as Href)} style={[styles.avatar, { backgroundColor: fitnessTheme.realm }]}>
        <Text style={styles.avatarText}>K</Text>
      </Pressable>
    </View>
  );
}

function FitnessPrimaryNav({ activeScreen, onNavigate }: { activeScreen: FitnessRealmScreenId; onNavigate: (route: FitnessRoute) => void }): JSX.Element {
  const { fitnessTheme } = useFitnessTheme();

  return (
    <View style={[styles.primaryNav, { backgroundColor: fitnessTheme.card, borderColor: fitnessTheme.cardBorder }]}>
      {PRIMARY_TABS.map((tab) => {
        const active = activeScreen === tab.screen;

        return (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            key={tab.label}
            onPress={() => onNavigate(tab.route)}
            style={[styles.primaryNavItem, active && { backgroundColor: fitnessTheme.realm }]}
          >
            <Text style={[styles.primaryNavText, { color: active ? "#FFFFFF" : fitnessTheme.textSecondary }]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function Card({ children, onPress, style }: { children: ReactNode; onPress?: () => void; style?: object }): JSX.Element {
  const { fitnessTheme } = useFitnessTheme();
  const cardStyle = [styles.card, { backgroundColor: fitnessTheme.card, borderColor: fitnessTheme.cardBorder }, style];

  if (onPress) {
    return (
      <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [...cardStyle, pressed && styles.pressed]}>
        {children}
      </Pressable>
    );
  }

  return <View style={cardStyle}>{children}</View>;
}

function SectionTitle({ action, title }: { action?: ReactNode; title: string }): JSX.Element {
  const { fitnessTheme } = useFitnessTheme();

  return (
    <View style={styles.sectionTitleRow}>
      <Text style={[styles.sectionTitle, { color: fitnessTheme.text }]}>{title}</Text>
      {action}
    </View>
  );
}

function StatPill({ stat }: { stat: FitnessStat }): JSX.Element {
  const router = useRouter();
  const { fitnessTheme } = useFitnessTheme();

  return (
    <Pressable
      accessibilityLabel={`${stat.label}: ${stat.value}`}
      accessibilityRole="button"
      onPress={() => {
        tap();
        router.push(stat.route as Href);
      }}
      style={({ pressed }) => [styles.statPill, { backgroundColor: fitnessTheme.card, borderColor: fitnessTheme.cardBorder }, pressed && styles.pressed]}
    >
      <View style={[styles.statIcon, { backgroundColor: `${stat.color}22` }]}>
        <FitnessIcon color={stat.color} name={stat.icon} />
      </View>
      <Text numberOfLines={1} style={[styles.statValue, { color: fitnessTheme.text }]}>{stat.value}</Text>
      <Text numberOfLines={1} style={[styles.statLabel, { color: fitnessTheme.textSecondary }]}>{stat.label}</Text>
    </Pressable>
  );
}

function Tag({ children, color }: { children: ReactNode; color?: string }): JSX.Element {
  const { fitnessTheme } = useFitnessTheme();

  return (
    <View style={[styles.tag, { backgroundColor: color ? `${color}22` : fitnessTheme.realmSoft, borderColor: color ? `${color}44` : fitnessTheme.cardBorder }]}>
      <Text style={[styles.tagText, { color: color ?? fitnessTheme.realm }]}>{children}</Text>
    </View>
  );
}

function HeroWorkoutCard({ onMenu }: { onMenu: () => void }): JSX.Element {
  const router = useRouter();
  const { fitnessTheme } = useFitnessTheme();
  const plan = FITNESS_WORKOUTS[0];

  return (
    <Card onPress={() => router.push("/health/fitness/workout-detail" as Href)} style={[styles.heroCard, { shadowColor: fitnessTheme.realmGlow }]}>
      <View style={styles.heroTop}>
        <View>
          <Text style={[styles.heroLabel, { color: fitnessTheme.realm }]}>{"TODAY'S PLAN"}</Text>
          <Text style={[styles.heroTitle, { color: fitnessTheme.text }]}>{plan.title}</Text>
        </View>
        <Pressable accessibilityLabel="Workout options" accessibilityRole="button" onPress={onMenu} style={styles.heroMenuButton}>
          <MoreHorizontal color={fitnessTheme.text} size={22} />
        </Pressable>
      </View>
      <View style={[styles.heroVisual, { backgroundColor: fitnessTheme.realmSoft }]}>
        <View style={[styles.heroOrb, { backgroundColor: fitnessTheme.realm }]} />
        <Dumbbell color={fitnessTheme.realm} size={62} strokeWidth={1.7} />
      </View>
      <Text style={[styles.heroDescription, { color: fitnessTheme.textSecondary }]}>{plan.description}</Text>
      <View style={styles.tagRow}>
        {plan.tags.map((tag) => <Tag key={tag}>{tag}</Tag>)}
      </View>
      <View style={styles.heroActions}>
        <Pressable accessibilityRole="button" onPress={() => router.push("/health/fitness/session" as Href)} style={[styles.primaryButton, { backgroundColor: fitnessTheme.realm }]}>
          <Play color="#FFFFFF" size={18} fill="#FFFFFF" />
          <Text style={styles.primaryButtonText}>Start Workout</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => router.push("/health/fitness/builder" as Href)} style={[styles.secondaryButton, { borderColor: fitnessTheme.cardBorder }]}>
          <Pencil color={fitnessTheme.text} size={17} />
          <Text style={[styles.secondaryButtonText, { color: fitnessTheme.text }]}>Edit Plan</Text>
        </Pressable>
      </View>
    </Card>
  );
}

function QuickActionCard({ action }: { action: FitnessAction }): JSX.Element {
  const router = useRouter();
  const { fitnessTheme } = useFitnessTheme();

  return (
    <Pressable accessibilityRole="button" onPress={() => router.push(action.route as Href)} style={({ pressed }) => [styles.quickAction, { backgroundColor: fitnessTheme.card, borderColor: fitnessTheme.cardBorder }, pressed && styles.pressed]}>
      <View style={[styles.quickActionIcon, { backgroundColor: fitnessTheme.realmSoft }]}>
        <FitnessIcon color={fitnessTheme.realm} name={action.icon} size={19} />
      </View>
      <Text style={[styles.quickActionTitle, { color: fitnessTheme.text }]}>{action.title}</Text>
      <Text numberOfLines={2} style={[styles.quickActionText, { color: fitnessTheme.textSecondary }]}>{action.description}</Text>
    </Pressable>
  );
}

function HeatMapCard({ compact = false }: { compact?: boolean }): JSX.Element {
  const router = useRouter();
  const { fitnessTheme } = useFitnessTheme();

  return (
    <Card onPress={() => router.push("/health/fitness/heat-map" as Href)}>
      <View style={styles.cardHeaderRow}>
        <View>
          <Text style={[styles.cardTitle, { color: fitnessTheme.text }]}>Body Heat Map</Text>
          <Text style={[styles.cardSubtitle, { color: fitnessTheme.textSecondary }]}>Legs loaded. Core and shoulders need attention.</Text>
        </View>
        <ChevronRight color={fitnessTheme.textSecondary} size={20} />
      </View>
      <View style={compact ? styles.compactMapWrap : styles.mapWrap}>
        <FitnessMuscleMap
          activeLayer="workload"
          gender={FITNESS_PROFILE.bodyMapGender}
          intensities={MUSCLE_INTENSITIES}
          theme={fitnessTheme}
          view="front"
        />
      </View>
      <View style={styles.legendRow}>
        <Tag color="#FF7A3D">Loaded</Tag>
        <Tag color="#45B8FF">Undertrained</Tag>
        <Tag color="#39D98A">Recovered</Tag>
      </View>
    </Card>
  );
}

function MetricRows(): JSX.Element {
  const router = useRouter();
  const { fitnessTheme } = useFitnessTheme();

  return (
    <Card onPress={() => router.push("/health/fitness/activity-active-minutes" as Href)}>
      <SectionTitle title="Today at a Glance" />
      {TODAY_METRICS.map((metric) => (
        <Pressable accessibilityRole="button" key={metric.label} onPress={() => router.push(metric.route as Href)} style={styles.metricRow}>
          <View style={[styles.metricIcon, { backgroundColor: `${metric.color}22` }]}>
            <FitnessIcon color={metric.color} name={metric.icon} />
          </View>
          <Text style={[styles.metricLabel, { color: fitnessTheme.text }]}>{metric.label}</Text>
          <Text style={[styles.metricValue, { color: fitnessTheme.textSecondary }]}>{metric.value}</Text>
          <ChevronRight color={fitnessTheme.muted} size={17} />
        </Pressable>
      ))}
    </Card>
  );
}

function SportCard(): JSX.Element {
  const router = useRouter();
  const { fitnessTheme } = useFitnessTheme();
  const { latestSport, record } = SPORT_JOURNEY;

  return (
    <Card onPress={() => router.push("/health/fitness/sports" as Href)}>
      <View style={styles.cardHeaderRow}>
        <View>
          <Text style={[styles.cardTitle, { color: fitnessTheme.text }]}>Sport Journey</Text>
          <Text style={[styles.cardSubtitle, { color: fitnessTheme.textSecondary }]}>{latestSport.sport} {latestSport.type} - {latestSport.result}</Text>
        </View>
        <Trophy color={fitnessTheme.warning} size={28} />
      </View>
      <View style={styles.sportRecord}>
        <Tag color={fitnessTheme.success}>{record.wins}W</Tag>
        <Tag color={fitnessTheme.danger}>{record.losses}L</Tag>
        <Tag color={fitnessTheme.vitals}>{record.draws}D</Tag>
        <Tag>{latestSport.durationMin} min</Tag>
      </View>
      <Pressable accessibilityRole="button" onPress={() => router.push("/health/fitness/sports-log" as Href)} style={[styles.inlineButton, { borderColor: fitnessTheme.cardBorder }]}>
        <Plus color={fitnessTheme.realm} size={17} />
        <Text style={[styles.inlineButtonText, { color: fitnessTheme.realm }]}>Log Sport</Text>
      </Pressable>
    </Card>
  );
}

function RewardsCard(): JSX.Element {
  const router = useRouter();
  const { fitnessTheme } = useFitnessTheme();
  const progress = REWARD_PROGRESS.nextReward.progress;

  return (
    <Card onPress={() => router.push("/health/fitness/rewards" as Href)}>
      <View style={styles.cardHeaderRow}>
        <View>
          <Text style={[styles.cardTitle, { color: fitnessTheme.text }]}>Rewards & Progress</Text>
          <Text style={[styles.cardSubtitle, { color: fitnessTheme.textSecondary }]}>{REWARD_PROGRESS.nextReward.requirement}</Text>
        </View>
        <View style={[styles.rankBadge, { backgroundColor: fitnessTheme.realmSoft }]}>
          <Text style={[styles.rankBadgeText, { color: fitnessTheme.realm }]}>{REWARD_PROGRESS.rank.rank}</Text>
        </View>
      </View>
      <View style={[styles.progressTrack, { backgroundColor: fitnessTheme.elevated }]}>
        <View style={[styles.progressFill, { backgroundColor: fitnessTheme.realm, width: pct(progress) }]} />
      </View>
      <View style={styles.rewardStats}>
        <Tag color={fitnessTheme.warning}>{REWARD_PROGRESS.nextReward.title}</Tag>
        <Tag color={fitnessTheme.success}>{REWARD_PROGRESS.streak.current} day streak</Tag>
        <Tag>{REWARD_PROGRESS.rank.xp}/{REWARD_PROGRESS.rank.nextRankXp} XP</Tag>
      </View>
    </Card>
  );
}

function ShareCard({ onShare }: { onShare: () => void }): JSX.Element {
  const router = useRouter();
  const { fitnessTheme } = useFitnessTheme();

  return (
    <Card onPress={() => router.push("/health/fitness/share" as Href)}>
      <View style={styles.cardHeaderRow}>
        <View>
          <Text style={[styles.cardTitle, { color: fitnessTheme.text }]}>Plan With Someone</Text>
          <Text style={[styles.cardSubtitle, { color: fitnessTheme.textSecondary }]}>Work together, stay accountable and reach your goals.</Text>
        </View>
        <Users color={fitnessTheme.realm} size={26} />
      </View>
      <View style={styles.avatarRow}>
        {RECENT_PEOPLE.map((person) => (
          <Pressable accessibilityLabel={person.name} accessibilityRole="button" key={person.id} onPress={() => router.push("/health/fitness/share" as Href)} style={[styles.personAvatar, { backgroundColor: fitnessTheme.realmSoft, borderColor: fitnessTheme.cardBorder }]}>
            <Text style={[styles.personAvatarText, { color: fitnessTheme.realm }]}>{person.initials}</Text>
          </Pressable>
        ))}
      </View>
      <Pressable accessibilityRole="button" onPress={onShare} style={[styles.inlineButton, { borderColor: fitnessTheme.cardBorder }]}>
        <Share2 color={fitnessTheme.realm} size={17} />
        <Text style={[styles.inlineButtonText, { color: fitnessTheme.realm }]}>Choose Person</Text>
      </Pressable>
    </Card>
  );
}

function HomeScreenContent(): JSX.Element {
  const [sheet, setSheet] = useState<SheetState>(null);

  return (
    <>
      <View style={styles.statsGrid}>
        {FITNESS_STATS.map((stat) => <StatPill key={stat.label} stat={stat} />)}
      </View>
      <HeroWorkoutCard onMenu={() => setSheet("hero")} />
      <SectionTitle title="Start Training" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
        {START_TRAINING_ACTIONS.map((action) => <QuickActionCard action={action} key={action.title} />)}
      </ScrollView>
      <HeatMapCard compact />
      <MetricRows />
      <SportCard />
      <RewardsCard />
      <ShareCard onShare={() => setSheet("share")} />
      <FitnessBottomSheet sheet={sheet} onClose={() => setSheet(null)} />
    </>
  );
}

function WorkoutsScreenContent(): JSX.Element {
  return (
    <>
      <SectionTitle title="Workout Plans" />
      {FITNESS_WORKOUTS.map((workout) => <WorkoutCard key={workout.id} workout={workout} />)}
      <SectionTitle title="Exercise Library" />
      <ExerciseList compact />
    </>
  );
}

function WorkoutCard({ workout }: { workout: FitnessWorkout }): JSX.Element {
  const router = useRouter();
  const { fitnessTheme } = useFitnessTheme();

  return (
    <Card onPress={() => router.push("/health/fitness/workout-detail" as Href)}>
      <View style={styles.cardHeaderRow}>
        <View style={styles.flexOne}>
          <Text style={[styles.cardTitle, { color: fitnessTheme.text }]}>{workout.title}</Text>
          <Text style={[styles.cardSubtitle, { color: fitnessTheme.textSecondary }]}>{workout.description}</Text>
        </View>
        <Dumbbell color={fitnessTheme.realm} size={26} />
      </View>
      <View style={styles.tagRow}>
        {workout.tags.map((tag) => <Tag key={tag}>{tag}</Tag>)}
      </View>
      <View style={[styles.progressTrack, { backgroundColor: fitnessTheme.elevated }]}>
        <View style={[styles.progressFill, { backgroundColor: fitnessTheme.realm, width: pct(workout.progress) }]} />
      </View>
    </Card>
  );
}

function FocusScreenContent(): JSX.Element {
  const [sheet, setSheet] = useState<SheetState>(null);
  const { fitnessTheme } = useFitnessTheme();

  return (
    <>
      <Card>
        <Text style={[styles.focusTimer, { color: fitnessTheme.text }]}>18:42</Text>
        <Text style={[styles.cardSubtitle, { color: fitnessTheme.textSecondary, textAlign: "center" }]}>Current exercise: Push-up - Set 2 of 4</Text>
        <View style={styles.focusControls}>
          <Pressable style={[styles.secondaryButton, { borderColor: fitnessTheme.cardBorder }]}>
            <Timer color={fitnessTheme.text} size={18} />
            <Text style={[styles.secondaryButtonText, { color: fitnessTheme.text }]}>Rest</Text>
          </Pressable>
          <Pressable style={[styles.primaryButton, { backgroundColor: fitnessTheme.realm }]}>
            <Play color="#FFFFFF" size={18} />
            <Text style={styles.primaryButtonText}>Complete Set</Text>
          </Pressable>
        </View>
        <Pressable accessibilityRole="button" onPress={() => setSheet("pain")} style={[styles.hurtsButton, { borderColor: fitnessTheme.danger }]}>
          <Text style={[styles.hurtsButtonText, { color: fitnessTheme.danger }]}>This hurts</Text>
        </Pressable>
      </Card>
      <HeatMapCard />
      <FitnessBottomSheet sheet={sheet} onClose={() => setSheet(null)} />
    </>
  );
}

function BuilderScreenContent(): JSX.Element {
  const { fitnessTheme } = useFitnessTheme();
  const [selectedMuscles, setSelectedMuscles] = useState<MuscleKey[]>(["quadriceps", "gluteal", "hamstring"]);
  const [query, setQuery] = useState("leg workout at home");
  const filteredExercises = useMemo(
    () => EXERCISES.filter((exercise) => `${exercise.name} ${exercise.movementPattern} ${exercise.safetyTags.join(" ")}`.toLowerCase().includes(query.toLowerCase().split(" ")[0] ?? "")),
    [query]
  );

  function toggleMuscle(muscle: MuscleKey): void {
    tap();
    setSelectedMuscles((current) => (current.includes(muscle) ? current.filter((item) => item !== muscle) : [...current, muscle]));
  }

  return (
    <>
      <Card>
        <SectionTitle title="Build Workout" />
        <TextInput
          accessibilityLabel="Workout title"
          onChangeText={() => undefined}
          placeholder="Leg Day Builder"
          placeholderTextColor={fitnessTheme.muted}
          style={[styles.input, { borderColor: fitnessTheme.cardBorder, color: fitnessTheme.text }]}
        />
        <View style={styles.tagRow}>
          {["Strength", "3 days", "Legs", "Home", "Medium"].map((item) => <Tag key={item}>{item}</Tag>)}
        </View>
      </Card>
      <Card>
        <View style={styles.cardHeaderRow}>
          <View>
            <Text style={[styles.cardTitle, { color: fitnessTheme.text }]}>Target Areas</Text>
            <Text style={[styles.cardSubtitle, { color: fitnessTheme.textSecondary }]}>Tap muscles to filter exercises.</Text>
          </View>
        </View>
        <View style={styles.mapWrap}>
          <FitnessMuscleMap
            activeLayer="currentWorkout"
            gender={FITNESS_PROFILE.bodyMapGender}
            intensities={MUSCLE_INTENSITIES}
            onSelectMuscle={(muscle) => toggleMuscle(muscle)}
            selectedMuscles={selectedMuscles}
            theme={fitnessTheme}
            view="front"
          />
        </View>
      </Card>
      <Card>
        <View style={[styles.searchBox, { borderColor: fitnessTheme.cardBorder }]}>
          <Search color={fitnessTheme.muted} size={18} />
          <TextInput
            onChangeText={setQuery}
            placeholder="Search exercise, muscle, equipment, sport..."
            placeholderTextColor={fitnessTheme.muted}
            style={[styles.searchInput, { color: fitnessTheme.text }]}
            value={query}
          />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
          {WORKOUT_FILTERS.map((filter) => <Tag key={filter}>{filter}</Tag>)}
        </ScrollView>
      </Card>
      <ExerciseList exercises={filteredExercises.length ? filteredExercises : EXERCISES.slice(0, 4)} />
    </>
  );
}

function ExerciseList({ compact = false, exercises = EXERCISES }: { compact?: boolean; exercises?: ExerciseRecord[] }): JSX.Element {
  return (
    <View style={styles.exerciseList}>
      {exercises.slice(0, compact ? 4 : exercises.length).map((exercise) => <ExerciseRow exercise={exercise} key={exercise.id} />)}
    </View>
  );
}

function ExerciseRow({ exercise }: { exercise: ExerciseRecord }): JSX.Element {
  const router = useRouter();
  const { fitnessTheme } = useFitnessTheme();

  return (
    <Pressable accessibilityRole="button" onPress={() => router.push(`/health/fitness/exercise-${exercise.id}` as Href)} style={({ pressed }) => [styles.exerciseRow, { backgroundColor: fitnessTheme.card, borderColor: fitnessTheme.cardBorder }, pressed && styles.pressed]}>
      <View style={[styles.exerciseThumb, { backgroundColor: fitnessTheme.realmSoft }]}>
        <Text style={[styles.exerciseThumbText, { color: fitnessTheme.realm }]}>{exercise.thumbnailLabel}</Text>
      </View>
      <View style={styles.flexOne}>
        <Text style={[styles.exerciseName, { color: fitnessTheme.text }]}>{exercise.name}</Text>
        <Text numberOfLines={1} style={[styles.exerciseMeta, { color: fitnessTheme.textSecondary }]}>
          {exercise.muscles.slice(0, 3).map((item) => titleCase(item.muscle)).join(", ")}
        </Text>
        <View style={styles.tagRowTight}>
          <Tag>{exercise.equipment[0]}</Tag>
          <Tag>{exercise.difficulty}</Tag>
        </View>
      </View>
      <Pressable accessibilityLabel={`Add ${exercise.name}`} accessibilityRole="button" style={[styles.addButton, { backgroundColor: fitnessTheme.realm }]}>
        <Plus color="#FFFFFF" size={17} />
      </Pressable>
    </Pressable>
  );
}

function HeatMapScreenContent(): JSX.Element {
  const { fitnessTheme } = useFitnessTheme();
  const [view, setView] = useState<"front" | "back">("front");
  const [layer, setLayer] = useState<MuscleMapLayer>("workload");
  const [selected, setSelected] = useState<{ muscle: MuscleKey; side: MuscleSide } | null>(null);

  return (
    <>
      <Card>
        <View style={styles.segmentRow}>
          {(["front", "back"] as const).map((item) => (
            <Pressable key={item} onPress={() => setView(item)} style={[styles.segment, view === item && { backgroundColor: fitnessTheme.realm }]}>
              <Text style={[styles.segmentText, { color: view === item ? "#FFFFFF" : fitnessTheme.textSecondary }]}>{titleCase(item)}</Text>
            </Pressable>
          ))}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
          {(["workload", "soreness", "pain", "recovery", "undertrained", "sportImpact", "currentWorkout"] as MuscleMapLayer[]).map((item) => (
            <Pressable key={item} onPress={() => setLayer(item)}>
              <Tag color={item === layer ? fitnessTheme.realm : undefined}>{titleCase(item)}</Tag>
            </Pressable>
          ))}
        </ScrollView>
        <View style={styles.largeMapWrap}>
          <FitnessMuscleMap
            activeLayer={layer}
            gender={FITNESS_PROFILE.bodyMapGender}
            intensities={MUSCLE_INTENSITIES}
            onLongPressMuscle={(muscle, side) => setSelected({ muscle, side })}
            onSelectMuscle={(muscle, side) => setSelected({ muscle, side })}
            selectedMuscles={selected ? [selected.muscle] : []}
            theme={fitnessTheme}
            view={view}
          />
        </View>
        <View style={styles.legendRow}>
          <Tag color="#6C4CFF">Current</Tag>
          <Tag color="#FF7A3D">Workload</Tag>
          <Tag color="#FF4C4C">Pain</Tag>
          <Tag color="#39D98A">Recovery</Tag>
        </View>
      </Card>
      {selected ? <MuscleDetailCard muscle={selected.muscle} side={selected.side} /> : null}
    </>
  );
}

function MuscleDetailCard({ muscle, side }: { muscle: MuscleKey; side: MuscleSide }): JSX.Element {
  const { fitnessTheme } = useFitnessTheme();

  return (
    <Card>
      <Text style={[styles.cardTitle, { color: fitnessTheme.text }]}>{titleCase(muscle)}</Text>
      <Text style={[styles.cardSubtitle, { color: fitnessTheme.textSecondary }]}>Side: {side}. Last trained yesterday. Suggested next action: keep intensity moderate and add core balance.</Text>
      <View style={styles.tagRow}>
        <Tag color={fitnessTheme.vitals}>Ask AI</Tag>
        <Tag color={fitnessTheme.danger}>Log soreness</Tag>
        <Tag color={fitnessTheme.success}>Suggested exercises</Tag>
      </View>
    </Card>
  );
}

function ProgressScreenContent(): JSX.Element {
  return (
    <>
      <RewardsCard />
      <Card>
        <SectionTitle title="Rank Identity" />
        <View style={styles.rankPanel}>
          <Shield color="#FFD54A" size={56} />
          <Text style={styles.rankLarge}>{REWARD_PROGRESS.rank.rank}</Text>
        </View>
      </Card>
      <WorkoutCard workout={FITNESS_WORKOUTS[1]} />
    </>
  );
}

function MoreScreenContent(): JSX.Element {
  const router = useRouter();
  const { fitnessTheme } = useFitnessTheme();

  return (
    <>
      {[
        ["Fitness Profile", "/health/fitness/profile", "Safety, body map, goals and units"],
        ["Exercise Library", "/health/fitness/exercises", "Search, filter and inspect exercises"],
        ["Heat Map", "/health/fitness/heat-map", "Workload, soreness, pain and recovery layers"],
        ["Share & Privacy", "/health/fitness/share", "Choose what is visible before sharing"],
        ["Notifications", "/health/fitness/notifications", "Workout reminders and shared plans"],
      ].map(([label, route, description]) => (
        <Card key={label} onPress={() => router.push(route as Href)}>
          <View style={styles.cardHeaderRow}>
            <View>
              <Text style={[styles.moreTitle, { color: fitnessTheme.text }]}>{label}</Text>
              <Text style={[styles.moreDescription, { color: fitnessTheme.textSecondary }]}>{description}</Text>
            </View>
            <ChevronRight color={fitnessTheme.muted} size={19} />
          </View>
        </Card>
      ))}
    </>
  );
}

function SimpleDetailScreen({ icon = "activity", summary, title }: { icon?: FitnessIconKey; summary: string; title: string }): JSX.Element {
  const { fitnessTheme } = useFitnessTheme();

  return (
    <>
      <Card>
        <View style={[styles.detailHeroIcon, { backgroundColor: fitnessTheme.realmSoft }]}>
          <FitnessIcon color={fitnessTheme.realm} name={icon} size={34} />
        </View>
        <Text style={[styles.detailTitle, { color: fitnessTheme.text }]}>{title}</Text>
        <Text style={[styles.detailSummary, { color: fitnessTheme.textSecondary }]}>{summary}</Text>
      </Card>
      <MetricRows />
    </>
  );
}

function ExerciseDetailScreenContent(): JSX.Element {
  const params = useLocalSearchParams<{ detail?: string; exerciseId?: string }>();
  const detailId = typeof params.detail === "string" && params.detail.startsWith("exercise-") ? params.detail.replace("exercise-", "") : undefined;
  const exercise = findExercise(params.exerciseId ?? detailId);
  const { fitnessTheme } = useFitnessTheme();

  return (
    <>
      <Card>
        <View style={[styles.exerciseVideo, { backgroundColor: fitnessTheme.realmSoft }]}>
          <Text style={[styles.exerciseVideoText, { color: fitnessTheme.realm }]}>{exercise.thumbnailLabel}</Text>
        </View>
        <Text style={[styles.detailTitle, { color: fitnessTheme.text }]}>{exercise.name}</Text>
        <Text style={[styles.detailSummary, { color: fitnessTheme.textSecondary }]}>Demo placeholder, form cues, common mistakes, variations, regressions and sport carryover.</Text>
        <View style={styles.tagRow}>
          {exercise.safetyTags.map((tag) => <Tag key={tag}>{tag}</Tag>)}
        </View>
      </Card>
      <Card>
        <SectionTitle title="Muscles Worked" />
        <View style={styles.mapWrap}>
          <FitnessMuscleMap activeLayer="currentWorkout" gender={FITNESS_PROFILE.bodyMapGender} intensities={exercise.muscles.map((target) => ({
            intensity: target.weight,
            layer: "currentWorkout",
            muscle: target.muscle,
            side: target.side,
            source: "exercise",
            updatedAt: "2026-07-05T08:00:00Z",
          }))} theme={fitnessTheme} view="front" />
        </View>
      </Card>
    </>
  );
}

function ShareScreenContent(): JSX.Element {
  const { fitnessTheme } = useFitnessTheme();

  return (
    <>
      <Card>
        <SectionTitle title="Choose Person" />
        {RECENT_PEOPLE.map((person) => (
          <View key={person.id} style={styles.sharePersonRow}>
            <View style={styles.personAvatar}><Text style={styles.personAvatarText}>{person.initials}</Text></View>
            <View style={styles.flexOne}>
              <Text style={[styles.moreTitle, { color: fitnessTheme.text }]}>{person.name}</Text>
              <Text style={[styles.moreDescription, { color: fitnessTheme.textSecondary }]}>{person.relationship}</Text>
            </View>
            <Tag>Plan</Tag>
          </View>
        ))}
      </Card>
      <Card>
        <SectionTitle title="Privacy Confirmation" />
        <Text style={[styles.privacyText, { color: fitnessTheme.textSecondary }]}>Shared by default: program title, exercises, schedule and public notes. Hidden by default: weight, heart rate, pain logs, private notes, body measurements and medical flags.</Text>
      </Card>
    </>
  );
}

function FitnessBottomSheet({ onClose, sheet }: { onClose: () => void; sheet: SheetState }): JSX.Element {
  const router = useRouter();
  const { fitnessTheme } = useFitnessTheme();

  if (!sheet) {
    return <></>;
  }

  const title = sheet === "start" ? "Start Training" : sheet === "hero" ? "Workout Options" : sheet === "pain" ? "This Hurts" : "Choose Person";
  const subtitle =
    sheet === "pain"
      ? "Log where it hurts and choose a safer next action."
      : sheet === "hero"
        ? "Manage today's plan."
        : "Choose how you want to train today.";

  const items =
    sheet === "hero"
      ? [
          { description: "Send with privacy controls", icon: "users", route: "/health/fitness/share", title: "Share" },
          { description: "Add it to the calendar", icon: "timer", route: "/health/fitness/workouts", title: "Schedule" },
          { description: "Save a copy", icon: "sparkles", route: "/health/fitness/builder", title: "Duplicate" },
          { description: "Swap for a new plan", icon: "dumbbell", route: "/health/fitness/builder", title: "Replace Plan" },
        ] satisfies FitnessAction[]
      : sheet === "pain"
        ? [
            { description: "Pick a safer movement", icon: "dumbbell", route: "/health/fitness/exercises", title: "Swap exercise" },
            { description: "Lower the target effort", icon: "activity", route: "/health/fitness/focus", title: "Reduce intensity" },
            { description: "End and write summary notes", icon: "timer", route: "/health/fitness/progress", title: "End workout" },
          ] satisfies FitnessAction[]
        : START_TRAINING_ACTIONS;

  return (
    <Modal animationType="slide" onRequestClose={onClose} transparent visible>
      <Pressable onPress={onClose} style={styles.sheetScrim} />
      <View style={[styles.sheet, { backgroundColor: fitnessTheme.surface, borderColor: fitnessTheme.cardBorder }]}>
        <View style={[styles.sheetHandle, { backgroundColor: fitnessTheme.cardBorder }]} />
        <Text style={[styles.sheetTitle, { color: fitnessTheme.text }]}>{title}</Text>
        <Text style={[styles.sheetSubtitle, { color: fitnessTheme.textSecondary }]}>{subtitle}</Text>
        {items.map((item) => (
          <Pressable
            accessibilityRole="button"
            key={item.title}
            onPress={() => {
              onClose();
              router.push(item.route as Href);
            }}
            style={styles.sheetRow}
          >
            <View style={[styles.sheetIcon, { backgroundColor: fitnessTheme.realmSoft }]}>
              <FitnessIcon color={fitnessTheme.realm} name={item.icon} />
            </View>
            <View style={styles.flexOne}>
              <Text style={[styles.sheetRowTitle, { color: fitnessTheme.text }]}>{item.title}</Text>
              <Text style={[styles.sheetRowText, { color: fitnessTheme.textSecondary }]}>{item.description}</Text>
            </View>
            <ChevronRight color={fitnessTheme.muted} size={18} />
          </Pressable>
        ))}
      </View>
    </Modal>
  );
}

export function FitnessRealmScreen({ screen }: { screen: FitnessRealmScreenId }): JSX.Element {
  const titleByScreen: Partial<Record<FitnessRealmScreenId, string>> = {
    activityActiveMinutes: "Active Minutes",
    activityEnergy: "Energy Burn",
    activitySteps: "Steps",
    builder: "Build Workout",
    exerciseDetail: "Exercise Detail",
    exercises: "Exercise Library",
    focus: "Focus Mode",
    heatMap: "Body Heat Map",
    notifications: "Fitness Notifications",
    profile: "Fitness Profile",
    ranks: "Strength Rank",
    rewards: "Rewards",
    share: "Plan With Someone",
    sports: "Sport Journey",
    sportsLog: "Log Sport",
    vitalsHeartRate: "Heart Rate",
    vitalsReadiness: "Readiness",
    vitalsSleep: "Sleep",
    workoutDetail: "Workout Detail",
  };

  function renderContent(): JSX.Element {
    switch (screen) {
      case "workouts":
        return <WorkoutsScreenContent />;
      case "focus":
        return <FocusScreenContent />;
      case "progress":
        return <ProgressScreenContent />;
      case "more":
        return <MoreScreenContent />;
      case "builder":
        return <BuilderScreenContent />;
      case "exercises":
        return <ExerciseList />;
      case "exerciseDetail":
        return <ExerciseDetailScreenContent />;
      case "heatMap":
        return <HeatMapScreenContent />;
      case "sports":
        return <><SportCard /><MetricRows /></>;
      case "sportsLog":
        return <SimpleDetailScreen icon="trophy" title="Log Sport" summary="Record sport type, result, position, duration, notes and sport-specific body load." />;
      case "rewards":
        return <><RewardsCard /><ProgressScreenContent /></>;
      case "ranks":
        return <SimpleDetailScreen icon="shield" title="Strength Rank" summary="Your current strength identity, XP history, next rank target and category breakdown." />;
      case "share":
        return <ShareScreenContent />;
      case "profile":
        return <SimpleDetailScreen icon="users" title="Fitness Profile" summary="Profile-scoped safety settings, units, body map preference, restrictions, equipment and sharing permissions." />;
      case "notifications":
        return <SimpleDetailScreen icon="bell" title="Notifications" summary="Workout reminders, shared-plan updates, missed streak warnings and safety follow-ups." />;
      case "freestyle":
        return <SimpleDetailScreen icon="play" title="Freestyle Log" summary="Log what you did, attach exercises, update heat-map load and write private notes afterwards." />;
      case "workoutDetail":
        return <><WorkoutCard workout={findWorkout()} /><ExerciseList exercises={EXERCISES.slice(0, 5)} /></>;
      case "activityActiveMinutes":
        return <SimpleDetailScreen icon="timer" title="Active Minutes" summary="Activity detail pulled into Fitness while remaining linked to the wider health and vitals model." />;
      case "activitySteps":
        return <SimpleDetailScreen icon="footprints" title="Steps" summary="Daily movement trend, goal progress and workout carryover." />;
      case "activityEnergy":
        return <SimpleDetailScreen icon="flame" title="Energy Burn" summary="Estimated calories burned from workouts, movement and sport sessions." />;
      case "vitalsReadiness":
        return <SimpleDetailScreen icon="heart" title="Readiness" summary="A vitals-linked recovery signal based on sleep, recent load and heart-rate context." />;
      case "vitalsHeartRate":
        return <SimpleDetailScreen icon="heart" title="Heart Rate" summary="Vitals-linked heart-rate detail, surfaced here for training context." />;
      case "vitalsSleep":
        return <SimpleDetailScreen icon="moon" title="Sleep" summary="Vitals-linked sleep detail used to tune AI plans and recovery suggestions." />;
      case "home":
      default:
        return <HomeScreenContent />;
    }
  }

  return (
    <ScreenFrame screen={screen} title={titleByScreen[screen]}>
      {renderContent()}
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  addButton: { alignItems: "center", borderRadius: 999, height: 34, justifyContent: "center", width: 34 },
  avatar: { alignItems: "center", borderRadius: 999, height: 38, justifyContent: "center", width: 38 },
  avatarRow: { flexDirection: "row", gap: 10, marginBottom: 14, marginTop: 12 },
  avatarText: { color: "#FFFFFF", fontSize: 15, fontWeight: "900", letterSpacing: 0 },
  card: {
    borderRadius: 22,
    borderWidth: 1,
    marginTop: 14,
    overflow: "hidden",
    padding: 16,
  },
  cardHeaderRow: { alignItems: "center", flexDirection: "row", gap: 12, justifyContent: "space-between" },
  cardSubtitle: { fontSize: 13, fontWeight: "700", letterSpacing: 0, lineHeight: 18, marginTop: 4 },
  cardTitle: { fontSize: 18, fontWeight: "900", letterSpacing: 0, lineHeight: 23 },
  compactMapWrap: { alignSelf: "center", maxHeight: 260, width: "58%" },
  detailHeroIcon: { alignItems: "center", alignSelf: "center", borderRadius: 26, height: 72, justifyContent: "center", marginBottom: 14, width: 72 },
  detailSummary: { fontSize: 14, fontWeight: "700", letterSpacing: 0, lineHeight: 20, textAlign: "center" },
  detailTitle: { fontSize: 26, fontWeight: "900", letterSpacing: 0, lineHeight: 31, marginBottom: 8, textAlign: "center" },
  exerciseList: { gap: 12, marginTop: 12 },
  exerciseMeta: { fontSize: 12, fontWeight: "700", letterSpacing: 0, lineHeight: 16, marginTop: 2 },
  exerciseName: { fontSize: 15, fontWeight: "900", letterSpacing: 0, lineHeight: 19 },
  exerciseRow: { alignItems: "center", borderRadius: 18, borderWidth: 1, flexDirection: "row", gap: 12, padding: 12 },
  exerciseThumb: { alignItems: "center", borderRadius: 14, height: 54, justifyContent: "center", width: 54 },
  exerciseThumbText: { fontSize: 16, fontWeight: "900", letterSpacing: 0 },
  exerciseVideo: { alignItems: "center", borderRadius: 20, height: 190, justifyContent: "center", marginBottom: 16 },
  exerciseVideoText: { fontSize: 42, fontWeight: "900", letterSpacing: 0 },
  filterScroll: { marginTop: 12 },
  flexOne: { flex: 1, minWidth: 0 },
  focusControls: { flexDirection: "row", gap: 10, justifyContent: "center", marginTop: 18 },
  focusTimer: { fontSize: 58, fontWeight: "900", letterSpacing: 0, lineHeight: 64, textAlign: "center" },
  frame: { flex: 1 },
  header: { alignItems: "center", flexDirection: "row", gap: 10, paddingTop: 16 },
  headerCopy: { flex: 1, minWidth: 0 },
  heroActions: { flexDirection: "row", gap: 10, marginTop: 16 },
  heroCard: { elevation: 10, shadowOffset: { height: 14, width: 0 }, shadowOpacity: 1, shadowRadius: 26 },
  heroDescription: { fontSize: 14, fontWeight: "700", letterSpacing: 0, lineHeight: 20, marginTop: 14 },
  heroLabel: { fontSize: 11, fontWeight: "900", letterSpacing: 0.6, lineHeight: 13 },
  heroMenuButton: { alignItems: "center", height: 36, justifyContent: "center", width: 36 },
  heroOrb: { borderRadius: 999, height: 132, opacity: 0.14, position: "absolute", right: 42, top: 22, width: 132 },
  heroTitle: { fontSize: 30, fontWeight: "900", letterSpacing: 0, lineHeight: 35, marginTop: 4 },
  heroTop: { alignItems: "flex-start", flexDirection: "row", justifyContent: "space-between" },
  heroVisual: { alignItems: "center", borderRadius: 20, height: 160, justifyContent: "center", marginTop: 16, overflow: "hidden" },
  horizontalScroll: { marginHorizontal: -16, paddingHorizontal: 16 },
  hurtsButton: { alignItems: "center", borderRadius: 999, borderWidth: 1, marginTop: 14, minHeight: 42, justifyContent: "center" },
  hurtsButtonText: { fontSize: 14, fontWeight: "900", letterSpacing: 0 },
  iconButton: { alignItems: "center", borderRadius: 999, borderWidth: 1, height: 38, justifyContent: "center", width: 38 },
  inlineButton: { alignItems: "center", alignSelf: "flex-start", borderRadius: 999, borderWidth: 1, flexDirection: "row", gap: 7, minHeight: 38, paddingHorizontal: 13 },
  inlineButtonText: { fontSize: 13, fontWeight: "900", letterSpacing: 0 },
  input: { borderRadius: 16, borderWidth: 1, fontSize: 16, fontWeight: "800", letterSpacing: 0, minHeight: 48, paddingHorizontal: 14 },
  largeMapWrap: { alignSelf: "center", minHeight: 430, width: "84%" },
  legendRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
  mapWrap: { alignSelf: "center", minHeight: 320, width: "72%" },
  metricIcon: { alignItems: "center", borderRadius: 999, height: 34, justifyContent: "center", width: 34 },
  metricLabel: { flex: 1, fontSize: 14, fontWeight: "800", letterSpacing: 0 },
  metricRow: { alignItems: "center", flexDirection: "row", gap: 10, minHeight: 48 },
  metricValue: { fontSize: 13, fontWeight: "900", letterSpacing: 0 },
  moreDescription: { fontSize: 13, fontWeight: "700", letterSpacing: 0, lineHeight: 18, marginTop: 3 },
  moreTitle: { fontSize: 16, fontWeight: "900", letterSpacing: 0, lineHeight: 20 },
  notificationDot: { alignItems: "center", borderRadius: 999, height: 16, justifyContent: "center", position: "absolute", right: -2, top: -2, width: 16 },
  notificationText: { color: "#FFFFFF", fontSize: 9, fontWeight: "900", letterSpacing: 0 },
  personAvatar: { alignItems: "center", borderRadius: 999, borderWidth: 1, height: 44, justifyContent: "center", width: 44 },
  personAvatarText: { fontSize: 13, fontWeight: "900", letterSpacing: 0 },
  pressed: { opacity: 0.72, transform: [{ scale: 0.99 }] },
  primaryButton: { alignItems: "center", borderRadius: 999, flex: 1, flexDirection: "row", gap: 8, justifyContent: "center", minHeight: 46, paddingHorizontal: 14 },
  primaryButtonText: { color: "#FFFFFF", fontSize: 14, fontWeight: "900", letterSpacing: 0 },
  primaryNav: { borderRadius: 999, borderWidth: 1, flexDirection: "row", gap: 4, marginTop: 18, padding: 5 },
  primaryNavItem: { alignItems: "center", borderRadius: 999, flex: 1, minHeight: 36, justifyContent: "center" },
  primaryNavText: { fontSize: 11.5, fontWeight: "900", letterSpacing: 0 },
  privacyText: { fontSize: 14, fontWeight: "700", letterSpacing: 0, lineHeight: 20 },
  progressFill: { borderRadius: 999, height: "100%" },
  progressTrack: { borderRadius: 999, height: 9, marginTop: 14, overflow: "hidden", width: "100%" },
  quickAction: { borderRadius: 18, borderWidth: 1, marginRight: 10, minHeight: 132, padding: 12, width: 132 },
  quickActionIcon: { alignItems: "center", borderRadius: 14, height: 38, justifyContent: "center", marginBottom: 10, width: 38 },
  quickActionText: { fontSize: 11.5, fontWeight: "700", letterSpacing: 0, lineHeight: 16, marginTop: 4 },
  quickActionTitle: { fontSize: 14, fontWeight: "900", letterSpacing: 0, lineHeight: 18 },
  rankBadge: { alignItems: "center", borderRadius: 18, height: 50, justifyContent: "center", width: 50 },
  rankBadgeText: { fontSize: 24, fontWeight: "900", letterSpacing: 0 },
  rankLarge: { color: "#FFD54A", fontSize: 72, fontWeight: "900", letterSpacing: 0, lineHeight: 78 },
  rankPanel: { alignItems: "center", gap: 8, justifyContent: "center", minHeight: 170 },
  realmEyebrow: { fontSize: 12, fontWeight: "800", letterSpacing: 0, lineHeight: 15 },
  realmMark: { alignItems: "center", borderRadius: 16, height: 44, justifyContent: "center", width: 44 },
  realmTitle: { fontSize: 24, fontWeight: "900", letterSpacing: 0, lineHeight: 29 },
  rewardStats: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
  scrollContent: { paddingBottom: 128, paddingHorizontal: 16, paddingTop: 6 },
  searchBox: { alignItems: "center", borderRadius: 16, borderWidth: 1, flexDirection: "row", gap: 8, minHeight: 48, paddingHorizontal: 12 },
  searchInput: { flex: 1, fontSize: 14, fontWeight: "700", letterSpacing: 0, minWidth: 0 },
  secondaryButton: { alignItems: "center", borderRadius: 999, borderWidth: 1, flex: 1, flexDirection: "row", gap: 8, justifyContent: "center", minHeight: 46, paddingHorizontal: 14 },
  secondaryButtonText: { fontSize: 14, fontWeight: "900", letterSpacing: 0 },
  sectionTitle: { fontSize: 20, fontWeight: "900", letterSpacing: 0, lineHeight: 25 },
  sectionTitleRow: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", marginTop: 18 },
  segment: { alignItems: "center", borderRadius: 999, flex: 1, minHeight: 38, justifyContent: "center" },
  segmentRow: { borderRadius: 999, flexDirection: "row", gap: 6, marginBottom: 12 },
  segmentText: { fontSize: 13, fontWeight: "900", letterSpacing: 0 },
  sharePersonRow: { alignItems: "center", flexDirection: "row", gap: 12, minHeight: 58 },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, borderWidth: 1, bottom: 0, left: 0, padding: 18, paddingBottom: 28, position: "absolute", right: 0 },
  sheetHandle: { alignSelf: "center", borderRadius: 999, height: 4, marginBottom: 14, width: 42 },
  sheetIcon: { alignItems: "center", borderRadius: 14, height: 42, justifyContent: "center", width: 42 },
  sheetRow: { alignItems: "center", flexDirection: "row", gap: 12, minHeight: 62 },
  sheetRowText: { fontSize: 12, fontWeight: "700", letterSpacing: 0, lineHeight: 16, marginTop: 2 },
  sheetRowTitle: { fontSize: 15, fontWeight: "900", letterSpacing: 0, lineHeight: 19 },
  sheetScrim: { backgroundColor: "rgba(0,0,0,0.38)", bottom: 0, left: 0, position: "absolute", right: 0, top: 0 },
  sheetSubtitle: { fontSize: 13, fontWeight: "700", letterSpacing: 0, lineHeight: 18, marginBottom: 10 },
  sheetTitle: { fontSize: 24, fontWeight: "900", letterSpacing: 0, lineHeight: 29 },
  sportRecord: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginVertical: 14 },
  statIcon: { alignItems: "center", borderRadius: 12, height: 34, justifyContent: "center", marginBottom: 8, width: 34 },
  statLabel: { fontSize: 11, fontWeight: "800", letterSpacing: 0, lineHeight: 14 },
  statPill: { borderRadius: 18, borderWidth: 1, flex: 1, minHeight: 104, minWidth: "47%", padding: 12 },
  statValue: { fontSize: 18, fontWeight: "900", letterSpacing: 0, lineHeight: 22 },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 16 },
  tag: { borderRadius: 999, borderWidth: 1, minHeight: 27, justifyContent: "center", paddingHorizontal: 10 },
  tagRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
  tagRowTight: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 7 },
  tagText: { fontSize: 11.5, fontWeight: "900", letterSpacing: 0, textTransform: "capitalize" },
});
