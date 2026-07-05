import type { JSX, ReactNode } from "react";
import { useMemo, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter, type Href } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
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

import { PageShell } from "@/components/PageShell";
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
  type BodyMapGender,
  type BodyMapView,
  type ExerciseRecord,
  type FitnessAction,
  type FitnessIconKey,
  type FitnessRoute,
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
type BuilderStage = "target" | "exercises" | "schedule" | "review";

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

const TRAINING_ACCENT = "#FF6B4A";
const AI_ACCENT = "#6C4CFF";
const READINESS_ACCENT = "#39D98A";
const VITALS_ACCENT = "#45B8FF";
const REWARD_ACCENT = "#FFD54A";

const TODAY_TRAINING_PILLS: { color: string; label: string; route: FitnessRoute }[] = [
  { color: TRAINING_ACCENT, label: "35 min", route: "/health/fitness/focus" },
  { color: REWARD_ACCENT, label: "6 exercises", route: "/health/fitness/workout-detail" },
  { color: AI_ACCENT, label: "Home", route: "/health/fitness/builder" },
  { color: TRAINING_ACCENT, label: "Medium", route: "/health/fitness/builder" },
  { color: READINESS_ACCENT, label: "Good readiness", route: "/health/fitness/vitals-readiness" },
];

const WEEKLY_TRAINING_DAYS: { accent: string; date: string; day: string; route: FitnessRoute; state: string }[] = [
  { accent: READINESS_ACCENT, date: "29", day: "Mon", route: "/health/fitness/progress", state: "completed" },
  { accent: TRAINING_ACCENT, date: "30", day: "Tue", route: "/health/fitness/workouts", state: "planned" },
  { accent: VITALS_ACCENT, date: "1", day: "Wed", route: "/health/fitness/sports", state: "sport day" },
  { accent: "#8E95A8", date: "2", day: "Thu", route: "/health/fitness/progress", state: "rest day" },
  { accent: "#FF4C4C", date: "3", day: "Fri", route: "/health/fitness/progress", state: "missed" },
  { accent: READINESS_ACCENT, date: "4", day: "Sat", route: "/health/fitness/progress", state: "completed" },
  { accent: AI_ACCENT, date: "5", day: "Sun", route: "/health/fitness/focus", state: "today" },
];

const HOME_QUICK_ACTIONS: (FitnessAction & { accent: string })[] = [
  { accent: AI_ACCENT, description: "Generate today's session", icon: "sparkles", route: "/health/fitness/builder", title: "AI Plan" },
  { accent: TRAINING_ACCENT, description: "Build your own", icon: "dumbbell", route: "/health/fitness/builder", title: "Manual" },
  { accent: READINESS_ACCENT, description: "Log freely", icon: "play", route: "/health/fitness/freestyle", title: "Freestyle" },
  { accent: VITALS_ACCENT, description: "Match or practice", icon: "trophy", route: "/health/fitness/sports-log", title: "Log Sport" },
  { accent: REWARD_ACCENT, description: "Timers and sets", icon: "timer", route: "/health/fitness/focus", title: "Focus" },
];

const TARGET_MUSCLES: MuscleKey[] = ["abs", "deltoids"];

const HEAT_MAP_LAYER_OPTIONS: { label: string; layer: MuscleMapLayer }[] = [
  { label: "Load", layer: "workload" },
  { label: "Soreness", layer: "soreness" },
  { label: "Pain", layer: "pain" },
  { label: "Recovery", layer: "recovery" },
  { label: "Undertrained", layer: "undertrained" },
  { label: "Target selection", layer: "currentWorkout" },
];

const HEAT_MAP_LEGEND = [
  { color: AI_ACCENT, label: "Selected" },
  { color: "#FF7A3D", label: "Loaded" },
  { color: "#FF4C4C", label: "Pain" },
  { color: READINESS_ACCENT, label: "Recovered" },
  { color: VITALS_ACCENT, label: "Suggested" },
  { color: "#8B909E", label: "Inactive" },
];

const BUILDER_STAGES: { id: BuilderStage; label: string }[] = [
  { id: "target", label: "Target" },
  { id: "exercises", label: "Exercises" },
  { id: "schedule", label: "Schedule" },
  { id: "review", label: "Review" },
];

const BUILDER_TARGET_MUSCLES: MuscleKey[] = ["gluteal", "quadriceps", "hamstring", "calves"];
const BUILDER_EXERCISE_IDS = ["ex_goblet_squat", "ex_bodyweight_squat", "ex_treadmill_run", "ex_glute_bridge", "ex_romanian_deadlift"];
const BUILDER_WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function tap(): void {
  void Haptics.selectionAsync().catch(() => undefined);
}

function pct(value: number): `${number}%` {
  return `${Math.round(value * 100)}%`;
}

function titleCase(value: string): string {
  return value.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function muscleLabel(muscle: MuscleKey): string {
  const labels: Partial<Record<MuscleKey, string>> = {
    calves: "Calves",
    gluteal: "Glutes",
    hamstring: "Hamstrings",
    quadriceps: "Quads",
  };

  return labels[muscle] ?? titleCase(muscle);
}

function getBuilderExerciseTags(exercise: ExerciseRecord): string[] {
  if (exercise.id === "ex_goblet_squat") {
    return ["Legs", "Glutes", "Dumbbell", "Home/Gym", "Medium"];
  }

  if (exercise.id === "ex_bodyweight_squat") {
    return ["Legs", "No Equipment", "Home", "Beginner"];
  }

  if (exercise.id === "ex_treadmill_run") {
    return ["Running", "Cardio", "Treadmill", "Gym", "Home Gym"];
  }

  if (exercise.id === "ex_glute_bridge") {
    return ["Glutes", "No Equipment", "Home", "Beginner"];
  }

  if (exercise.id === "ex_romanian_deadlift") {
    return ["Hamstrings", "Glutes", "Dumbbells", "Gym/Home"];
  }

  return [
    titleCase(exercise.category),
    ...exercise.muscles.slice(0, 2).map((target) => muscleLabel(target.muscle)),
    exercise.equipment[0],
    titleCase(exercise.difficulty),
  ];
}

function getPrimaryMuscles(exercise: ExerciseRecord): string {
  return exercise.muscles
    .filter((target) => target.role === "primary")
    .slice(0, 3)
    .map((target) => muscleLabel(target.muscle))
    .join(", ");
}

function getSecondaryMuscles(exercise: ExerciseRecord): string {
  return exercise.muscles
    .filter((target) => target.role !== "primary")
    .slice(0, 3)
    .map((target) => muscleLabel(target.muscle))
    .join(", ");
}

function getExerciseSearchText(exercise: ExerciseRecord): string {
  return [
    exercise.name,
    exercise.category,
    exercise.movementPattern,
    exercise.intensityTag,
    exercise.equipment.join(" "),
    exercise.locations.join(" "),
    exercise.safetyTags.join(" "),
    exercise.sportCarryover ?? "",
    getBuilderExerciseTags(exercise).join(" "),
    exercise.muscles.map((target) => `${target.muscle} ${muscleLabel(target.muscle)} ${target.role}`).join(" "),
  ].join(" ").toLowerCase();
}

function getExerciseDetailContent(exercise: ExerciseRecord): {
  commonMistakes: string[];
  formCues: string[];
  howTo: string[];
  progressions: string[];
  regressions: string[];
  safetyNotes: string[];
} {
  if (exercise.id === "ex_goblet_squat") {
    return {
      commonMistakes: ["Knees collapsing inward", "Heels lifting", "Rounding lower back", "Rushing reps"],
      formCues: ["Keep ribs stacked over hips", "Press knees gently out", "Keep the weight close", "Stand tall with control"],
      howTo: [
        "Hold the weight close to your chest.",
        "Stand with feet shoulder-width apart.",
        "Brace your core.",
        "Sit hips back and down.",
        "Keep knees tracking over toes.",
        "Stand tall with control.",
      ],
      progressions: ["Slow 3-second lowering", "Heavier kettlebell", "Pause squat", "Front squat"],
      regressions: ["Bodyweight squat", "Box squat", "Supported squat", "Partial range squat"],
      safetyNotes: ["Use a lighter load during pregnancy unless cleared.", "Reduce depth for knee pain.", "Use a chair or rail for adaptive support.", "Keep kids on bodyweight form first."],
    };
  }

  return {
    commonMistakes: ["Moving too fast", "Losing trunk control", "Ignoring pain signals", "Using more load than form allows"],
    formCues: ["Move with control", "Breathe steadily", "Keep joints stacked", "Stop before pain changes your form"],
    howTo: [
      `Set up for ${exercise.name.toLowerCase()} with ${exercise.equipment.join(" or ").toLowerCase()}.`,
      "Find a stable starting position.",
      "Brace gently before each rep.",
      "Move through a controlled range.",
      "Pause if form changes.",
      "Finish each rep with control.",
    ],
    progressions: ["Add tempo", "Add light load", "Increase range gradually", "Add one extra set"],
    regressions: ["Reduce range", "Use support", "Lower the load", "Shorten the set"],
    safetyNotes: exercise.safetyTags.includes("pregnancy-aware")
      ? ["Pregnancy-aware option: keep intensity conversational.", "Avoid breath holding.", "Use support if balance changes.", "Stop for pain, dizziness, or pressure."]
      : ["Choose an easier variation for kids or beginners.", "Use adaptive support when balance is limited.", "Avoid painful ranges.", "Ask AI or a coach if symptoms are unusual."],
  };
}

function normalizeFilter(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function getMuscleIntensity(muscle: MuscleKey, layer: MuscleMapLayer): number {
  const entries = MUSCLE_INTENSITIES.filter((item) => item.muscle === muscle && item.layer === layer);
  return entries.length ? Math.max(...entries.map((item) => item.intensity)) : 0;
}

function getMuscleStatus(muscle: MuscleKey): { lastTrained: string; soreness: string; status: string } {
  const pain = getMuscleIntensity(muscle, "pain");
  const soreness = getMuscleIntensity(muscle, "soreness");
  const load = getMuscleIntensity(muscle, "workload");
  const recovery = getMuscleIntensity(muscle, "recovery");
  const undertrained = getMuscleIntensity(muscle, "undertrained");
  const selected = TARGET_MUSCLES.includes(muscle) || getMuscleIntensity(muscle, "currentWorkout") > 0;

  if (pain > 0) {
    return { lastTrained: "Manual report today", soreness: "Caution logged", status: "Pain or caution" };
  }

  if (soreness > 0) {
    return { lastTrained: "Yesterday", soreness: "Mild soreness", status: "Sore" };
  }

  if (selected) {
    return { lastTrained: "Planned today", soreness: "None reported", status: "Selected target" };
  }

  if (load > 0) {
    return { lastTrained: "Yesterday", soreness: "Monitor load", status: "Loaded recently" };
  }

  if (recovery > 0) {
    return { lastTrained: "2 days ago", soreness: "None reported", status: "Recovered" };
  }

  if (undertrained > 0) {
    return { lastTrained: "Not this week", soreness: "None reported", status: "Undertrained" };
  }

  return { lastTrained: "No recent data", soreness: "None reported", status: "Inactive" };
}

function getRecommendedExercises(muscle: MuscleKey): ExerciseRecord[] {
  const recommendations = EXERCISES.filter((exercise) => exercise.muscles.some((target) => target.muscle === muscle));

  return (recommendations.length ? recommendations : EXERCISES).slice(0, 3);
}

function FitnessIcon({ color, name, size = 18 }: { color: string; name: FitnessIconKey; size?: number }): JSX.Element {
  const Icon = ICONS[name];

  return <Icon color={color} size={size} strokeWidth={2.4} />;
}

function ScreenFrame({
  children,
  screen,
  subtitle,
  title,
}: {
  children: ReactNode;
  screen: FitnessRealmScreenId;
  subtitle?: string;
  title?: string;
}): JSX.Element {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { fitnessTheme } = useFitnessTheme();
  const showPrimaryNav = screen !== "home";

  function navigate(route: FitnessRoute): void {
    tap();
    router.push(route as Href);
  }

  return (
    <PageShell subtitle={subtitle ?? "Training, movement and recovery"} title={title ?? "Fitness"}>
      <View style={[styles.frame, { backgroundColor: fitnessTheme.background }]}>
        <ScrollView
          contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(insets.bottom, 12) + 176 }]}
          showsVerticalScrollIndicator={false}
        >
          {showPrimaryNav ? <FitnessPrimaryNav activeScreen={screen} onNavigate={navigate} /> : null}
          {children}
        </ScrollView>
      </View>
    </PageShell>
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

function Tag({ children, color }: { children: ReactNode; color?: string }): JSX.Element {
  const { fitnessTheme } = useFitnessTheme();

  return (
    <View style={[styles.tag, { backgroundColor: color ? `${color}22` : fitnessTheme.realmSoft, borderColor: color ? `${color}44` : fitnessTheme.cardBorder }]}>
      <Text style={[styles.tagText, { color: color ?? fitnessTheme.realm }]}>{children}</Text>
    </View>
  );
}

function FitnessStatusStrip(): JSX.Element {
  const router = useRouter();
  const { fitnessTheme } = useFitnessTheme();

  return (
    <View style={styles.statusStrip}>
      {FITNESS_STATS.map((stat) => (
        <Pressable
          accessibilityLabel={`${stat.label}: ${stat.value}`}
          accessibilityRole="button"
          key={stat.label}
          onPress={() => {
            tap();
            router.push(stat.route as Href);
          }}
          style={({ pressed }) => [
            styles.statusItem,
            { backgroundColor: fitnessTheme.card, borderColor: `${stat.color}33`, shadowColor: `${stat.color}55` },
            pressed && styles.pressed,
          ]}
        >
          <View style={[styles.statusDot, { backgroundColor: stat.color }]} />
          <Text numberOfLines={1} style={[styles.statusValue, { color: fitnessTheme.text }]}>{stat.value}</Text>
          <Text numberOfLines={1} style={[styles.statusLabel, { color: fitnessTheme.textSecondary }]}>{stat.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

function HeroTrainingPill({ color, label, route }: { color: string; label: string; route: FitnessRoute }): JSX.Element {
  const router = useRouter();

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={() => {
        tap();
        router.push(route as Href);
      }}
      style={({ pressed }) => [styles.heroPill, { backgroundColor: `${color}24`, borderColor: `${color}66` }, pressed && styles.pressed]}
    >
      <View style={[styles.heroPillDot, { backgroundColor: color }]} />
      <Text style={styles.heroPillText}>{label}</Text>
    </Pressable>
  );
}

function HeroWorkoutCard({ onMenu }: { onMenu: () => void }): JSX.Element {
  const router = useRouter();
  const { fitnessTheme } = useFitnessTheme();
  const plan = FITNESS_WORKOUTS[0];

  return (
    <View style={[styles.trainingHero, { shadowColor: fitnessTheme.realmGlow }]}>
      <View style={styles.heroImageStage}>
        <View style={styles.heroImageBase} />
        <View style={styles.heroImagePurple} />
        <View style={styles.heroImageOrange} />
        <View style={styles.heroImageBlue} />
        <View style={styles.heroImageScrim} />
        <View style={styles.heroFigure}>
          <View style={styles.heroFigureRing}>
            <Dumbbell color="#FFFFFF" size={68} strokeWidth={1.8} />
          </View>
          <View style={styles.heroFigureLineWide} />
          <View style={styles.heroFigureLine} />
        </View>
        <Pressable accessibilityLabel="Workout options" accessibilityRole="button" onPress={onMenu} style={styles.heroMenuButton}>
          <MoreHorizontal color="#FFFFFF" size={22} />
        </Pressable>
        <View style={styles.heroOverlayCopy}>
          <Text style={styles.heroLabel}>{"TODAY'S TRAINING"}</Text>
          <Text style={styles.heroTitle}>{plan.title}</Text>
          <Text style={styles.heroDescription}>AI suggested from readiness, recovery, and goals.</Text>
        </View>
      </View>
      <View style={styles.heroPillRow}>
        {TODAY_TRAINING_PILLS.map((pill) => <HeroTrainingPill color={pill.color} key={pill.label} label={pill.label} route={pill.route} />)}
      </View>
      <View style={styles.heroActions}>
        <Pressable accessibilityRole="button" onPress={() => router.push("/health/fitness/focus" as Href)} style={[styles.primaryButton, { backgroundColor: TRAINING_ACCENT }]}>
          <Play color="#FFFFFF" size={18} fill="#FFFFFF" />
          <Text style={styles.primaryButtonText}>Start Workout</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => router.push("/health/fitness/builder" as Href)} style={styles.heroSecondaryButton}>
          <Pencil color="#FFFFFF" size={17} />
          <Text style={styles.heroSecondaryButtonText}>Edit Plan</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => router.push("/health/fitness/freestyle" as Href)} style={styles.heroIconButton}>
          <Plus color="#FFFFFF" size={18} />
          <Text style={styles.heroIconButtonText}>Freestyle</Text>
        </Pressable>
      </View>
    </View>
  );
}

function WeeklyDateStrip(): JSX.Element {
  const router = useRouter();
  const { fitnessTheme } = useFitnessTheme();

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dateStripScroll}>
      {WEEKLY_TRAINING_DAYS.map((item) => {
        const active = item.state === "today";

        return (
          <Pressable
            accessibilityLabel={`${item.day} ${item.date}: ${item.state}`}
            accessibilityRole="button"
            key={`${item.day}-${item.date}`}
            onPress={() => {
              tap();
              router.push(item.route as Href);
            }}
            style={({ pressed }) => [
              styles.dateTile,
              {
                backgroundColor: active ? "#141126" : fitnessTheme.card,
                borderColor: active ? item.accent : fitnessTheme.cardBorder,
                shadowColor: `${item.accent}55`,
              },
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.dateDay, { color: active ? "#FFFFFF" : fitnessTheme.textSecondary }]}>{item.day}</Text>
            <Text style={[styles.dateNumber, { color: active ? "#FFFFFF" : fitnessTheme.text }]}>{item.date}</Text>
            <View style={[styles.dateStateDot, { backgroundColor: item.accent }]} />
            <Text numberOfLines={1} style={[styles.dateState, { color: active ? "#DCD8FF" : fitnessTheme.textSecondary }]}>{item.state}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

function QuickActionCard({ action, accent }: { accent?: string; action: FitnessAction }): JSX.Element {
  const router = useRouter();
  const { fitnessTheme } = useFitnessTheme();
  const color = accent ?? fitnessTheme.realm;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        tap();
        router.push(action.route as Href);
      }}
      style={({ pressed }) => [
        styles.quickAction,
        { backgroundColor: fitnessTheme.card, borderColor: `${color}35`, shadowColor: `${color}44` },
        pressed && styles.pressed,
      ]}
    >
      <View style={[styles.quickActionIcon, { backgroundColor: `${color}20` }]}>
        <FitnessIcon color={color} name={action.icon} size={20} />
      </View>
      <Text numberOfLines={1} style={[styles.quickActionTitle, { color: fitnessTheme.text }]}>{action.title}</Text>
      <Text numberOfLines={2} style={[styles.quickActionText, { color: fitnessTheme.textSecondary }]}>{action.description}</Text>
    </Pressable>
  );
}

function HeatMapCard({ compact = false }: { compact?: boolean }): JSX.Element {
  const router = useRouter();
  const { fitnessTheme } = useFitnessTheme();
  const [view, setView] = useState<BodyMapView>("front");

  return (
    <Card style={[styles.featureCard, styles.heatMapFeatureCard, { shadowColor: `${fitnessTheme.vitals}33` }]}>
      <View style={styles.cardHeaderRow}>
        <View style={styles.cardHeaderCopy}>
          <Text style={[styles.cardTitle, { color: fitnessTheme.text }]}>Body Heat Map</Text>
          <Text style={[styles.cardSubtitle, { color: fitnessTheme.textSecondary }]}>Legs loaded from yesterday. Core and shoulders need attention.</Text>
        </View>
        <View style={styles.mapMiniToggle}>
          {(["front", "back"] as BodyMapView[]).map((item) => (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: view === item }}
              key={item}
              onPress={() => {
                tap();
                setView(item);
              }}
              style={[styles.mapMiniToggleItem, view === item && { backgroundColor: fitnessTheme.realm }]}
            >
              <Text style={[styles.mapMiniToggleText, { color: view === item ? "#FFFFFF" : fitnessTheme.textSecondary }]}>{item === "front" ? "Front" : "Back"}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <View style={compact ? styles.compactMapWrap : styles.mapWrap}>
        <FitnessMuscleMap
          activeLayer="workload"
          gender={FITNESS_PROFILE.bodyMapGender}
          intensities={MUSCLE_INTENSITIES}
          mode="overview"
          onSelectMuscle={() => router.push("/health/fitness/heat-map" as Href)}
          selectedMuscles={TARGET_MUSCLES}
          showCaption={false}
          theme={fitnessTheme}
          view={view}
        />
      </View>
      <View style={styles.legendRow}>
        {HEAT_MAP_LEGEND.map((item) => <Tag color={item.color} key={item.label}>{item.label}</Tag>)}
      </View>
      <View style={styles.heatMapActions}>
        <Pressable accessibilityRole="button" onPress={() => router.push("/health/fitness/heat-map" as Href)} style={[styles.primaryButton, { backgroundColor: fitnessTheme.realm }]}>
          <Text style={styles.primaryButtonText}>View Map</Text>
          <ChevronRight color="#FFFFFF" size={18} />
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => router.push("/health/fitness/exercises" as Href)} style={[styles.secondaryButton, { borderColor: fitnessTheme.cardBorder }]}>
          <Search color={fitnessTheme.text} size={17} />
          <Text style={[styles.secondaryButtonText, { color: fitnessTheme.text }]}>Find Exercises</Text>
        </Pressable>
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
        <View style={styles.cardHeaderCopy}>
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
        <View style={styles.cardHeaderCopy}>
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
        <View style={styles.cardHeaderCopy}>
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
      <FitnessStatusStrip />
      <HeroWorkoutCard onMenu={() => setSheet("hero")} />
      <WeeklyDateStrip />
      <SectionTitle title="Quick Actions" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
        {HOME_QUICK_ACTIONS.map((action) => <QuickActionCard accent={action.accent} action={action} key={action.title} />)}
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
  const router = useRouter();
  const { fitnessTheme } = useFitnessTheme();
  const [stage, setStage] = useState<BuilderStage>("target");
  const [title, setTitle] = useState("Leg Day Builder");
  const [selectedMuscles, setSelectedMuscles] = useState<MuscleKey[]>(BUILDER_TARGET_MUSCLES);
  const [query, setQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [selectedDays, setSelectedDays] = useState<string[]>(["Mon", "Wed", "Fri"]);
  const [repeatWeekly, setRepeatWeekly] = useState(true);
  const [reminders, setReminders] = useState(true);
  const [toast, setToast] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const currentStageIndex = BUILDER_STAGES.findIndex((item) => item.id === stage);
  const stageTitle = BUILDER_STAGES[currentStageIndex]?.label ?? "Target";
  const filteredExercises = useMemo(
    () => {
      const builderExercises = EXERCISES.filter((exercise) => BUILDER_EXERCISE_IDS.includes(exercise.id));
      const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);

      return builderExercises.map((exercise) => {
        const tags = getBuilderExerciseTags(exercise);
        const searchable = `${exercise.name} ${exercise.category} ${exercise.movementPattern} ${exercise.safetyTags.join(" ")} ${exercise.equipment.join(" ")} ${exercise.locations.join(" ")} ${tags.join(" ")} ${exercise.muscles.map((target) => muscleLabel(target.muscle)).join(" ")}`.toLowerCase();
        const queryMatch = tokens.length === 0 || tokens.some((token) => searchable.includes(token));
        const filterMatch = activeFilters.length === 0 || activeFilters.some((filter) => {
          const normalizedFilter = normalizeFilter(filter);
          return tags.some((tag) => normalizeFilter(tag).includes(normalizedFilter) || normalizedFilter.includes(normalizeFilter(tag))) || normalizeFilter(searchable).includes(normalizedFilter);
        });
        const muscleScore = selectedMuscles.reduce((score, muscle) => {
          const target = exercise.muscles.find((item) => item.muscle === muscle);
          return score + (target?.weight ?? 0);
        }, 0);

        return { exercise, muscleScore, queryMatch, filterMatch };
      })
        .filter((item) => item.queryMatch && item.filterMatch)
        .sort((a, b) => b.muscleScore - a.muscleScore)
        .map((item) => item.exercise);
    },
    [activeFilters, query, selectedMuscles]
  );

  function toggleMuscle(muscle: MuscleKey): void {
    tap();
    setSelectedMuscles((current) => (current.includes(muscle) ? current.filter((item) => item !== muscle) : [...current, muscle]));
  }

  function toggleFilter(filter: string): void {
    tap();
    setActiveFilters((current) => (current.includes(filter) ? current.filter((item) => item !== filter) : [...current, filter]));
  }

  function toggleDay(day: string): void {
    tap();
    setSelectedDays((current) => (current.includes(day) ? current.filter((item) => item !== day) : [...current, day]));
  }

  function goToStage(nextStage: BuilderStage): void {
    tap();
    setStage(nextStage);
  }

  function showToast(text: string, tone: "success" | "error" = "success"): void {
    setToast({ text, tone });
  }

  function renderStage(): JSX.Element {
    if (stage === "target") {
      return (
        <>
          <Card>
            <SectionTitle title="Plan Target" />
            <TextInput
              accessibilityLabel="Workout title"
              onChangeText={setTitle}
              placeholder="Leg Day Builder"
              placeholderTextColor={fitnessTheme.muted}
              style={[styles.input, { borderColor: fitnessTheme.cardBorder, color: fitnessTheme.text }]}
              value={title}
            />
            <View style={styles.builderFieldGrid}>
              {[
                ["Goal", "Strength + muscle tone"],
                ["Days", "3 days/week"],
                ["Location", "Home + Gym"],
                ["Equipment", "Dumbbells, treadmill, bodyweight"],
              ].map(([label, value]) => (
                <View key={label} style={[styles.builderField, { backgroundColor: fitnessTheme.card, borderColor: fitnessTheme.cardBorder }]}>
                  <Text style={[styles.builderFieldLabel, { color: fitnessTheme.textSecondary }]}>{label}</Text>
                  <Text style={[styles.builderFieldValue, { color: fitnessTheme.text }]}>{value}</Text>
                </View>
              ))}
            </View>
          </Card>
          <Card>
            <View style={styles.cardHeaderRow}>
              <View style={styles.cardHeaderCopy}>
                <Text style={[styles.cardTitle, { color: fitnessTheme.text }]}>Target Muscles</Text>
                <Text style={[styles.cardSubtitle, { color: fitnessTheme.textSecondary }]}>Tap the heat map to focus the exercise search.</Text>
              </View>
            </View>
            <View style={styles.mapWrap}>
              <FitnessMuscleMap
                activeLayer="currentWorkout"
                gender={FITNESS_PROFILE.bodyMapGender}
                intensities={MUSCLE_INTENSITIES}
                mode="overview"
                onSelectMuscle={(muscle) => toggleMuscle(muscle)}
                selectedMuscles={selectedMuscles}
                theme={fitnessTheme}
                view="back"
              />
            </View>
            <View style={styles.tagRow}>
              {selectedMuscles.map((muscle) => <Tag color={fitnessTheme.realm} key={muscle}>{muscleLabel(muscle)}</Tag>)}
            </View>
          </Card>
        </>
      );
    }

    if (stage === "exercises") {
      return (
        <>
          <Card>
            <View style={[styles.searchBox, { borderColor: fitnessTheme.cardBorder }]}>
              <Search color={fitnessTheme.muted} size={18} />
              <TextInput
                onChangeText={setQuery}
                placeholder="Search exercise, muscle, equipment or sport"
                placeholderTextColor={fitnessTheme.muted}
                style={[styles.searchInput, { color: fitnessTheme.text }]}
                value={query}
              />
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
              {WORKOUT_FILTERS.map((filter) => (
                <Pressable accessibilityRole="button" accessibilityState={{ selected: activeFilters.includes(filter) }} key={filter} onPress={() => toggleFilter(filter)}>
                  <Tag color={activeFilters.includes(filter) ? fitnessTheme.realm : undefined}>{filter}</Tag>
                </Pressable>
              ))}
            </ScrollView>
            <View style={styles.tagRow}>
              {selectedMuscles.map((muscle) => <Tag color={VITALS_ACCENT} key={muscle}>{muscleLabel(muscle)}</Tag>)}
            </View>
          </Card>
          <ExerciseList exercises={filteredExercises.length ? filteredExercises : EXERCISES.filter((exercise) => BUILDER_EXERCISE_IDS.includes(exercise.id))} />
        </>
      );
    }

    if (stage === "schedule") {
      return (
        <Card>
          <SectionTitle title="Schedule" />
          <View style={styles.builderFieldGrid}>
            {[
              ["Days per week", "3 days/week"],
              ["Rest days", "Tue, Thu, Sat, Sun"],
              ["Start date", "2026-07-06"],
            ].map(([label, value]) => (
              <View key={label} style={[styles.builderField, { backgroundColor: fitnessTheme.card, borderColor: fitnessTheme.cardBorder }]}>
                <Text style={[styles.builderFieldLabel, { color: fitnessTheme.textSecondary }]}>{label}</Text>
                <Text style={[styles.builderFieldValue, { color: fitnessTheme.text }]}>{value}</Text>
              </View>
            ))}
          </View>
          <Text style={[styles.cardSubtitle, { color: fitnessTheme.textSecondary }]}>Select days</Text>
          <View style={styles.dayPickerRow}>
            {BUILDER_WEEK_DAYS.map((day) => {
              const selected = selectedDays.includes(day);
              return (
                <Pressable accessibilityRole="button" accessibilityState={{ selected }} key={day} onPress={() => toggleDay(day)} style={[styles.dayChip, { borderColor: selected ? fitnessTheme.realm : fitnessTheme.cardBorder, backgroundColor: selected ? fitnessTheme.realm : fitnessTheme.card }]}>
                  <Text style={[styles.dayChipText, { color: selected ? "#FFFFFF" : fitnessTheme.textSecondary }]}>{day}</Text>
                </Pressable>
              );
            })}
          </View>
          <View style={styles.builderToggleRow}>
            <Pressable accessibilityRole="switch" accessibilityState={{ checked: repeatWeekly }} onPress={() => setRepeatWeekly((value) => !value)} style={[styles.builderToggle, { borderColor: repeatWeekly ? fitnessTheme.realm : fitnessTheme.cardBorder }]}>
              <Text style={[styles.builderToggleText, { color: repeatWeekly ? fitnessTheme.realm : fitnessTheme.textSecondary }]}>Repeat weekly</Text>
            </Pressable>
            <Pressable accessibilityRole="switch" accessibilityState={{ checked: reminders }} onPress={() => setReminders((value) => !value)} style={[styles.builderToggle, { borderColor: reminders ? fitnessTheme.realm : fitnessTheme.cardBorder }]}>
              <Text style={[styles.builderToggleText, { color: reminders ? fitnessTheme.realm : fitnessTheme.textSecondary }]}>Reminders</Text>
            </Pressable>
          </View>
        </Card>
      );
    }

    return (
      <Card>
        <SectionTitle title="Review Plan" />
        <View style={styles.reviewList}>
          {[
            ["Workout", title],
            ["Targets", selectedMuscles.map(muscleLabel).join(", ")],
            ["Exercises", `${filteredExercises.length} selected`],
            ["Days/week", "3 days/week"],
            ["Duration", "~35 min/session"],
            ["Location", "Home + Gym"],
            ["Equipment", "Dumbbells, treadmill, bodyweight"],
            ["Safety", "Low impact options included. Modify if pain is reported."],
          ].map(([label, value]) => (
            <View key={label} style={styles.reviewRow}>
              <Text style={[styles.reviewLabel, { color: fitnessTheme.textSecondary }]}>{label}</Text>
              <Text style={[styles.reviewValue, { color: fitnessTheme.text }]}>{value}</Text>
            </View>
          ))}
        </View>
        <View style={styles.builderActionStack}>
          <Pressable accessibilityRole="button" onPress={() => showToast(selectedMuscles.length ? "Plan created." : "Choose at least one target muscle.", selectedMuscles.length ? "success" : "error")} style={[styles.primaryButton, { backgroundColor: fitnessTheme.realm }]}>
            <Text style={styles.primaryButtonText}>Create Plan</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => showToast("Draft saved.")} style={[styles.secondaryButton, { borderColor: fitnessTheme.cardBorder }]}>
            <Text style={[styles.secondaryButtonText, { color: fitnessTheme.text }]}>Save Draft</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => router.push("/health/fitness/share" as Href)} style={[styles.secondaryButton, { borderColor: fitnessTheme.cardBorder }]}>
            <Share2 color={fitnessTheme.text} size={17} />
            <Text style={[styles.secondaryButtonText, { color: fitnessTheme.text }]}>Share With Someone</Text>
          </Pressable>
        </View>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <Text style={[styles.cardTitle, { color: fitnessTheme.text }]}>{stageTitle}</Text>
        <Text style={[styles.cardSubtitle, { color: fitnessTheme.textSecondary }]}>Build a leg workout in four focused steps.</Text>
        <View style={styles.builderStepper}>
          {BUILDER_STAGES.map((item, index) => {
            const active = item.id === stage;
            const complete = index < currentStageIndex;
            return (
              <Pressable accessibilityRole="button" accessibilityState={{ selected: active }} key={item.id} onPress={() => goToStage(item.id)} style={styles.builderStep}>
                <View style={[styles.builderStepDot, { backgroundColor: active || complete ? fitnessTheme.realm : fitnessTheme.elevated, borderColor: active ? fitnessTheme.realm : fitnessTheme.cardBorder }]}>
                  <Text style={[styles.builderStepNumber, { color: active || complete ? "#FFFFFF" : fitnessTheme.textSecondary }]}>{index + 1}</Text>
                </View>
                <Text numberOfLines={1} style={[styles.builderStepLabel, { color: active ? fitnessTheme.text : fitnessTheme.textSecondary }]}>{item.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </Card>
      {renderStage()}
      <View style={styles.builderFooter}>
        <Pressable
          accessibilityRole="button"
          disabled={currentStageIndex === 0}
          onPress={() => goToStage(BUILDER_STAGES[Math.max(0, currentStageIndex - 1)].id)}
          style={[styles.secondaryButton, { borderColor: fitnessTheme.cardBorder, opacity: currentStageIndex === 0 ? 0.42 : 1 }]}
        >
          <Text style={[styles.secondaryButtonText, { color: fitnessTheme.text }]}>Back</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            if (currentStageIndex === BUILDER_STAGES.length - 1) {
              showToast("Plan created.");
              return;
            }

            goToStage(BUILDER_STAGES[currentStageIndex + 1].id);
          }}
          style={[styles.primaryButton, { backgroundColor: fitnessTheme.realm }]}
        >
          <Text style={styles.primaryButtonText}>{currentStageIndex === BUILDER_STAGES.length - 1 ? "Create Plan" : "Next"}</Text>
        </Pressable>
      </View>
      {toast ? (
        <Pressable accessibilityRole="button" onPress={() => setToast(null)} style={[styles.toast, { backgroundColor: toast.tone === "success" ? fitnessTheme.success : fitnessTheme.danger }]}>
          <Text style={styles.toastText}>{toast.text}</Text>
        </Pressable>
      ) : null}
    </>
  );
}

function ExerciseList({
  compact = false,
  exercises = EXERCISES,
  showControls = false,
}: {
  compact?: boolean;
  exercises?: ExerciseRecord[];
  showControls?: boolean;
}): JSX.Element {
  const { fitnessTheme } = useFitnessTheme();
  const [query, setQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const filteredExercises = useMemo(() => {
    const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);

    return exercises.filter((exercise) => {
      const searchText = getExerciseSearchText(exercise);
      const normalizedSearchText = normalizeFilter(searchText);
      const queryMatch = tokens.length === 0 || tokens.every((token) => searchText.includes(token));
      const filterMatch = activeFilters.length === 0 || activeFilters.some((filter) => normalizedSearchText.includes(normalizeFilter(filter)) || getBuilderExerciseTags(exercise).some((tag) => normalizeFilter(tag).includes(normalizeFilter(filter))));

      return queryMatch && filterMatch;
    });
  }, [activeFilters, exercises, query]);
  const visibleExercises = showControls ? filteredExercises : exercises;

  function toggleFilter(filter: string): void {
    tap();
    setActiveFilters((current) => (current.includes(filter) ? current.filter((item) => item !== filter) : [...current, filter]));
  }

  return (
    <>
      {showControls ? (
        <Card>
          <View style={[styles.searchBox, { borderColor: fitnessTheme.cardBorder }]}>
            <Search color={fitnessTheme.muted} size={18} />
            <TextInput
              accessibilityLabel="Search exercises"
              onChangeText={setQuery}
              placeholder="Search exercise, muscle, equipment, location, sport..."
              placeholderTextColor={fitnessTheme.muted}
              style={[styles.searchInput, { color: fitnessTheme.text }]}
              value={query}
            />
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
            {WORKOUT_FILTERS.map((filter) => (
              <Pressable accessibilityRole="button" accessibilityState={{ selected: activeFilters.includes(filter) }} key={filter} onPress={() => toggleFilter(filter)}>
                <Tag color={activeFilters.includes(filter) ? fitnessTheme.realm : undefined}>{filter}</Tag>
              </Pressable>
            ))}
          </ScrollView>
          <Text style={[styles.libraryResultText, { color: fitnessTheme.textSecondary }]}>{visibleExercises.length} exercises found</Text>
        </Card>
      ) : null}
      <View style={styles.exerciseList}>
        {visibleExercises.slice(0, compact ? 4 : visibleExercises.length).map((exercise) => <ExerciseRow exercise={exercise} key={exercise.id} />)}
      </View>
    </>
  );
}

function ExerciseRow({ exercise }: { exercise: ExerciseRecord }): JSX.Element {
  const router = useRouter();
  const { fitnessTheme } = useFitnessTheme();
  const tags = getBuilderExerciseTags(exercise);

  return (
    <Pressable accessibilityRole="button" onPress={() => router.push(`/health/fitness/exercise-${exercise.id}` as Href)} style={({ pressed }) => [styles.exerciseCard, { backgroundColor: fitnessTheme.card, borderColor: fitnessTheme.cardBorder }, pressed && styles.pressed]}>
      <View style={[styles.exerciseVideoThumb, { backgroundColor: fitnessTheme.realmSoft }]}>
        <View style={[styles.exerciseVideoPlay, { backgroundColor: fitnessTheme.realm }]}>
          <Play color="#FFFFFF" fill="#FFFFFF" size={18} />
        </View>
        <Text style={[styles.exerciseVideoThumbText, { color: fitnessTheme.realm }]}>{exercise.thumbnailLabel}</Text>
      </View>
      <View style={styles.exerciseCardBody}>
        <View style={styles.cardHeaderRow}>
          <View style={styles.cardHeaderCopy}>
            <Text style={[styles.exerciseName, { color: fitnessTheme.text }]}>{exercise.name}</Text>
            <Text numberOfLines={1} style={[styles.exerciseMeta, { color: fitnessTheme.textSecondary }]}>{getPrimaryMuscles(exercise)}</Text>
            <Text numberOfLines={1} style={[styles.exerciseMetaStrong, { color: fitnessTheme.text }]}>
              {exercise.equipment.join("/")} | {exercise.locations.includes("home") && exercise.locations.includes("gym") ? "Home/Gym" : titleCase(exercise.locations[0] ?? "home")} | {titleCase(exercise.difficulty)}
            </Text>
          </View>
          <Pressable accessibilityLabel={`${exercise.name} menu`} accessibilityRole="button" onPress={() => tap()} style={[styles.exerciseMoreButton, { borderColor: fitnessTheme.cardBorder }]}>
            <MoreHorizontal color={fitnessTheme.textSecondary} size={18} />
          </Pressable>
        </View>
        <View style={styles.tagRowTight}>
          {tags.map((tag) => <Tag key={tag}>{tag}</Tag>)}
        </View>
        <View style={styles.exerciseCardActions}>
          <Pressable accessibilityLabel={`Add ${exercise.name}`} accessibilityRole="button" onPress={() => tap()} style={[styles.inlineButton, { borderColor: fitnessTheme.cardBorder }]}>
            <Plus color={fitnessTheme.realm} size={17} />
            <Text style={[styles.inlineButtonText, { color: fitnessTheme.realm }]}>Add</Text>
          </Pressable>
          <Pressable accessibilityLabel={`View ${exercise.name}`} accessibilityRole="button" onPress={() => router.push(`/health/fitness/exercise-${exercise.id}` as Href)} style={[styles.inlineButton, { borderColor: fitnessTheme.cardBorder }]}>
            <Play color={fitnessTheme.text} size={16} />
            <Text style={[styles.inlineButtonText, { color: fitnessTheme.text }]}>View</Text>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

function HeatMapScreenContent(): JSX.Element {
  const { fitnessTheme } = useFitnessTheme();
  const [view, setView] = useState<BodyMapView>("front");
  const [gender, setGender] = useState<BodyMapGender>(FITNESS_PROFILE.bodyMapGender);
  const [layer, setLayer] = useState<MuscleMapLayer>("workload");
  const [selected, setSelected] = useState<{ muscle: MuscleKey; side: MuscleSide } | null>(null);

  return (
    <>
      <Card>
        <View style={styles.segmentRow}>
          {(["front", "back"] as BodyMapView[]).map((item) => (
            <Pressable accessibilityRole="button" accessibilityState={{ selected: view === item }} key={item} onPress={() => setView(item)} style={[styles.segment, view === item && { backgroundColor: fitnessTheme.realm }]}>
              <Text style={[styles.segmentText, { color: view === item ? "#FFFFFF" : fitnessTheme.textSecondary }]}>{titleCase(item)}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.segmentRow}>
          {(["female", "male"] as BodyMapGender[]).map((item) => (
            <Pressable accessibilityRole="button" accessibilityState={{ selected: gender === item }} key={item} onPress={() => setGender(item)} style={[styles.segment, gender === item && { backgroundColor: fitnessTheme.realm }]}>
              <Text style={[styles.segmentText, { color: gender === item ? "#FFFFFF" : fitnessTheme.textSecondary }]}>{titleCase(item)}</Text>
            </Pressable>
          ))}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
          {HEAT_MAP_LAYER_OPTIONS.map((item) => (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: item.layer === layer }}
              key={item.label}
              onPress={() => {
                tap();
                setLayer(item.layer);
              }}
            >
              <Tag color={item.layer === layer ? fitnessTheme.realm : undefined}>{item.label}</Tag>
            </Pressable>
          ))}
        </ScrollView>
        <View style={styles.largeMapWrap}>
          <FitnessMuscleMap
            activeLayer={layer}
            gender={gender}
            intensities={MUSCLE_INTENSITIES}
            onLongPressMuscle={(muscle, side) => setSelected({ muscle, side })}
            onSelectMuscle={(muscle, side) => setSelected({ muscle, side })}
            selectedMuscles={selected ? [selected.muscle] : layer === "currentWorkout" ? TARGET_MUSCLES : []}
            theme={fitnessTheme}
            view={view}
          />
        </View>
        <View style={styles.legendRow}>
          {HEAT_MAP_LEGEND.map((item) => <Tag color={item.color} key={item.label}>{item.label}</Tag>)}
        </View>
      </Card>
      <MuscleDetailSheet muscle={selected?.muscle ?? null} onClose={() => setSelected(null)} side={selected?.side ?? null} />
    </>
  );
}

function MuscleDetailSheet({ muscle, onClose, side }: { muscle: MuscleKey | null; onClose: () => void; side: MuscleSide | null }): JSX.Element {
  const router = useRouter();
  const { fitnessTheme } = useFitnessTheme();

  if (!muscle || !side) {
    return <></>;
  }

  const status = getMuscleStatus(muscle);
  const recommendations = getRecommendedExercises(muscle);

  return (
    <Modal animationType="slide" onRequestClose={onClose} transparent visible>
      <Pressable onPress={onClose} style={styles.sheetScrim} />
      <View style={[styles.sheet, { backgroundColor: fitnessTheme.surface, borderColor: fitnessTheme.cardBorder }]}>
        <View style={[styles.sheetHandle, { backgroundColor: fitnessTheme.cardBorder }]} />
        <Text style={[styles.sheetTitle, { color: fitnessTheme.text }]}>{titleCase(muscle)}</Text>
        <Text style={[styles.sheetSubtitle, { color: fitnessTheme.textSecondary }]}>Side: {side}</Text>
        <View style={styles.muscleDetailGrid}>
          <View style={[styles.muscleDetailCell, { backgroundColor: fitnessTheme.card, borderColor: fitnessTheme.cardBorder }]}>
            <Text style={[styles.muscleDetailLabel, { color: fitnessTheme.textSecondary }]}>Status</Text>
            <Text style={[styles.muscleDetailValue, { color: fitnessTheme.text }]}>{status.status}</Text>
          </View>
          <View style={[styles.muscleDetailCell, { backgroundColor: fitnessTheme.card, borderColor: fitnessTheme.cardBorder }]}>
            <Text style={[styles.muscleDetailLabel, { color: fitnessTheme.textSecondary }]}>Last trained</Text>
            <Text style={[styles.muscleDetailValue, { color: fitnessTheme.text }]}>{status.lastTrained}</Text>
          </View>
          <View style={[styles.muscleDetailCell, { backgroundColor: fitnessTheme.card, borderColor: fitnessTheme.cardBorder }]}>
            <Text style={[styles.muscleDetailLabel, { color: fitnessTheme.textSecondary }]}>Soreness</Text>
            <Text style={[styles.muscleDetailValue, { color: fitnessTheme.text }]}>{status.soreness}</Text>
          </View>
        </View>
        <Text style={[styles.sheetRowTitle, { color: fitnessTheme.text }]}>Recommended exercises</Text>
        {recommendations.map((exercise) => (
          <Text key={exercise.id} style={[styles.sheetRowText, { color: fitnessTheme.textSecondary }]}>- {exercise.name}</Text>
        ))}
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            onClose();
            router.push("/health/fitness/exercises" as Href);
          }}
          style={[styles.primaryButton, styles.sheetActionButton, { backgroundColor: fitnessTheme.realm }]}
        >
          <Search color="#FFFFFF" size={17} />
          <Text style={styles.primaryButtonText}>Find Exercises</Text>
        </Pressable>
      </View>
    </Modal>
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
        ["Profile", "/health/fitness/profile", "Safety, body map, goals and units"],
        ["Exercises", "/health/fitness/exercises", "Search, filter and inspect exercises"],
        ["Heat Map", "/health/fitness/heat-map", "Workload, soreness, pain and recovery layers"],
        ["Sharing", "/health/fitness/share", "Choose what is visible before sharing"],
        ["Alerts", "/health/fitness/notifications", "Workout reminders and shared plans"],
      ].map(([label, route, description]) => (
        <Card key={label} onPress={() => router.push(route as Href)}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.cardHeaderCopy}>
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
  const [activeTab, setActiveTab] = useState("Demo");
  const [toast, setToast] = useState<string | null>(null);
  const content = getExerciseDetailContent(exercise);
  const primary = getPrimaryMuscles(exercise);
  const secondary = getSecondaryMuscles(exercise);
  const tags = getBuilderExerciseTags(exercise);
  const location = exercise.locations.includes("home") && exercise.locations.includes("gym") ? "Home/Gym" : titleCase(exercise.locations[0] ?? "home");

  return (
    <>
      <Card>
        <View style={styles.exerciseHeroVideo}>
          <View style={styles.exerciseHeroGlow} />
          <Text style={styles.exerciseHeroLabel}>VIDEO DEMO</Text>
          <Text style={styles.exerciseHeroInitials}>{exercise.thumbnailLabel}</Text>
          <View style={[styles.exerciseHeroPlay, { backgroundColor: fitnessTheme.realm }]}>
            <Play color="#FFFFFF" fill="#FFFFFF" size={28} />
          </View>
        </View>
        <Text style={[styles.detailTitle, { color: fitnessTheme.text }]}>{exercise.name}</Text>
        <Text style={[styles.detailSummary, { color: fitnessTheme.textSecondary }]}>
          {primary}{secondary ? ` primary with ${secondary} support` : ""}. {exercise.equipment.join("/")} | {location} | {titleCase(exercise.difficulty)}
        </Text>
        <View style={styles.tagRow}>
          {tags.map((tag) => <Tag key={tag}>{tag}</Tag>)}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.exerciseTabs}>
          {["Demo", "How To", "Form", "Mistakes", "Variations", "Safety"].map((tab) => (
            <Pressable accessibilityRole="button" accessibilityState={{ selected: activeTab === tab }} key={tab} onPress={() => setActiveTab(tab)} style={[styles.exerciseTab, activeTab === tab && { backgroundColor: fitnessTheme.realm }]}>
              <Text style={[styles.exerciseTabText, { color: activeTab === tab ? "#FFFFFF" : fitnessTheme.textSecondary }]}>{tab}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </Card>

      <Card>
        <SectionTitle title="Video Demo" />
        <Text style={[styles.privacyText, { color: fitnessTheme.textSecondary }]}>Watch the setup, tempo and finish position before loading the movement.</Text>
        <View style={styles.exerciseCardActions}>
          <Pressable accessibilityRole="button" onPress={() => setToast("Demo started.")} style={[styles.primaryButton, { backgroundColor: fitnessTheme.realm }]}>
            <Play color="#FFFFFF" fill="#FFFFFF" size={17} />
            <Text style={styles.primaryButtonText}>Play Demo</Text>
          </Pressable>
        </View>
      </Card>

      <ExerciseEducationCard items={content.howTo} title="Step-by-step" />
      <ExerciseEducationCard items={content.formCues} title="Good Form Cues" />
      <ExerciseEducationCard items={content.commonMistakes} title="Common Mistakes" />

      <Card>
        <SectionTitle title="Muscles Worked" />
        <View style={styles.builderFieldGrid}>
          <View style={[styles.builderField, { backgroundColor: fitnessTheme.card, borderColor: fitnessTheme.cardBorder }]}>
            <Text style={[styles.builderFieldLabel, { color: fitnessTheme.textSecondary }]}>Primary</Text>
            <Text style={[styles.builderFieldValue, { color: fitnessTheme.text }]}>{primary}</Text>
          </View>
          <View style={[styles.builderField, { backgroundColor: fitnessTheme.card, borderColor: fitnessTheme.cardBorder }]}>
            <Text style={[styles.builderFieldLabel, { color: fitnessTheme.textSecondary }]}>Secondary</Text>
            <Text style={[styles.builderFieldValue, { color: fitnessTheme.text }]}>{secondary || "Stabilizers"}</Text>
          </View>
        </View>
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

      <Card>
        <SectionTitle title="Training Details" />
        <View style={styles.builderFieldGrid}>
          {[
            ["Equipment", exercise.equipment.join("/")],
            ["Location", location],
            ["Difficulty", titleCase(exercise.difficulty)],
            ["Goal", titleCase(exercise.category)],
          ].map(([label, value]) => (
            <View key={label} style={[styles.builderField, { backgroundColor: fitnessTheme.card, borderColor: fitnessTheme.cardBorder }]}>
              <Text style={[styles.builderFieldLabel, { color: fitnessTheme.textSecondary }]}>{label}</Text>
              <Text style={[styles.builderFieldValue, { color: fitnessTheme.text }]}>{value}</Text>
            </View>
          ))}
        </View>
      </Card>

      <ExerciseEducationCard items={content.regressions} title="Regressions" />
      <ExerciseEducationCard items={content.progressions} title="Progressions" />
      <ExerciseEducationCard items={content.safetyNotes} title="Safety Notes" />

      <Card>
        <View style={styles.builderActionStack}>
          <Pressable accessibilityRole="button" onPress={() => setToast(`${exercise.name} added to workout.`)} style={[styles.primaryButton, { backgroundColor: fitnessTheme.realm }]}>
            <Plus color="#FFFFFF" size={17} />
            <Text style={styles.primaryButtonText}>Add to Workout</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => setToast("AI check queued for your profile.")} style={[styles.secondaryButton, { borderColor: fitnessTheme.cardBorder }]}>
            <Sparkles color={fitnessTheme.realm} size={17} />
            <Text style={[styles.secondaryButtonText, { color: fitnessTheme.text }]}>Ask AI if this is right for me</Text>
          </Pressable>
        </View>
      </Card>

      {toast ? (
        <Pressable accessibilityRole="button" onPress={() => setToast(null)} style={[styles.toast, { backgroundColor: fitnessTheme.success }]}>
          <Text style={styles.toastText}>{toast}</Text>
        </Pressable>
      ) : null}
    </>
  );
}

function ExerciseEducationCard({ items, title }: { items: string[]; title: string }): JSX.Element {
  const { fitnessTheme } = useFitnessTheme();

  return (
    <Card>
      <SectionTitle title={title} />
      <View style={styles.educationList}>
        {items.map((item, index) => (
          <View key={item} style={styles.educationRow}>
            <View style={[styles.educationIndex, { backgroundColor: fitnessTheme.realmSoft }]}>
              <Text style={[styles.educationIndexText, { color: fitnessTheme.realm }]}>{index + 1}</Text>
            </View>
            <Text style={[styles.educationText, { color: fitnessTheme.textSecondary }]}>{item}</Text>
          </View>
        ))}
      </View>
    </Card>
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
    activityActiveMinutes: "Active",
    activityEnergy: "Energy",
    activitySteps: "Steps",
    builder: "Builder",
    exerciseDetail: "Exercise",
    exercises: "Exercises",
    focus: "Start",
    heatMap: "Heat Map",
    notifications: "Alerts",
    profile: "Profile",
    ranks: "Rank",
    rewards: "Rewards",
    share: "Plan",
    sports: "Sports",
    sportsLog: "Log Sport",
    vitalsHeartRate: "Heart",
    vitalsReadiness: "Readiness",
    vitalsSleep: "Sleep",
    workoutDetail: "Workout",
  };
  const subtitleByScreen: Partial<Record<FitnessRealmScreenId, string>> = {
    activityActiveMinutes: "Fitness-linked activity minutes",
    activityEnergy: "Workout and movement burn",
    activitySteps: "Daily movement trend",
    builder: "Plan workouts by body area",
    exerciseDetail: "Technique, targets and safety",
    exercises: "Browse movements and swaps",
    focus: "Workout session controls",
    heatMap: "Workload, pain and recovery",
    notifications: "Reminders and shared updates",
    profile: "Units, safety and body map settings",
    ranks: "Strength identity and XP",
    rewards: "Streaks, badges and goals",
    share: "Train with someone",
    sports: "Sessions, records and load",
    sportsLog: "Record a sport session",
    vitalsHeartRate: "Training heart-rate context",
    vitalsReadiness: "Recovery signal from vitals",
    vitalsSleep: "Sleep context for training",
    workoutDetail: "Exercises, targets and progress",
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
        return <ExerciseList showControls />;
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
        return <SimpleDetailScreen icon="shield" title="Rank" summary="Your current strength identity, XP history, next rank target and category breakdown." />;
      case "share":
        return <ShareScreenContent />;
      case "profile":
        return <SimpleDetailScreen icon="users" title="Profile" summary="Profile-scoped safety settings, units, body map preference, restrictions, equipment and sharing permissions." />;
      case "notifications":
        return <SimpleDetailScreen icon="bell" title="Notifications" summary="Workout reminders, shared-plan updates, missed streak warnings and safety follow-ups." />;
      case "freestyle":
        return <SimpleDetailScreen icon="play" title="Freestyle Log" summary="Log what you did, attach exercises, update heat-map load and write private notes afterwards." />;
      case "workoutDetail":
        return <><WorkoutCard workout={findWorkout()} /><ExerciseList exercises={EXERCISES.slice(0, 5)} /></>;
      case "activityActiveMinutes":
        return <SimpleDetailScreen icon="timer" title="Active" summary="Activity detail pulled into Fitness while remaining linked to the wider health and vitals model." />;
      case "activitySteps":
        return <SimpleDetailScreen icon="footprints" title="Steps" summary="Daily movement trend, goal progress and workout carryover." />;
      case "activityEnergy":
        return <SimpleDetailScreen icon="flame" title="Energy" summary="Estimated calories burned from workouts, movement and sport sessions." />;
      case "vitalsReadiness":
        return <SimpleDetailScreen icon="heart" title="Readiness" summary="A vitals-linked recovery signal based on sleep, recent load and heart-rate context." />;
      case "vitalsHeartRate":
        return <SimpleDetailScreen icon="heart" title="Heart" summary="Vitals-linked heart-rate detail, surfaced here for training context." />;
      case "vitalsSleep":
        return <SimpleDetailScreen icon="moon" title="Sleep" summary="Vitals-linked sleep detail used to tune AI plans and recovery suggestions." />;
      case "home":
      default:
        return <HomeScreenContent />;
    }
  }

  return (
    <ScreenFrame screen={screen} subtitle={subtitleByScreen[screen]} title={titleByScreen[screen]}>
      {renderContent()}
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  addButton: { alignItems: "center", borderRadius: 999, height: 34, justifyContent: "center", width: 34 },
  avatarRow: { flexDirection: "row", gap: 10, marginBottom: 14, marginTop: 12 },
  builderActionStack: { gap: 10, marginTop: 16 },
  builderField: { borderRadius: 16, borderWidth: 1, flex: 1, minHeight: 76, minWidth: "47%", padding: 12 },
  builderFieldGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 14 },
  builderFieldLabel: { fontSize: 11, fontWeight: "800", letterSpacing: 0, lineHeight: 14 },
  builderFieldValue: { fontSize: 14, fontWeight: "900", letterSpacing: 0, lineHeight: 18, marginTop: 5 },
  builderFooter: { flexDirection: "row", gap: 10, marginTop: 16 },
  builderStep: { alignItems: "center", flex: 1, gap: 6, minWidth: 0 },
  builderStepDot: { alignItems: "center", borderRadius: 999, borderWidth: 1, height: 30, justifyContent: "center", width: 30 },
  builderStepLabel: { fontSize: 10.5, fontWeight: "900", letterSpacing: 0, lineHeight: 13 },
  builderStepNumber: { fontSize: 12, fontWeight: "900", letterSpacing: 0 },
  builderStepper: { flexDirection: "row", gap: 8, marginTop: 16 },
  builderToggle: { alignItems: "center", borderRadius: 999, borderWidth: 1, flex: 1, minHeight: 42, justifyContent: "center", paddingHorizontal: 12 },
  builderToggleRow: { flexDirection: "row", gap: 10, marginTop: 16 },
  builderToggleText: { fontSize: 13, fontWeight: "900", letterSpacing: 0 },
  card: {
    borderRadius: 22,
    borderWidth: 1,
    elevation: 2,
    marginTop: 14,
    overflow: "hidden",
    padding: 16,
    shadowOffset: { height: 10, width: 0 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
  },
  cardHeaderCopy: { flex: 1, minWidth: 0 },
  cardHeaderRow: { alignItems: "center", flexDirection: "row", gap: 12, justifyContent: "space-between" },
  cardSubtitle: { fontSize: 13, fontWeight: "700", letterSpacing: 0, lineHeight: 18, marginTop: 4 },
  cardTitle: { fontSize: 18, fontWeight: "900", letterSpacing: 0, lineHeight: 23 },
  compactMapWrap: { alignSelf: "center", minHeight: 330, width: "78%" },
  detailHeroIcon: { alignItems: "center", alignSelf: "center", borderRadius: 26, height: 72, justifyContent: "center", marginBottom: 14, width: 72 },
  detailSummary: { fontSize: 14, fontWeight: "700", letterSpacing: 0, lineHeight: 20, textAlign: "center" },
  detailTitle: { fontSize: 26, fontWeight: "900", letterSpacing: 0, lineHeight: 31, marginBottom: 8, textAlign: "center" },
  educationIndex: { alignItems: "center", borderRadius: 999, height: 28, justifyContent: "center", width: 28 },
  educationIndexText: { fontSize: 12, fontWeight: "900", letterSpacing: 0 },
  educationList: { gap: 12, marginTop: 14 },
  educationRow: { alignItems: "flex-start", flexDirection: "row", gap: 10 },
  educationText: { flex: 1, fontSize: 14, fontWeight: "700", letterSpacing: 0, lineHeight: 20 },
  exerciseCard: { borderRadius: 22, borderWidth: 1, elevation: 3, gap: 12, overflow: "hidden", padding: 12, shadowOffset: { height: 10, width: 0 }, shadowOpacity: 0.1, shadowRadius: 18 },
  exerciseCardActions: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 14 },
  exerciseCardBody: { flex: 1, minWidth: 0 },
  exerciseList: { gap: 12, marginTop: 12 },
  exerciseMeta: { fontSize: 12, fontWeight: "700", letterSpacing: 0, lineHeight: 16, marginTop: 2 },
  exerciseMetaStrong: { fontSize: 12, fontWeight: "900", letterSpacing: 0, lineHeight: 16, marginTop: 4 },
  exerciseMoreButton: { alignItems: "center", borderRadius: 999, borderWidth: 1, height: 34, justifyContent: "center", width: 34 },
  exerciseName: { fontSize: 15, fontWeight: "900", letterSpacing: 0, lineHeight: 19 },
  exerciseRow: { alignItems: "center", borderRadius: 18, borderWidth: 1, flexDirection: "row", gap: 12, padding: 12 },
  exerciseHeroGlow: { backgroundColor: AI_ACCENT, borderRadius: 999, height: 180, opacity: 0.28, position: "absolute", right: -44, top: -44, width: 180 },
  exerciseHeroInitials: { color: "#FFFFFF", fontSize: 58, fontWeight: "900", letterSpacing: 0, lineHeight: 64 },
  exerciseHeroLabel: { color: "rgba(255,255,255,0.74)", fontSize: 11, fontWeight: "900", left: 18, letterSpacing: 0.8, position: "absolute", top: 16 },
  exerciseHeroPlay: { alignItems: "center", borderRadius: 999, bottom: 16, height: 58, justifyContent: "center", position: "absolute", right: 16, width: 58 },
  exerciseHeroVideo: { alignItems: "center", backgroundColor: "#090B16", borderRadius: 24, height: 240, justifyContent: "center", marginBottom: 18, overflow: "hidden" },
  exerciseTab: { alignItems: "center", borderRadius: 999, marginRight: 8, minHeight: 34, justifyContent: "center", paddingHorizontal: 13 },
  exerciseTabText: { fontSize: 12, fontWeight: "900", letterSpacing: 0 },
  exerciseTabs: { marginHorizontal: -16, marginTop: 16, paddingHorizontal: 16 },
  exerciseThumb: { alignItems: "center", borderRadius: 14, height: 54, justifyContent: "center", width: 54 },
  exerciseThumbText: { fontSize: 16, fontWeight: "900", letterSpacing: 0 },
  exerciseVideo: { alignItems: "center", borderRadius: 20, height: 190, justifyContent: "center", marginBottom: 16 },
  exerciseVideoPlay: { alignItems: "center", borderRadius: 999, bottom: 10, height: 38, justifyContent: "center", position: "absolute", right: 10, width: 38 },
  exerciseVideoThumb: { alignItems: "center", borderRadius: 20, height: 148, justifyContent: "center", overflow: "hidden", position: "relative", width: "100%" },
  exerciseVideoThumbText: { fontSize: 38, fontWeight: "900", letterSpacing: 0 },
  exerciseVideoText: { fontSize: 42, fontWeight: "900", letterSpacing: 0 },
  filterScroll: { marginTop: 12 },
  featureCard: { elevation: 4, shadowOffset: { height: 14, width: 0 }, shadowOpacity: 0.16, shadowRadius: 24 },
  flexOne: { flex: 1, minWidth: 0 },
  focusControls: { flexDirection: "row", gap: 10, justifyContent: "center", marginTop: 18 },
  focusTimer: { fontSize: 58, fontWeight: "900", letterSpacing: 0, lineHeight: 64, textAlign: "center" },
  frame: { flex: 1 },
  heroActions: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 16 },
  heroDescription: { color: "rgba(255,255,255,0.78)", fontSize: 14, fontWeight: "700", letterSpacing: 0, lineHeight: 20, marginTop: 8 },
  heroFigure: { bottom: 18, position: "absolute", right: 18 },
  heroFigureLine: { alignSelf: "flex-end", backgroundColor: "rgba(255,255,255,0.24)", borderRadius: 999, height: 8, marginTop: 8, width: 76 },
  heroFigureLineWide: { alignSelf: "flex-end", backgroundColor: "rgba(255,255,255,0.36)", borderRadius: 999, height: 9, marginTop: 12, width: 116 },
  heroFigureRing: { alignItems: "center", backgroundColor: "rgba(255,255,255,0.13)", borderColor: "rgba(255,255,255,0.28)", borderRadius: 34, borderWidth: 1, height: 92, justifyContent: "center", width: 92 },
  heroIconButton: { alignItems: "center", backgroundColor: "rgba(255,255,255,0.12)", borderColor: "rgba(255,255,255,0.22)", borderRadius: 999, borderWidth: 1, flexBasis: "100%", flexDirection: "row", gap: 8, justifyContent: "center", minHeight: 44, paddingHorizontal: 14 },
  heroIconButtonText: { color: "#FFFFFF", fontSize: 14, fontWeight: "900", letterSpacing: 0 },
  heroImageBase: { backgroundColor: "#121421", bottom: 0, left: 0, position: "absolute", right: 0, top: 0 },
  heroImageBlue: { backgroundColor: VITALS_ACCENT, borderRadius: 999, bottom: -46, height: 148, opacity: 0.2, position: "absolute", right: 78, width: 148 },
  heroImageOrange: { backgroundColor: TRAINING_ACCENT, borderRadius: 999, height: 166, opacity: 0.28, position: "absolute", right: -50, top: 12, width: 166 },
  heroImagePurple: { backgroundColor: AI_ACCENT, borderRadius: 999, height: 210, left: -70, opacity: 0.38, position: "absolute", top: -64, width: 210 },
  heroImageScrim: { backgroundColor: "rgba(5,7,17,0.38)", bottom: 0, left: 0, position: "absolute", right: 0, top: 0 },
  heroImageStage: { borderRadius: 24, minHeight: 278, overflow: "hidden", position: "relative" },
  heroLabel: { color: "rgba(255,255,255,0.72)", fontSize: 11, fontWeight: "900", letterSpacing: 0.8, lineHeight: 13 },
  heroMenuButton: { alignItems: "center", backgroundColor: "rgba(255,255,255,0.14)", borderRadius: 999, height: 38, justifyContent: "center", position: "absolute", right: 14, top: 14, width: 38 },
  heroOverlayCopy: { bottom: 18, left: 18, maxWidth: "72%", position: "absolute" },
  heroPill: { alignItems: "center", borderRadius: 999, borderWidth: 1, flexDirection: "row", gap: 6, minHeight: 31, paddingHorizontal: 10 },
  heroPillDot: { borderRadius: 999, height: 7, width: 7 },
  heroPillRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 14 },
  heroPillText: { color: "#FFFFFF", fontSize: 12, fontWeight: "900", letterSpacing: 0 },
  heroSecondaryButton: { alignItems: "center", backgroundColor: "rgba(255,255,255,0.14)", borderColor: "rgba(255,255,255,0.24)", borderRadius: 999, borderWidth: 1, flex: 1, flexDirection: "row", gap: 8, justifyContent: "center", minHeight: 46, minWidth: 126, paddingHorizontal: 14 },
  heroSecondaryButtonText: { color: "#FFFFFF", fontSize: 14, fontWeight: "900", letterSpacing: 0 },
  heroTitle: { color: "#FFFFFF", fontSize: 34, fontWeight: "900", letterSpacing: 0, lineHeight: 38, marginTop: 6 },
  heatMapActions: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 16 },
  heatMapFeatureCard: { borderColor: "rgba(69,184,255,0.24)" },
  horizontalScroll: { marginHorizontal: -16, paddingHorizontal: 16 },
  hurtsButton: { alignItems: "center", borderRadius: 999, borderWidth: 1, marginTop: 14, minHeight: 42, justifyContent: "center" },
  hurtsButtonText: { fontSize: 14, fontWeight: "900", letterSpacing: 0 },
  inlineButton: { alignItems: "center", alignSelf: "flex-start", borderRadius: 999, borderWidth: 1, flexDirection: "row", gap: 7, minHeight: 38, paddingHorizontal: 13 },
  inlineButtonText: { fontSize: 13, fontWeight: "900", letterSpacing: 0 },
  input: { borderRadius: 16, borderWidth: 1, fontSize: 16, fontWeight: "800", letterSpacing: 0, minHeight: 48, paddingHorizontal: 14 },
  largeMapWrap: { alignSelf: "center", minHeight: 430, width: "84%" },
  legendRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
  libraryResultText: { fontSize: 12, fontWeight: "800", letterSpacing: 0, lineHeight: 16, marginTop: 12 },
  mapWrap: { alignSelf: "center", minHeight: 320, width: "72%" },
  mapMiniToggle: { borderRadius: 999, borderWidth: 1, borderColor: "rgba(139,144,158,0.22)", flexDirection: "row", gap: 3, padding: 3 },
  mapMiniToggleItem: { alignItems: "center", borderRadius: 999, minHeight: 28, justifyContent: "center", paddingHorizontal: 9 },
  mapMiniToggleText: { fontSize: 11, fontWeight: "900", letterSpacing: 0 },
  metricIcon: { alignItems: "center", borderRadius: 999, height: 34, justifyContent: "center", width: 34 },
  metricLabel: { flex: 1, fontSize: 14, fontWeight: "800", letterSpacing: 0 },
  metricRow: { alignItems: "center", flexDirection: "row", gap: 10, minHeight: 48 },
  metricValue: { fontSize: 13, fontWeight: "900", letterSpacing: 0 },
  moreDescription: { fontSize: 13, fontWeight: "700", letterSpacing: 0, lineHeight: 18, marginTop: 3 },
  moreTitle: { fontSize: 16, fontWeight: "900", letterSpacing: 0, lineHeight: 20 },
  muscleDetailCell: { borderRadius: 16, borderWidth: 1, flex: 1, minHeight: 74, minWidth: "31%", padding: 10 },
  muscleDetailGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  muscleDetailLabel: { fontSize: 11, fontWeight: "800", letterSpacing: 0, lineHeight: 14 },
  muscleDetailValue: { fontSize: 14, fontWeight: "900", letterSpacing: 0, lineHeight: 18, marginTop: 5 },
  personAvatar: { alignItems: "center", borderRadius: 999, borderWidth: 1, height: 44, justifyContent: "center", width: 44 },
  personAvatarText: { fontSize: 13, fontWeight: "900", letterSpacing: 0 },
  pressed: { opacity: 0.72, transform: [{ scale: 0.99 }] },
  primaryButton: { alignItems: "center", borderRadius: 999, flex: 1, flexDirection: "row", gap: 8, justifyContent: "center", minHeight: 46, minWidth: 150, paddingHorizontal: 14 },
  primaryButtonText: { color: "#FFFFFF", fontSize: 14, fontWeight: "900", letterSpacing: 0 },
  primaryNav: { borderRadius: 999, borderWidth: 1, flexDirection: "row", gap: 4, marginTop: 8, padding: 4 },
  primaryNavItem: { alignItems: "center", borderRadius: 999, flex: 1, minHeight: 32, justifyContent: "center" },
  primaryNavText: { fontSize: 11, fontWeight: "900", letterSpacing: 0 },
  privacyText: { fontSize: 14, fontWeight: "700", letterSpacing: 0, lineHeight: 20 },
  progressFill: { borderRadius: 999, height: "100%" },
  progressTrack: { borderRadius: 999, height: 9, marginTop: 14, overflow: "hidden", width: "100%" },
  quickAction: { borderRadius: 20, borderWidth: 1, elevation: 3, marginRight: 10, minHeight: 126, padding: 12, shadowOffset: { height: 10, width: 0 }, shadowOpacity: 0.12, shadowRadius: 16, width: 124 },
  quickActionIcon: { alignItems: "center", borderRadius: 15, height: 42, justifyContent: "center", marginBottom: 10, width: 42 },
  quickActionText: { fontSize: 11.5, fontWeight: "700", letterSpacing: 0, lineHeight: 16, marginTop: 4 },
  quickActionTitle: { fontSize: 14, fontWeight: "900", letterSpacing: 0, lineHeight: 18 },
  rankBadge: { alignItems: "center", borderRadius: 18, height: 50, justifyContent: "center", width: 50 },
  rankBadgeText: { fontSize: 24, fontWeight: "900", letterSpacing: 0 },
  rankLarge: { color: "#FFD54A", fontSize: 72, fontWeight: "900", letterSpacing: 0, lineHeight: 78 },
  rankPanel: { alignItems: "center", gap: 8, justifyContent: "center", minHeight: 170 },
  rewardStats: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
  reviewLabel: { fontSize: 12, fontWeight: "800", letterSpacing: 0, lineHeight: 16, width: 96 },
  reviewList: { gap: 12, marginTop: 14 },
  reviewRow: { alignItems: "flex-start", flexDirection: "row", gap: 12 },
  reviewValue: { flex: 1, fontSize: 14, fontWeight: "900", letterSpacing: 0, lineHeight: 19 },
  scrollContent: { paddingHorizontal: 16, paddingTop: 12 },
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
  sheetActionButton: { flex: 0, marginTop: 16 },
  sportRecord: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginVertical: 14 },
  statusDot: { borderRadius: 999, height: 7, marginBottom: 8, width: 7 },
  statusItem: { borderRadius: 18, borderWidth: 1, elevation: 3, flex: 1, minHeight: 88, minWidth: 0, padding: 11, shadowOffset: { height: 10, width: 0 }, shadowOpacity: 0.1, shadowRadius: 16 },
  statusLabel: { fontSize: 10.5, fontWeight: "800", letterSpacing: 0, lineHeight: 13 },
  statusStrip: { flexDirection: "row", gap: 8, marginTop: 2 },
  statusValue: { fontSize: 17, fontWeight: "900", letterSpacing: 0, lineHeight: 21 },
  tag: { borderRadius: 999, borderWidth: 1, minHeight: 27, justifyContent: "center", paddingHorizontal: 10 },
  tagRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
  tagRowTight: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 7 },
  tagText: { fontSize: 11.5, fontWeight: "900", letterSpacing: 0, textTransform: "capitalize" },
  toast: { alignItems: "center", borderRadius: 18, elevation: 8, marginHorizontal: 18, marginTop: 14, minHeight: 46, justifyContent: "center", paddingHorizontal: 16, shadowOffset: { height: 10, width: 0 }, shadowOpacity: 0.2, shadowRadius: 18 },
  toastText: { color: "#FFFFFF", fontSize: 14, fontWeight: "900", letterSpacing: 0 },
  trainingHero: { backgroundColor: "#090B16", borderColor: "rgba(255,255,255,0.12)", borderRadius: 28, borderWidth: 1, elevation: 12, marginTop: 14, overflow: "hidden", padding: 12, shadowOffset: { height: 18, width: 0 }, shadowOpacity: 0.38, shadowRadius: 30 },
  dateDay: { fontSize: 11, fontWeight: "900", letterSpacing: 0, lineHeight: 14 },
  dateNumber: { fontSize: 20, fontWeight: "900", letterSpacing: 0, lineHeight: 25, marginTop: 2 },
  dateState: { fontSize: 10, fontWeight: "800", letterSpacing: 0, lineHeight: 13, marginTop: 4, textTransform: "capitalize" },
  dateStateDot: { borderRadius: 999, height: 6, marginTop: 8, width: 24 },
  dateStripScroll: { marginHorizontal: -16, marginTop: 14, paddingHorizontal: 16 },
  dateTile: { alignItems: "center", borderRadius: 18, borderWidth: 1, elevation: 2, marginRight: 9, minHeight: 92, paddingHorizontal: 12, paddingVertical: 10, shadowOffset: { height: 8, width: 0 }, shadowOpacity: 0.1, shadowRadius: 14, width: 72 },
  dayChip: { alignItems: "center", borderRadius: 999, borderWidth: 1, height: 42, justifyContent: "center", width: 48 },
  dayChipText: { fontSize: 12, fontWeight: "900", letterSpacing: 0 },
  dayPickerRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 },
});
