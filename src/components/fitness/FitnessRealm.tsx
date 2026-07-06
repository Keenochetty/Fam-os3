import type { JSX, ReactNode } from "react";
import { useMemo, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter, type Href } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Activity,
  Bell,
  Check,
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
import Svg, { Circle } from "react-native-svg";

import { CalendarDayCell } from "@/components/calendar/CalendarDayCell";
import type { CalendarDayState } from "@/components/calendar/calendarTypes";
import { PageShell } from "@/components/PageShell";
import { FitnessMuscleMap } from "@/components/fitness/FitnessMuscleMap";
import {
  EXERCISES,
  FITNESS_PROFILE,
  FITNESS_WORKOUTS,
  MUSCLE_INTENSITIES,
  RECENT_PEOPLE,
  REWARD_PROGRESS,
  SPORT_JOURNEY,
  TODAY_METRICS,
  WORKOUT_FILTERS,
  findExercise,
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
import { useAppTheme } from "@/lib/theme";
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
  | "onboarding"
  | "programDetail"
  | "resources"
  | "sports"
  | "sportsLog"
  | "summary"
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

type SheetState = "start" | "hero" | "share" | "pain" | "replace" | null;
type BuilderStage = "target" | "exercises" | "schedule" | "review";
type FitnessDayStatus = "completed" | "recovery" | "planned" | "empty" | "today" | "sport" | "rest" | "missed";

type DailyPlanItem = {
  completed?: boolean;
  exerciseId: string;
  meta: string;
  muscles: string;
  prescription: string;
  title: string;
};

type FitnessHomeDay = {
  date: Date;
  insight: string;
  insightAction: string;
  insightRoute: FitnessRoute;
  key: string;
  label: string;
  planItems: DailyPlanItem[];
  recoveryAction: string;
  recoveryLabel: string;
  ringCurrent: number;
  ringGoal: number;
  ringLabel: string;
  ringPercent: number;
  status: FitnessDayStatus;
  statusLabel: string;
  trainingAction: string;
  trainingLabel: string;
};

type ResourcePreviewItem = {
  duration: string;
  route: FitnessRoute;
  tags: string;
  title: string;
  thumbnail: string;
};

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
const SMART_ACCENT = "#6C4CFF";
const READINESS_ACCENT = "#39D98A";
const VITALS_ACCENT = "#45B8FF";
const REWARD_ACCENT = "#FFD54A";

const START_SHEET_ACTIONS: FitnessAction[] = [
  { description: "Build your own session", icon: "dumbbell", route: "/health/fitness/builder", title: "Manual Workout" },
  { description: "Log what you already did", icon: "play", route: "/health/fitness/freestyle", title: "Freestyle Log" },
  { description: "Match, practice or activity", icon: "trophy", route: "/health/fitness/sports-log", title: "Log Sport" },
  { description: "Start a timer or rounds", icon: "timer", route: "/health/fitness/focus", title: "Focus Timer" },
  { description: "Find exercises and form guides", icon: "search", route: "/health/fitness/exercises", title: "Exercise Library" },
];

const SHARE_SHEET_ACTIONS: FitnessAction[] = [
  { description: "Share the current plan with privacy controls", icon: "users", route: "/health/fitness/share", title: "Share Program" },
  { description: "Schedule a shared workout", icon: "timer", route: "/health/fitness/share", title: "Schedule Together" },
  { description: "Send a challenge to someone", icon: "trophy", route: "/health/fitness/share", title: "Send Challenge" },
];

const REPLACE_SHEET_ACTIONS: FitnessAction[] = [
  { description: "Find a safer or better matched swap", icon: "search", route: "/health/fitness/exercises", title: "Replace Exercise" },
  { description: "Open the builder with today's targets", icon: "dumbbell", route: "/health/fitness/builder", title: "Edit Plan" },
  { description: "Use your safety profile and equipment filters", icon: "shield", route: "/health/fitness/exercises", title: "Find Safer Swap" },
];

const RESOURCES_PREVIEW: ResourcePreviewItem[] = [
  { duration: "4 min", route: "/health/fitness/more", tags: "Video | Strength", thumbnail: "BP", title: "Bench Press Form Guide" },
  { duration: "33:50", route: "/health/fitness/more", tags: "Mobility | Full body", thumbnail: "SR", title: "Stretch & Recover" },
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
  { color: SMART_ACCENT, label: "Selected" },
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

function pad(value: number): string {
  return value.toString().padStart(2, "0");
}

function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function startOfFitnessWeek(date: Date): Date {
  const day = date.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  const start = addDays(date, mondayOffset);
  start.setHours(0, 0, 0, 0);
  return start;
}

function formatSelectedDay(date: Date): string {
  return date.toLocaleDateString("en-US", { day: "numeric", month: "short", weekday: "long" });
}

function getRelativeDayLabel(date: Date, today: Date): string {
  const selected = new Date(date);
  const baseline = new Date(today);
  selected.setHours(0, 0, 0, 0);
  baseline.setHours(0, 0, 0, 0);
  const diff = Math.round((selected.getTime() - baseline.getTime()) / 86400000);

  if (diff === 0) {
    return "Today";
  }

  if (diff === 1) {
    return "Tomorrow";
  }

  if (diff === -1) {
    return "Yesterday";
  }

  return diff < 0 ? "Completed" : "Planned";
}

function getStatusAccent(status: FitnessDayStatus): string {
  switch (status) {
    case "completed":
      return READINESS_ACCENT;
    case "recovery":
    case "rest":
      return VITALS_ACCENT;
    case "sport":
      return REWARD_ACCENT;
    case "missed":
      return "#FF4C4C";
    case "today":
    case "planned":
      return TRAINING_ACCENT;
    case "empty":
    default:
      return "#8B909E";
  }
}

function getStatusDotLabel(status: FitnessDayStatus): string {
  switch (status) {
    case "completed":
      return "Completed workout";
    case "recovery":
      return "Recovery day";
    case "planned":
      return "Workout planned";
    case "sport":
      return "Sport day";
    case "rest":
      return "Rest day";
    case "missed":
      return "Missed day";
    case "today":
      return "Today selected";
    case "empty":
    default:
      return "No workout planned";
  }
}

function createPlanItems(status: FitnessDayStatus): DailyPlanItem[] {
  const completed = status === "completed";

  if (status === "empty" || status === "missed") {
    return [];
  }

  if (status === "recovery" || status === "rest") {
    return [
      {
        completed,
        exerciseId: "ex_hip_mobility",
        meta: "Mobility | Full body",
        muscles: "Hips | Glutes | Lower back",
        prescription: "12 min flow | gentle",
        title: "Hip Mobility Flow",
      },
      {
        completed,
        exerciseId: "ex_dead_bug",
        meta: "Recovery | Core",
        muscles: "Abs | Hip flexors",
        prescription: "3 sets | 8 reps each side",
        title: "Dead Bug",
      },
    ];
  }

  if (status === "sport") {
    return [
      {
        completed,
        exerciseId: "ex_treadmill_run",
        meta: "Sport | Conditioning",
        muscles: "Calves | Quads | Hamstrings",
        prescription: "45 min soccer | RPE 7",
        title: "Soccer Conditioning",
      },
    ];
  }

  return [
    {
      completed,
      exerciseId: "ex_push_up",
      meta: "Home | Strength",
      muscles: "Chest | Triceps | Shoulders",
      prescription: "4 sets | 8-10 reps",
      title: "Push-up",
    },
    {
      completed,
      exerciseId: "ex_band_row",
      meta: "Band | Posture",
      muscles: "Upper back | Biceps",
      prescription: "4 sets | 10 reps",
      title: "Band Row",
    },
    {
      completed,
      exerciseId: "ex_plank",
      meta: "Core | No equipment",
      muscles: "Abs | Obliques | Shoulders",
      prescription: "3 rounds | 45 sec",
      title: "Plank",
    },
  ];
}

function buildFitnessHomeDay(date: Date, index: number, today: Date): FitnessHomeDay {
  const baseStatuses: FitnessDayStatus[] = ["completed", "recovery", "sport", "empty", "missed", "planned", "rest"];
  const isToday = toDateKey(date) === toDateKey(today);
  const status = isToday ? "today" : baseStatuses[index] ?? "empty";
  const relation = getRelativeDayLabel(date, today);
  const empty = status === "empty" || status === "missed";
  const recovery = status === "recovery" || status === "rest";
  const sport = status === "sport";
  const completed = status === "completed";
  const planItems = createPlanItems(status);

  return {
    date,
    insight: empty
      ? "This day is open. Build a 30-minute plan, log sport, or keep it clear for recovery."
      : recovery
        ? "Recovery markers are lower than usual. Mobility and light core work are the best fit."
        : sport
          ? "Sport load counts toward your week. Legs are active, so balance with recovery after."
          : "Legs are loaded from yesterday. Core and shoulders need attention today.",
    insightAction: empty ? "Plan this day" : recovery ? "Start recovery" : sport ? "Log sport" : "Find balanced workout",
    insightRoute: empty ? "/health/fitness/builder" : recovery ? "/health/fitness/focus" : sport ? "/health/fitness/sports-log" : "/health/fitness/exercises",
    key: toDateKey(date),
    label: relation,
    planItems,
    recoveryAction: recovery ? "Start mobility" : "Review",
    recoveryLabel: recovery ? "Recovery Score" : "Today's Vitals",
    ringCurrent: completed ? 500 : recovery ? 220 : empty ? 0 : sport ? 410 : 340,
    ringGoal: status === "rest" ? 300 : 500,
    ringLabel: completed ? "Completed Effort" : recovery ? "Recovery Balance" : empty ? "Planned Load" : sport ? "Sport Load" : "Weekly Load",
    ringPercent: completed ? 1 : recovery ? 0.44 : empty ? 0 : sport ? 0.82 : 0.68,
    status,
    statusLabel: getStatusDotLabel(status),
    trainingAction: empty ? "Create plan" : completed ? "View log" : "Daily plan",
    trainingLabel: empty ? "No Workout Planned" : completed ? "Workout Complete" : "Today's Training",
  };
}

function createFitnessHomeDays(today: Date): FitnessHomeDay[] {
  const start = startOfFitnessWeek(today);

  return Array.from({ length: 7 }, (_, index) => buildFitnessHomeDay(addDays(start, index), index, today));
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
      : ["Choose an easier variation for kids or beginners.", "Use adaptive support when balance is limited.", "Avoid painful ranges.", "Ask a qualified coach or clinician if symptoms are unusual."],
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
  const [sheet, setSheet] = useState<SheetState>(null);

  function navigate(route: FitnessRoute): void {
    tap();
    router.push(route as Href);
  }

  const bottomPadding = Math.max(insets.bottom, 12) + 248;
  const navBottom = Math.max(insets.bottom, 12) + 92;

  return (
    <PageShell subtitle={subtitle ?? "Training, movement and recovery"} title={title ?? "Fitness"}>
      <View style={[styles.frame, { backgroundColor: fitnessTheme.background }]}>
        <ScrollView
          contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPadding }]}
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
        <FitnessBottomNav activeScreen={screen} bottom={navBottom} onNavigate={navigate} onStart={() => setSheet("start")} />
        <FitnessBottomSheet sheet={sheet} onClose={() => setSheet(null)} />
      </View>
    </PageShell>
  );
}

function isFitnessTabActive(activeScreen: FitnessRealmScreenId, tabScreen: FitnessRealmScreenId): boolean {
  if (tabScreen === "home") {
    return activeScreen === "home";
  }

  if (tabScreen === "workouts") {
    return ["workouts", "workoutDetail", "programDetail", "exercises", "exerciseDetail", "builder"].includes(activeScreen);
  }

  if (tabScreen === "focus") {
    return ["focus", "freestyle", "sportsLog"].includes(activeScreen);
  }

  if (tabScreen === "progress") {
    return [
      "progress",
      "summary",
      "ranks",
      "rewards",
      "activityActiveMinutes",
      "activitySteps",
      "activityEnergy",
      "vitalsReadiness",
      "vitalsHeartRate",
      "vitalsSleep",
    ].includes(activeScreen);
  }

  return ["more", "heatMap", "resources", "sports", "share", "profile", "onboarding", "notifications"].includes(activeScreen);
}

function FitnessBottomNav({
  activeScreen,
  bottom,
  onNavigate,
  onStart,
}: {
  activeScreen: FitnessRealmScreenId;
  bottom: number;
  onNavigate: (route: FitnessRoute) => void;
  onStart: () => void;
}): JSX.Element {
  const { fitnessTheme } = useFitnessTheme();

  return (
    <View pointerEvents="box-none" style={[styles.fitnessBottomNavWrap, { bottom }]}>
      <View style={[styles.fitnessBottomNavTray, { backgroundColor: fitnessTheme.elevated, shadowColor: "#000000" }]}>
        <View style={[styles.fitnessBottomNav, { backgroundColor: fitnessTheme.surface, borderColor: fitnessTheme.cardBorder }]}>
      {PRIMARY_TABS.map((tab) => {
        const active = isFitnessTabActive(activeScreen, tab.screen);
        const isStart = tab.screen === "focus";
        const Icon = isStart ? Play : tab.screen === "workouts" ? Dumbbell : tab.screen === "progress" ? Activity : tab.screen === "more" ? MoreHorizontal : Flame;

        return (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            key={tab.label}
            onPress={() => {
              if (isStart) {
                tap();
                onStart();
                return;
              }

              onNavigate(tab.route);
            }}
            style={[
              styles.fitnessBottomNavItem,
              isStart && styles.fitnessBottomNavStart,
              active && { backgroundColor: isStart ? TRAINING_ACCENT : fitnessTheme.realm },
            ]}
          >
            <Icon color={active ? "#FFFFFF" : fitnessTheme.textSecondary} size={isStart ? 20 : 17} />
            <Text style={[styles.fitnessBottomNavText, { color: active ? "#FFFFFF" : fitnessTheme.textSecondary }]}>{tab.label}</Text>
          </Pressable>
        );
      })}
        </View>
      </View>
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

function FitnessDateStrip({
  days,
  onSelect,
  selectedKey,
  todayKey,
}: {
  days: FitnessHomeDay[];
  onSelect: (dayKey: string) => void;
  selectedKey: string;
  todayKey: string;
}): JSX.Element {
  const { theme } = useAppTheme();

  return (
    <View style={[styles.fitnessDatePanel, { backgroundColor: theme.calendar.calendarSurface, borderColor: theme.calendar.calendarBorder }]}>
      <View style={styles.fitnessWeekdayRow}>
        {days.map((day) => (
          <Text key={`label-${day.key}`} style={[styles.fitnessWeekdayText, { color: theme.calendar.textSecondary }]}>
            {day.date.toLocaleDateString("en-US", { weekday: "short" })}
          </Text>
        ))}
      </View>
      <View style={styles.fitnessDateGrid}>
        {days.map((day) => {
          const accent = getStatusAccent(day.status);
          const state: CalendarDayState = {
            eventDots: day.status === "empty" ? [] : [{ color: accent, id: `${day.key}-${day.status}`, label: getStatusDotLabel(day.status) }],
            halo: day.status === "today" ? { color: TRAINING_ACCENT, label: "Today", strength: "primary" } : undefined,
            isDisabled: false,
            isOutsideMonth: false,
            isSelected: selectedKey === day.key,
            isToday: todayKey === day.key,
          };

          return (
            <CalendarDayCell
              compact
              dateLabel={`${day.date.toLocaleDateString("en-US", { weekday: "long" })}, ${getStatusDotLabel(day.status)}`}
              dayNumber={day.date.getDate()}
              key={day.key}
              onLongPress={() => onSelect(day.key)}
              onPress={() => onSelect(day.key)}
              state={state}
              theme={theme.calendar}
            />
          );
        })}
      </View>
    </View>
  );
}

function SelectedDayLabel({ day }: { day: FitnessHomeDay }): JSX.Element {
  const { fitnessTheme } = useFitnessTheme();

  return (
    <View style={styles.selectedDayRow}>
      <View>
        <Text style={[styles.selectedDayDate, { color: fitnessTheme.text }]}>{formatSelectedDay(day.date)}</Text>
        <Text style={[styles.selectedDayStatus, { color: getStatusAccent(day.status) }]}>{day.label}</Text>
      </View>
      <Tag color={getStatusAccent(day.status)}>{day.statusLabel}</Tag>
    </View>
  );
}

function StackedSnapshotCard({
  action,
  accent,
  icon,
  label,
  onPress,
  value,
}: {
  action: string;
  accent: string;
  icon: FitnessIconKey;
  label: string;
  onPress: () => void;
  value: string;
}): JSX.Element {
  const { fitnessTheme } = useFitnessTheme();

  return (
    <Pressable
      accessibilityLabel={`${label}: ${value}. ${action}`}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.snapshotCard, { backgroundColor: fitnessTheme.card, borderColor: fitnessTheme.cardBorder, shadowColor: `${accent}44` }, pressed && styles.pressed]}
    >
      <View style={styles.snapshotTop}>
        <View style={[styles.snapshotIcon, { backgroundColor: `${accent}22` }]}>
          <FitnessIcon color={accent} name={icon} />
        </View>
        <Text numberOfLines={1} style={[styles.snapshotLabel, { color: fitnessTheme.textSecondary }]}>{label}</Text>
        <Text numberOfLines={1} style={[styles.snapshotValue, { color: fitnessTheme.text }]}>{value}</Text>
      </View>
      <View style={[styles.snapshotAction, { backgroundColor: accent }]}>
        <Text numberOfLines={1} style={styles.snapshotActionText}>{action}</Text>
        <ChevronRight color="#FFFFFF" size={17} />
      </View>
    </Pressable>
  );
}

function SnapshotRow({ day, onShare }: { day: FitnessHomeDay; onShare: () => void }): JSX.Element {
  const router = useRouter();

  return (
    <View style={styles.snapshotRow}>
      <StackedSnapshotCard
        accent={TRAINING_ACCENT}
        action={day.trainingAction}
        icon="flame"
        label={day.trainingLabel}
        onPress={() => {
          tap();
          router.push((day.planItems.length ? "/health/fitness/workout-detail" : "/health/fitness/builder") as Href);
        }}
        value={day.planItems.length ? `${day.planItems.length} moves` : "Open day"}
      />
      <StackedSnapshotCard
        accent={day.status === "sport" ? REWARD_ACCENT : VITALS_ACCENT}
        action={day.status === "sport" ? "Plan with someone" : day.recoveryAction}
        icon={day.status === "sport" ? "users" : "heart"}
        label={day.recoveryLabel}
        onPress={() => {
          tap();
          if (day.status === "sport") {
            onShare();
            return;
          }
          router.push("/health/fitness/vitals-readiness" as Href);
        }}
        value={day.status === "sport" ? "Shared ready" : "Good"}
      />
    </View>
  );
}

function FitnessRingModule({ day }: { day: FitnessHomeDay }): JSX.Element {
  const router = useRouter();
  const { fitnessTheme } = useFitnessTheme();
  const size = 154;
  const strokeWidth = 13;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.max(0, Math.min(1, day.ringPercent));
  const accent = getStatusAccent(day.status);

  return (
    <Card onPress={() => router.push("/health/fitness/progress" as Href)} style={styles.ringModuleCard}>
      <View style={styles.ringModuleContent}>
        <View style={styles.ringStage}>
          <Svg height={size} width={size}>
            <Circle cx={size / 2} cy={size / 2} fill="transparent" r={radius} stroke={fitnessTheme.elevated} strokeWidth={strokeWidth} />
            <Circle
              cx={size / 2}
              cy={size / 2}
              fill="transparent"
              r={radius}
              rotation="-90"
              origin={`${size / 2}, ${size / 2}`}
              stroke={accent}
              strokeDasharray={`${circumference} ${circumference}`}
              strokeDashoffset={circumference * (1 - progress)}
              strokeLinecap="round"
              strokeWidth={strokeWidth}
            />
          </Svg>
          <View pointerEvents="none" style={styles.ringCenter}>
            <Text style={[styles.ringPercent, { color: fitnessTheme.text }]}>{Math.round(progress * 100)}%</Text>
            <Text style={[styles.ringLabel, { color: fitnessTheme.textSecondary }]}>{day.ringLabel}</Text>
          </View>
        </View>
        <View style={styles.ringStats}>
          <Text style={[styles.ringTitle, { color: fitnessTheme.text }]}>{day.ringLabel}</Text>
          <Text style={[styles.ringMeta, { color: fitnessTheme.textSecondary }]}>{day.ringCurrent} / {day.ringGoal} load</Text>
          <View style={styles.ringStatGrid}>
            <MiniStat color={REWARD_ACCENT} label="Strength Rank" value="C" />
            <MiniStat color={TRAINING_ACCENT} label="Total Time" value={day.planItems.length ? "1h 30m" : "0m"} />
            <MiniStat color={SMART_ACCENT} label="Avg RPE" value={day.planItems.length ? "7" : "-"} />
            <MiniStat color={READINESS_ACCENT} label="Calories" value={day.planItems.length ? "1,240" : "-"} />
          </View>
        </View>
      </View>
    </Card>
  );
}

function MiniStat({ color, label, value }: { color: string; label: string; value: string }): JSX.Element {
  const { fitnessTheme } = useFitnessTheme();

  return (
    <View style={[styles.miniStat, { backgroundColor: `${color}18`, borderColor: `${color}33` }]}>
      <Text numberOfLines={1} style={[styles.miniStatLabel, { color: fitnessTheme.textSecondary }]}>{label}</Text>
      <Text numberOfLines={1} style={[styles.miniStatValue, { color }]}>{value}</Text>
    </View>
  );
}

function DailyPlanList({
  day,
  onReplace,
  onToast,
}: {
  day: FitnessHomeDay;
  onReplace: () => void;
  onToast: (message: string) => void;
}): JSX.Element {
  const router = useRouter();
  const { fitnessTheme } = useFitnessTheme();

  if (day.planItems.length === 0) {
    return (
      <Card>
        <SectionTitle title={day.label === "Today" ? "Today's Plan" : "Selected Day Plan"} />
        <View style={styles.emptyPlanState}>
          <Text style={[styles.emptyPlanTitle, { color: fitnessTheme.text }]}>No workout planned</Text>
          <Text style={[styles.emptyPlanText, { color: fitnessTheme.textSecondary }]}>Create a plan, freestyle, or log sport for this day.</Text>
          <View style={styles.emptyPlanActions}>
            <Pressable accessibilityRole="button" onPress={() => router.push("/health/fitness/builder" as Href)} style={[styles.primaryButton, { backgroundColor: TRAINING_ACCENT }]}>
              <Plus color="#FFFFFF" size={17} />
              <Text style={styles.primaryButtonText}>Create Plan</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => router.push("/health/fitness/freestyle" as Href)} style={[styles.secondaryButton, { borderColor: fitnessTheme.cardBorder }]}>
              <Play color={fitnessTheme.text} size={16} />
              <Text style={[styles.secondaryButtonText, { color: fitnessTheme.text }]}>Freestyle</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => router.push("/health/fitness/sports-log" as Href)} style={[styles.secondaryButton, { borderColor: fitnessTheme.cardBorder }]}>
              <Trophy color={fitnessTheme.warning} size={16} />
              <Text style={[styles.secondaryButtonText, { color: fitnessTheme.text }]}>Log Sport</Text>
            </Pressable>
          </View>
        </View>
      </Card>
    );
  }

  return (
    <View>
      <SectionTitle
        action={
          <Pressable accessibilityRole="button" onPress={() => router.push("/health/fitness/builder" as Href)} style={[styles.inlineButton, { borderColor: fitnessTheme.cardBorder }]}>
            <Pencil color={fitnessTheme.realm} size={15} />
            <Text style={[styles.inlineButtonText, { color: fitnessTheme.realm }]}>Edit plan</Text>
          </Pressable>
        }
        title={day.label === "Today" ? "Today's Plan" : "Selected Day Plan"}
      />
      <View style={styles.dailyPlanStack}>
        {day.planItems.map((item) => (
          <DailyPlanCard item={item} key={`${day.key}-${item.exerciseId}`} onReplace={onReplace} onToast={onToast} />
        ))}
      </View>
    </View>
  );
}

function DailyPlanCard({
  item,
  onReplace,
  onToast,
}: {
  item: DailyPlanItem;
  onReplace: () => void;
  onToast: (message: string) => void;
}): JSX.Element {
  const router = useRouter();
  const { fitnessTheme } = useFitnessTheme();
  const exercise = findExercise(item.exerciseId);

  return (
    <Pressable
      accessibilityLabel={`${item.title}. ${item.prescription}`}
      accessibilityRole="button"
      delayLongPress={320}
      onLongPress={() => {
        tap();
        onReplace();
      }}
      onPress={() => router.push(`/health/fitness/exercise-${item.exerciseId}` as Href)}
      style={({ pressed }) => [styles.dailyPlanCard, { backgroundColor: fitnessTheme.card, borderColor: fitnessTheme.cardBorder }, item.completed && styles.dailyPlanCardComplete, pressed && styles.pressed]}
    >
      <View style={[styles.dailyPlanThumb, { backgroundColor: item.completed ? `${READINESS_ACCENT}22` : fitnessTheme.realmSoft }]}>
        <Text style={[styles.dailyPlanThumbText, { color: item.completed ? READINESS_ACCENT : fitnessTheme.realm }]}>{exercise.thumbnailLabel}</Text>
        <View style={[styles.exerciseVideoPlay, { backgroundColor: item.completed ? READINESS_ACCENT : fitnessTheme.realm }]}>
          {item.completed ? <Check color="#FFFFFF" size={17} /> : <Play color="#FFFFFF" fill="#FFFFFF" size={17} />}
        </View>
      </View>
      <View style={styles.dailyPlanBody}>
        <View style={styles.cardHeaderRow}>
          <View style={styles.cardHeaderCopy}>
            <Text style={[styles.exerciseName, { color: fitnessTheme.text }]}>{item.title}</Text>
            <Text style={[styles.exerciseMetaStrong, { color: fitnessTheme.text }]}>{item.prescription}</Text>
            <Text style={[styles.exerciseMeta, { color: fitnessTheme.textSecondary }]}>{item.muscles}</Text>
          </View>
          {item.completed ? <Tag color={READINESS_ACCENT}>Completed</Tag> : null}
        </View>
        <Text style={[styles.exerciseMeta, { color: fitnessTheme.textSecondary }]}>{item.meta}</Text>
        <View style={styles.exerciseCardActions}>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              tap();
              onReplace();
            }}
            style={[styles.inlineButton, { borderColor: fitnessTheme.cardBorder }]}
          >
            <Search color={TRAINING_ACCENT} size={16} />
            <Text style={[styles.inlineButtonText, { color: TRAINING_ACCENT }]}>Replace</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              tap();
              onToast(item.completed ? "Exercise already completed" : "Focus mode ready");
              router.push("/health/fitness/focus" as Href);
            }}
            style={[styles.inlineButton, { borderColor: fitnessTheme.cardBorder }]}
          >
            <Play color={fitnessTheme.text} size={16} />
            <Text style={[styles.inlineButtonText, { color: fitnessTheme.text }]}>{item.completed ? "Review" : "Play"}</Text>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

function SmartInsightBanner({ day }: { day: FitnessHomeDay }): JSX.Element {
  const router = useRouter();
  const { fitnessTheme } = useFitnessTheme();

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push(day.insightRoute as Href)}
      style={({ pressed }) => [styles.insightBanner, { backgroundColor: fitnessTheme.realmSoft, borderColor: `${SMART_ACCENT}44` }, pressed && styles.pressed]}
    >
      <View style={[styles.insightIcon, { backgroundColor: `${SMART_ACCENT}24` }]}>
        <Sparkles color={SMART_ACCENT} size={20} />
      </View>
      <View style={styles.flexOne}>
        <Text style={[styles.insightText, { color: fitnessTheme.text }]}>{day.insight}</Text>
        <Text style={[styles.insightAction, { color: SMART_ACCENT }]}>{day.insightAction}</Text>
      </View>
      <ChevronRight color={SMART_ACCENT} size={18} />
    </Pressable>
  );
}

function BodyHeatMapPreview(): JSX.Element {
  return <HeatMapCard compact />;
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
            <Text style={[styles.cardSubtitle, { color: fitnessTheme.textSecondary }]}>Share a plan, schedule a session, or train together.</Text>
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

function ResourcesPreview(): JSX.Element {
  const router = useRouter();
  const { fitnessTheme } = useFitnessTheme();

  return (
    <Card onPress={() => router.push("/health/fitness/more" as Href)}>
      <View style={styles.cardHeaderRow}>
        <View style={styles.cardHeaderCopy}>
          <Text style={[styles.cardTitle, { color: fitnessTheme.text }]}>Learn & Improve</Text>
          <Text style={[styles.cardSubtitle, { color: fitnessTheme.textSecondary }]}>Form guides, recovery, sports and tips.</Text>
        </View>
        <Sparkles color={SMART_ACCENT} size={24} />
      </View>
      <View style={styles.resourcePreviewList}>
        {RESOURCES_PREVIEW.map((resource) => (
          <Pressable
            accessibilityRole="button"
            key={resource.title}
            onPress={() => router.push(resource.route as Href)}
            style={({ pressed }) => [styles.resourcePreviewCard, { backgroundColor: fitnessTheme.elevated, borderColor: fitnessTheme.cardBorder }, pressed && styles.pressed]}
          >
            <View style={[styles.resourceThumb, { backgroundColor: fitnessTheme.realmSoft }]}>
              <Text style={[styles.resourceThumbText, { color: fitnessTheme.realm }]}>{resource.thumbnail}</Text>
              <View style={[styles.exerciseVideoPlay, { backgroundColor: fitnessTheme.realm }]}>
                <Play color="#FFFFFF" fill="#FFFFFF" size={15} />
              </View>
            </View>
            <View style={styles.flexOne}>
              <Text numberOfLines={1} style={[styles.moreTitle, { color: fitnessTheme.text }]}>{resource.title}</Text>
              <Text style={[styles.moreDescription, { color: fitnessTheme.textSecondary }]}>{resource.tags} | {resource.duration}</Text>
            </View>
            <ChevronRight color={fitnessTheme.muted} size={18} />
          </Pressable>
        ))}
      </View>
    </Card>
  );
}

function FitnessToast({ message, tone = "success" }: { message: string | null; tone?: "success" | "error" }): JSX.Element | null {
  const { fitnessTheme } = useFitnessTheme();

  if (!message) {
    return null;
  }

  return (
    <View pointerEvents="none" style={[styles.fitnessToast, { backgroundColor: tone === "success" ? fitnessTheme.success : fitnessTheme.danger }]}>
      <Text style={styles.toastText}>{message}</Text>
    </View>
  );
}

function HomeScreenContent(): JSX.Element {
  const [sheet, setSheet] = useState<SheetState>(null);
  const today = useMemo(() => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return date;
  }, []);
  const days = useMemo(() => createFitnessHomeDays(today), [today]);
  const todayKey = toDateKey(today);
  const [selectedKey, setSelectedKey] = useState(todayKey);
  const selectedDay = days.find((day) => day.key === selectedKey) ?? days.find((day) => day.key === todayKey) ?? days[0];
  const [toast, setToast] = useState<string | null>(null);

  function showToast(message: string): void {
    setToast(message);
  }

  return (
    <>
      <FitnessDateStrip
        days={days}
        onSelect={(dayKey) => {
          tap();
          setSelectedKey(dayKey);
          setToast(null);
        }}
        selectedKey={selectedKey}
        todayKey={todayKey}
      />
      <SelectedDayLabel day={selectedDay} />
      <SnapshotRow day={selectedDay} onShare={() => setSheet("share")} />
      <FitnessRingModule day={selectedDay} />
      <DailyPlanList day={selectedDay} onReplace={() => setSheet("replace")} onToast={showToast} />
      <SmartInsightBanner day={selectedDay} />
      <BodyHeatMapPreview />
      <ShareCard onShare={() => setSheet("share")} />
      <ResourcesPreview />
      <FitnessToast message={toast} />
      <FitnessBottomSheet sheet={sheet} onClose={() => setSheet(null)} />
    </>
  );
}

function ContextTabs({ onSelect, tabs, value }: { onSelect: (value: string) => void; tabs: string[]; value: string }): JSX.Element {
  const { fitnessTheme } = useFitnessTheme();

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
      <View style={styles.contextTabRow}>
        {tabs.map((tab) => {
          const active = tab === value;

          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              key={tab}
              onPress={() => {
                tap();
                onSelect(tab);
              }}
              style={[styles.contextTab, { backgroundColor: active ? fitnessTheme.realm : fitnessTheme.card, borderColor: active ? fitnessTheme.realm : fitnessTheme.cardBorder }]}
            >
              <Text style={[styles.contextTabText, { color: active ? "#FFFFFF" : fitnessTheme.textSecondary }]}>{tab}</Text>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

function WorkoutsScreenContent(): JSX.Element {
  const router = useRouter();
  const { fitnessTheme } = useFitnessTheme();
  const [tab, setTab] = useState("Current");
  const savedPrograms = [
    { description: "3 days/week | Home/Gym", title: "Leg Day Builder" },
    { description: "6 days/week | Gym", title: "Push Pull Legs" },
    { description: "15 min | Recovery", title: "Mobility Reset" },
  ];
  const sharedPrograms = [
    { description: "Jason | Private plan | Sat, Sep 25", title: "Jason's Upper Body Plan" },
    { description: "Sarah | Running friend | Repeat weekly", title: "Sarah's Running Week" },
    { description: "Family Circle | Group | Weekend", title: "Family Weekend Walk" },
  ];

  return (
    <>
      <SectionTitle title="Workouts" />
      <ContextTabs onSelect={setTab} tabs={["Current", "Saved", "Shared", "Library"]} value={tab} />

      {tab === "Current" ? (
        <>
          <Card onPress={() => router.push("/health/fitness/program-detail" as Href)}>
            <Text style={[styles.cardSubtitle, { color: fitnessTheme.textSecondary }]}>Current Plan</Text>
            <Text style={[styles.detailTitle, { color: fitnessTheme.text, textAlign: "left" }]}>Upper Body Strength</Text>
            <Text style={[styles.cardSubtitle, { color: fitnessTheme.textSecondary }]}>3 days per week | Home</Text>
            <View style={[styles.progressTrack, { backgroundColor: fitnessTheme.elevated }]}>
              <View style={[styles.progressFill, { backgroundColor: TRAINING_ACCENT, width: "67%" }]} />
            </View>
            <View style={styles.tagRow}>
              <Tag color={READINESS_ACCENT}>4 of 6 workouts</Tag>
              <Tag color={TRAINING_ACCENT}>67%</Tag>
              <Tag>40 min next</Tag>
            </View>
          </Card>
          <SectionTitle title="Next Workout" />
          <WorkoutCard workout={{ ...FITNESS_WORKOUTS[0], description: "Sat, Sep 25 | 40 min | Gym", title: "Back & Biceps" }} />
          <SectionTitle title="Recent Workouts" />
          <WorkoutCard workout={{ ...FITNESS_WORKOUTS[0], description: "Today | 45 min | Completed", progress: 1, title: "Push Day" }} />
          <WorkoutCard workout={{ ...FITNESS_WORKOUTS[1], description: "Wed, Sep 22 | 50 min | Completed", progress: 1, title: "Leg Day" }} />
        </>
      ) : null}

      {tab === "Saved" ? (
        <>
          {savedPrograms.map((program) => (
            <Card key={program.title}>
              <View style={styles.cardHeaderRow}>
                <View style={styles.cardHeaderCopy}>
                  <Text style={[styles.cardTitle, { color: fitnessTheme.text }]}>{program.title}</Text>
                  <Text style={[styles.cardSubtitle, { color: fitnessTheme.textSecondary }]}>{program.description}</Text>
                </View>
                <Dumbbell color={TRAINING_ACCENT} size={24} />
              </View>
              <View style={styles.exerciseCardActions}>
                {["Start", "Edit", "Duplicate", "Share", "Delete"].map((action) => (
                  <Pressable accessibilityRole="button" key={action} onPress={() => router.push((action === "Share" ? "/health/fitness/share" : "/health/fitness/builder") as Href)} style={[styles.inlineButton, { borderColor: fitnessTheme.cardBorder }]}>
                    <Text style={[styles.inlineButtonText, { color: action === "Delete" ? fitnessTheme.danger : fitnessTheme.text }]}>{action}</Text>
                  </Pressable>
                ))}
              </View>
            </Card>
          ))}
        </>
      ) : null}

      {tab === "Shared" ? (
        <>
          {sharedPrograms.map((program) => (
            <Card key={program.title}>
              <View style={styles.cardHeaderRow}>
                <View style={styles.cardHeaderCopy}>
                  <Text style={[styles.cardTitle, { color: fitnessTheme.text }]}>{program.title}</Text>
                  <Text style={[styles.cardSubtitle, { color: fitnessTheme.textSecondary }]}>{program.description}</Text>
                </View>
                <Users color={fitnessTheme.realm} size={24} />
              </View>
              <View style={styles.exerciseCardActions}>
                {["Accept", "Decline", "Save"].map((action) => (
                  <Pressable accessibilityRole="button" key={action} onPress={() => tap()} style={[styles.inlineButton, { borderColor: fitnessTheme.cardBorder }]}>
                    <Text style={[styles.inlineButtonText, { color: action === "Decline" ? fitnessTheme.danger : fitnessTheme.realm }]}>{action}</Text>
                  </Pressable>
                ))}
              </View>
            </Card>
          ))}
        </>
      ) : null}

      {tab === "Library" ? <ExerciseList compact showControls /> : null}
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
      <Card style={styles.featureCard}>
        <Text style={[styles.cardSubtitle, { color: fitnessTheme.textSecondary, textAlign: "center" }]}>Back Day | 2 of 6 exercises</Text>
        <Text style={[styles.detailTitle, { color: fitnessTheme.text }]}>Barbell Row</Text>
        <View style={[styles.exerciseVideo, { backgroundColor: fitnessTheme.realmSoft }]}>
          <Play color={fitnessTheme.realm} fill={fitnessTheme.realm} size={46} />
          <Text style={[styles.cardSubtitle, { color: fitnessTheme.textSecondary }]}>Video thumbnail | Form guide</Text>
        </View>
        <Text style={[styles.focusTimer, { color: fitnessTheme.text }]}>00:45</Text>
        <Text style={[styles.cardSubtitle, { color: fitnessTheme.textSecondary, textAlign: "center" }]}>Rest Time | Set 2 of 4 | 10 reps | 80kg</Text>
        <View style={styles.focusControls}>
          {["Pause", "Add 15 sec", "Skip Rest"].map((action) => (
            <Pressable accessibilityRole="button" key={action} onPress={() => tap()} style={[styles.secondaryButton, { borderColor: fitnessTheme.cardBorder }]}>
              <Text style={[styles.secondaryButtonText, { color: fitnessTheme.text }]}>{action}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.focusControls}>
          <Pressable accessibilityRole="button" onPress={() => tap()} style={[styles.primaryButton, { backgroundColor: TRAINING_ACCENT }]}>
            <Check color="#FFFFFF" size={18} />
            <Text style={styles.primaryButtonText}>Complete Set</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => setSheet("replace")} style={[styles.secondaryButton, { borderColor: fitnessTheme.cardBorder }]}>
            <Text style={[styles.secondaryButtonText, { color: fitnessTheme.text }]}>Swap</Text>
          </Pressable>
        </View>
        <Pressable accessibilityRole="button" onPress={() => setSheet("pain")} style={[styles.hurtsButton, { borderColor: fitnessTheme.danger }]}>
          <Text style={[styles.hurtsButtonText, { color: fitnessTheme.danger }]}>This Hurts</Text>
        </Pressable>
      </Card>
      <Card>
        <SectionTitle title="Set Table" />
        {["1 | 80kg | 10 reps | RPE 7 | done", "2 | 80kg | 10 reps | RPE 8 | current", "3 | 85kg | 8 reps | RPE 8", "4 | 85kg | 8 reps | RPE 9"].map((row) => (
          <View key={row} style={styles.metricRow}>
            <Text style={[styles.metricLabel, { color: fitnessTheme.text }]}>{row}</Text>
          </View>
        ))}
        <View style={styles.builderFieldGrid}>
          {[
            ["Elapsed", "20:15"],
            ["Volume", "6,240kg"],
            ["Avg HR", "138bpm"],
            ["Calories", "312"],
          ].map(([label, value]) => (
            <View key={label} style={[styles.builderField, { backgroundColor: fitnessTheme.card, borderColor: fitnessTheme.cardBorder }]}>
              <Text style={[styles.builderFieldLabel, { color: fitnessTheme.textSecondary }]}>{label}</Text>
              <Text style={[styles.builderFieldValue, { color: fitnessTheme.text }]}>{value}</Text>
            </View>
          ))}
        </View>
        <Pressable accessibilityRole="button" onPress={() => setSheet("hero")} style={[styles.primaryButton, { backgroundColor: fitnessTheme.realm, marginTop: 16 }]}>
          <Text style={styles.primaryButtonText}>End Workout</Text>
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
  const { fitnessTheme } = useFitnessTheme();
  const [tab, setTab] = useState("Week");
  const monthStates = ["completed", "planned rest", "missed", "sport", "recovery", "PB day"];
  const ranks = [
    ["Strength", "C"],
    ["Speed", "D"],
    ["Endurance", "C"],
    ["Flexibility", "D"],
    ["Power", "C"],
    ["Skill", "B"],
    ["Recovery", "B"],
    ["All-round", "C"],
  ];

  return (
    <>
      <SectionTitle title="Progress" />
      <ContextTabs onSelect={setTab} tabs={["Week", "Month", "Ranks", "Rewards"]} value={tab} />
      {tab === "Week" ? (
        <>
          <Card>
            <SectionTitle title="Week Summary" />
            <View style={styles.builderFieldGrid}>
              {[
                ["Current streak", `${REWARD_PROGRESS.streak.current}`],
                ["Longest streak", `${REWARD_PROGRESS.streak.longest}`],
                ["Total workouts", "124"],
                ["Protected rest", "2 days"],
              ].map(([label, value]) => (
                <View key={label} style={[styles.builderField, { backgroundColor: fitnessTheme.card, borderColor: fitnessTheme.cardBorder }]}>
                  <Text style={[styles.builderFieldLabel, { color: fitnessTheme.textSecondary }]}>{label}</Text>
                  <Text style={[styles.builderFieldValue, { color: fitnessTheme.text }]}>{value}</Text>
                </View>
              ))}
            </View>
          </Card>
          <RewardsCard />
        </>
      ) : null}
      {tab === "Month" ? (
        <Card>
          <SectionTitle title="Month Calendar States" />
          <View style={styles.tagRow}>
            {monthStates.map((state) => <Tag color={state === "missed" ? fitnessTheme.danger : undefined} key={state}>{state}</Tag>)}
          </View>
          <Text style={[styles.privacyText, { color: fitnessTheme.textSecondary, marginTop: 14 }]}>Calendar-style month view will use completed, rest, missed, sport, recovery, and PB day markers.</Text>
        </Card>
      ) : null}
      {tab === "Ranks" ? (
        <Card>
          <SectionTitle title="Ranks" />
          <View style={styles.builderFieldGrid}>
            {ranks.map(([label, value]) => (
              <View key={label} style={[styles.builderField, { backgroundColor: fitnessTheme.card, borderColor: fitnessTheme.cardBorder }]}>
                <Text style={[styles.builderFieldLabel, { color: fitnessTheme.textSecondary }]}>{label}</Text>
                <Text style={[styles.builderFieldValue, { color: fitnessTheme.warning }]}>{value}</Text>
              </View>
            ))}
          </View>
        </Card>
      ) : null}
      {tab === "Rewards" ? (
        <>
          <RewardsCard />
          {["Consistency Pro", "Push Day Master", "First Sport Log", "Personal Best", "Recovery Discipline"].map((reward) => (
            <Card key={reward}>
              <View style={styles.cardHeaderRow}>
                <View style={styles.cardHeaderCopy}>
                  <Text style={[styles.cardTitle, { color: fitnessTheme.text }]}>{reward}</Text>
                  <Text style={[styles.cardSubtitle, { color: fitnessTheme.textSecondary }]}>Badge progress and unlock history.</Text>
                </View>
                <Trophy color={fitnessTheme.warning} size={24} />
              </View>
            </Card>
          ))}
        </>
      ) : null}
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
        ["Resources", "/health/fitness/resources", "Form guides, recovery, sports and tips"],
        ["Onboarding", "/health/fitness/onboarding", "Training setup, safety and equipment"],
        ["Summary", "/health/fitness/summary", "Completion stats, rewards and heat-map update"],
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
          <Pressable accessibilityRole="button" onPress={() => setToast("Safety notes opened for your profile.")} style={[styles.secondaryButton, { borderColor: fitnessTheme.cardBorder }]}>
            <Shield color={fitnessTheme.realm} size={17} />
            <Text style={[styles.secondaryButtonText, { color: fitnessTheme.text }]}>Check safety notes</Text>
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
  const [step, setStep] = useState("People");
  const contentByStep: Record<string, string[]> = {
    People: RECENT_PEOPLE.map((person) => `${person.name} | ${person.relationship}`),
    Action: ["Share Program", "Build Plan Together", "Schedule Shared Workout", "Send Challenge", "Share Progress Summary"],
    Content: ["Current Plan", "Saved Program", "Single Workout", "Freestyle Template", "Sport Session"],
    Schedule: ["Today", "Tomorrow", "This weekend", "Pick date", "Repeat weekly"],
    Privacy: ["Shared: title, exercises, schedule, public notes", "Hidden: private notes, weight, heart rate, pain logs, medical flags"],
  };

  return (
    <>
      <ContextTabs onSelect={setStep} tabs={["People", "Action", "Content", "Schedule", "Privacy"]} value={step} />
      <Card>
        <SectionTitle title={step === "People" ? "Who are you planning with?" : step} />
        {contentByStep[step].map((item) => (
          <Pressable accessibilityRole="button" key={item} onPress={() => tap()} style={styles.sharePersonRow}>
            <View style={[styles.personAvatar, { backgroundColor: fitnessTheme.realmSoft, borderColor: fitnessTheme.cardBorder }]}>
              <Text style={[styles.personAvatarText, { color: fitnessTheme.realm }]}>{item.slice(0, 2).toUpperCase()}</Text>
            </View>
            <View style={styles.flexOne}>
              <Text style={[styles.moreTitle, { color: fitnessTheme.text }]}>{item.split(" | ")[0]}</Text>
              <Text style={[styles.moreDescription, { color: fitnessTheme.textSecondary }]}>{item.split(" | ")[1] ?? "Tap to choose"}</Text>
            </View>
            <ChevronRight color={fitnessTheme.muted} size={18} />
          </Pressable>
        ))}
      </Card>
      <Card>
        <SectionTitle title="Privacy Confirmation" />
        <Text style={[styles.privacyText, { color: fitnessTheme.textSecondary }]}>Shared by default: program title, exercises, schedule and public notes. Hidden by default: weight, heart rate, pain logs, private notes, body measurements and medical flags.</Text>
        <Pressable accessibilityRole="button" onPress={() => tap()} style={[styles.primaryButton, { backgroundColor: fitnessTheme.realm, marginTop: 16 }]}>
          <Share2 color="#FFFFFF" size={17} />
          <Text style={styles.primaryButtonText}>Share Plan</Text>
        </Pressable>
      </Card>
    </>
  );
}

function ProgramDetailScreenContent(): JSX.Element {
  const router = useRouter();
  const { fitnessTheme } = useFitnessTheme();

  return (
    <>
      <WorkoutCard workout={{ ...FITNESS_WORKOUTS[0], description: "3 days/week | 4 weeks | Home/Gym", progress: 0.67 }} />
      <Card>
        <SectionTitle title="Cycle Stats" />
        <View style={styles.builderFieldGrid}>
          {[
            ["Workouts", "4 / 6"],
            ["Current week", "2"],
            ["Next workout", "Back & Biceps"],
            ["Estimated time", "40 min"],
          ].map(([label, value]) => (
            <View key={label} style={[styles.builderField, { backgroundColor: fitnessTheme.card, borderColor: fitnessTheme.cardBorder }]}>
              <Text style={[styles.builderFieldLabel, { color: fitnessTheme.textSecondary }]}>{label}</Text>
              <Text style={[styles.builderFieldValue, { color: fitnessTheme.text }]}>{value}</Text>
            </View>
          ))}
        </View>
      </Card>
      <DailyPlanList day={buildFitnessHomeDay(new Date(), 4, new Date())} onReplace={() => router.push("/health/fitness/exercises" as Href)} onToast={() => undefined} />
      <Card>
        <SectionTitle title="Actions" />
        <View style={styles.exerciseCardActions}>
          {[
            ["Start next workout", "/health/fitness/focus"],
            ["Edit plan", "/health/fitness/builder"],
            ["Share", "/health/fitness/share"],
            ["Pause program", "/health/fitness/workouts"],
            ["Restart program", "/health/fitness/builder"],
          ].map(([label, route]) => (
            <Pressable accessibilityRole="button" key={label} onPress={() => router.push(route as Href)} style={[styles.inlineButton, { borderColor: fitnessTheme.cardBorder }]}>
              <Text style={[styles.inlineButtonText, { color: fitnessTheme.text }]}>{label}</Text>
            </Pressable>
          ))}
        </View>
      </Card>
    </>
  );
}

function WorkoutSummaryScreenContent(): JSX.Element {
  const router = useRouter();
  const { fitnessTheme } = useFitnessTheme();

  return (
    <>
      <Card style={styles.featureCard}>
        <View style={styles.rankPanel}>
          <Trophy color={fitnessTheme.warning} size={52} />
          <Text style={[styles.detailTitle, { color: fitnessTheme.text }]}>Upper Body Strength Completed</Text>
          <Text style={[styles.detailSummary, { color: fitnessTheme.textSecondary }]}>Reward unlocked: Push Day Master</Text>
        </View>
      </Card>
      <Card>
        <SectionTitle title="Workout Stats" />
        <View style={styles.builderFieldGrid}>
          {[
            ["Duration", "47 min"],
            ["Exercises", "6/6"],
            ["Sets", "18"],
            ["Volume", "12,480kg"],
            ["Calories", "312"],
            ["Avg HR", "138bpm"],
            ["PBs", "2"],
            ["Streak", "Day 13"],
          ].map(([label, value]) => (
            <View key={label} style={[styles.builderField, { backgroundColor: fitnessTheme.card, borderColor: fitnessTheme.cardBorder }]}>
              <Text style={[styles.builderFieldLabel, { color: fitnessTheme.textSecondary }]}>{label}</Text>
              <Text style={[styles.builderFieldValue, { color: fitnessTheme.text }]}>{value}</Text>
            </View>
          ))}
        </View>
      </Card>
      <HeatMapCard compact />
      <Card>
        <View style={styles.exerciseCardActions}>
          {[
            ["Save Session", "/health/fitness/progress"],
            ["Share Result", "/health/fitness/share"],
            ["View Heat Map", "/health/fitness/heat-map"],
          ].map(([label, route]) => (
            <Pressable accessibilityRole="button" key={label} onPress={() => router.push(route as Href)} style={[styles.primaryButton, { backgroundColor: label === "Save Session" ? TRAINING_ACCENT : fitnessTheme.realm }]}>
              <Text style={styles.primaryButtonText}>{label}</Text>
            </Pressable>
          ))}
        </View>
      </Card>
    </>
  );
}

function ResourcesScreenContent(): JSX.Element {
  const { fitnessTheme } = useFitnessTheme();
  const [topic, setTopic] = useState("Form");
  const resources = [
    ["Power Moves: Targeted Training for Peak Performance", "Gym | Strength | Breaking Muscle"],
    ["Stretch & Recover", "Mobility | Full Body | Video | 33:50"],
    ["Pregnancy-Safe Strength Basics", "Pregnancy | Gentle | Safety"],
    ["Adaptive Home Back Exercises", "Adaptive | Home | Strength"],
  ];

  return (
    <>
      <View style={[styles.searchBox, { borderColor: fitnessTheme.cardBorder }]}>
        <Search color={fitnessTheme.textSecondary} size={18} />
        <TextInput placeholder="Find form guide, recovery, sport or exercise..." placeholderTextColor={fitnessTheme.textSecondary} style={[styles.searchInput, { color: fitnessTheme.text }]} />
      </View>
      <ContextTabs onSelect={setTopic} tabs={["Form", "Recovery", "Strength", "Mobility", "Sports", "Pregnancy", "Adaptive", "Kids"]} value={topic} />
      {resources.map(([title, meta]) => (
        <Card key={title}>
          <View style={[styles.exerciseVideoThumb, { backgroundColor: fitnessTheme.realmSoft }]}>
            <Text style={[styles.exerciseVideoThumbText, { color: fitnessTheme.realm }]}>{title.slice(0, 2).toUpperCase()}</Text>
            <View style={[styles.exerciseVideoPlay, { backgroundColor: fitnessTheme.realm }]}>
              <Play color="#FFFFFF" fill="#FFFFFF" size={18} />
            </View>
          </View>
          <Text style={[styles.cardTitle, { color: fitnessTheme.text, marginTop: 12 }]}>{title}</Text>
          <Text style={[styles.cardSubtitle, { color: fitnessTheme.textSecondary }]}>{meta}</Text>
        </Card>
      ))}
    </>
  );
}

function SportsScreenContent(): JSX.Element {
  const { fitnessTheme } = useFitnessTheme();

  return (
    <>
      <SportCard />
      <Card>
        <SectionTitle title="Recent Sessions" />
        {["Soccer match | Win | 90 min | Midfielder", "Practice | 60 min | RPE 6", "Family weekend walk | 45 min | Recovery"].map((item) => (
          <View key={item} style={styles.metricRow}>
            <Text style={[styles.metricLabel, { color: fitnessTheme.text }]}>{item}</Text>
          </View>
        ))}
      </Card>
      <MetricRows />
    </>
  );
}

function SportsLogScreenContent(): JSX.Element {
  const { fitnessTheme } = useFitnessTheme();
  const [toast, setToast] = useState<string | null>(null);

  return (
    <>
      <Card>
        <SectionTitle title="Log Sport" />
        {["Sport: Soccer", "Type: Match / practice / casual / tournament", "Result: win / loss / draw", "Duration: 90 min", "Position: Midfielder", "Intensity: RPE 7", "Body areas affected: Quads, calves"].map((item) => (
          <View key={item} style={styles.metricRow}>
            <Text style={[styles.metricLabel, { color: fitnessTheme.text }]}>{item}</Text>
          </View>
        ))}
        <Pressable accessibilityRole="button" onPress={() => setToast("Sport logged")} style={[styles.primaryButton, { backgroundColor: TRAINING_ACCENT, marginTop: 14 }]}>
          <Trophy color="#FFFFFF" size={17} />
          <Text style={styles.primaryButtonText}>Log Sport</Text>
        </Pressable>
      </Card>
      <FitnessToast message={toast} />
    </>
  );
}

function ProfileScreenContent(): JSX.Element {
  const { fitnessTheme } = useFitnessTheme();
  const sections = ["Profile", "Goals", "Safety", "Equipment", "Training locations", "Coach intensity", "Units", "Privacy", "Notifications", "Connected devices"];

  return (
    <>
      <Card>
        <SectionTitle title="Fitness Profile" />
        <Text style={[styles.privacyText, { color: fitnessTheme.textSecondary }]}>Update onboarding choices, safety settings, equipment, units, privacy, and body map preference.</Text>
      </Card>
      {sections.map((section) => (
        <Card key={section}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.cardHeaderCopy}>
              <Text style={[styles.moreTitle, { color: fitnessTheme.text }]}>{section}</Text>
              <Text style={[styles.moreDescription, { color: fitnessTheme.textSecondary }]}>{section === "Safety" ? "Injury, pregnancy, adaptive, medical, child, older adult support." : "Tap to review and update."}</Text>
            </View>
            <ChevronRight color={fitnessTheme.muted} size={18} />
          </View>
        </Card>
      ))}
    </>
  );
}

function OnboardingScreenContent(): JSX.Element {
  const { fitnessTheme } = useFitnessTheme();
  const steps = [
    ["Who is training?", "Me, family member, child, friend, or group"],
    ["Interests", "Strength, yoga, soccer, boxing, running, pregnancy, adaptive"],
    ["Safety", "None, injury, pregnancy/postpartum, disability, child, older adult"],
    ["Location", "Home, gym, outside, sport field, chair/bed, mixed"],
    ["Equipment", "None, dumbbells, bands, machines, barbell, treadmill, bike"],
    ["Coach style", "Gentle, Normal, Driven, Beast Mode, Insane"],
  ];

  return (
    <>
      <Card style={styles.featureCard}>
        <Text style={[styles.detailTitle, { color: fitnessTheme.text }]}>Your Fitness Realm is ready</Text>
        <Text style={[styles.detailSummary, { color: fitnessTheme.textSecondary }]}>Fast setup with deeper forms only when needed.</Text>
      </Card>
      {steps.map(([title, description], index) => (
        <Card key={title}>
          <View style={styles.cardHeaderRow}>
            <View style={[styles.educationIndex, { backgroundColor: fitnessTheme.realmSoft }]}>
              <Text style={[styles.educationIndexText, { color: fitnessTheme.realm }]}>{index + 1}</Text>
            </View>
            <View style={styles.cardHeaderCopy}>
              <Text style={[styles.moreTitle, { color: fitnessTheme.text }]}>{title}</Text>
              <Text style={[styles.moreDescription, { color: fitnessTheme.textSecondary }]}>{description}</Text>
            </View>
          </View>
        </Card>
      ))}
    </>
  );
}

function FreestyleLogScreenContent(): JSX.Element {
  const { fitnessTheme } = useFitnessTheme();
  const [toast, setToast] = useState<string | null>(null);

  return (
    <>
      <Card>
        <SectionTitle title="Freestyle Log" />
        {["What you did", "Duration", "Intensity", "Exercises", "Notes", "Body areas affected"].map((field) => (
          <TextInput key={field} placeholder={field} placeholderTextColor={fitnessTheme.textSecondary} style={[styles.input, { borderColor: fitnessTheme.cardBorder, color: fitnessTheme.text, marginTop: 10 }]} />
        ))}
        <Pressable accessibilityRole="button" onPress={() => setToast("Workout saved")} style={[styles.primaryButton, { backgroundColor: TRAINING_ACCENT, marginTop: 14 }]}>
          <Text style={styles.primaryButtonText}>Save Workout</Text>
        </Pressable>
      </Card>
      <FitnessToast message={toast} />
    </>
  );
}

function NotificationsScreenContent(): JSX.Element {
  const { fitnessTheme } = useFitnessTheme();

  return (
    <>
      {["Workout reminders", "Shared-plan updates", "Missed streak warnings", "Safety follow-ups", "Quiet hours"].map((item) => (
        <Card key={item}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.cardHeaderCopy}>
              <Text style={[styles.moreTitle, { color: fitnessTheme.text }]}>{item}</Text>
              <Text style={[styles.moreDescription, { color: fitnessTheme.textSecondary }]}>Enabled | Tap to configure</Text>
            </View>
            <Bell color={VITALS_ACCENT} size={22} />
          </View>
        </Card>
      ))}
    </>
  );
}

function FitnessBottomSheet({ onClose, sheet }: { onClose: () => void; sheet: SheetState }): JSX.Element {
  const router = useRouter();
  const { fitnessTheme } = useFitnessTheme();

  if (!sheet) {
    return <></>;
  }

  const title =
    sheet === "start"
      ? "How do you want to train?"
      : sheet === "hero"
        ? "Workout Options"
        : sheet === "pain"
          ? "This Hurts"
          : sheet === "replace"
            ? "Exercise Options"
            : "Choose Person";
  const subtitle =
    sheet === "pain"
      ? "Log where it hurts and choose a safer next action."
      : sheet === "hero"
        ? "Manage today's plan."
      : sheet === "replace"
          ? "Swap, edit, or choose a safer movement."
          : sheet === "share"
            ? "Share a plan, schedule a session, or train together."
            : "Manual, freestyle, sport, timer, or library.";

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
        : sheet === "replace"
          ? REPLACE_SHEET_ACTIONS
          : sheet === "share"
            ? SHARE_SHEET_ACTIONS
            : START_SHEET_ACTIONS;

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
    onboarding: "Onboarding",
    profile: "Profile",
    programDetail: "Program",
    ranks: "Rank",
    rewards: "Rewards",
    resources: "Learn",
    share: "Plan",
    sports: "Sports",
    sportsLog: "Log Sport",
    summary: "Summary",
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
    onboarding: "Fast setup with safety-aware defaults",
    profile: "Units, safety and body map settings",
    programDetail: "Plan cycle, schedule and exercises",
    ranks: "Strength identity and XP",
    rewards: "Streaks, badges and goals",
    resources: "Form guides, recovery and sports education",
    share: "Train with someone",
    sports: "Sessions, records and load",
    sportsLog: "Record a sport session",
    summary: "Completion stats, rewards and heat-map update",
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
      case "programDetail":
        return <ProgramDetailScreenContent />;
      case "resources":
        return <ResourcesScreenContent />;
      case "summary":
        return <WorkoutSummaryScreenContent />;
      case "onboarding":
        return <OnboardingScreenContent />;
      case "sports":
        return <SportsScreenContent />;
      case "sportsLog":
        return <SportsLogScreenContent />;
      case "rewards":
        return <><RewardsCard /><ProgressScreenContent /></>;
      case "ranks":
        return <SimpleDetailScreen icon="shield" title="Rank" summary="Your current strength identity, XP history, next rank target and category breakdown." />;
      case "share":
        return <ShareScreenContent />;
      case "profile":
        return <ProfileScreenContent />;
      case "notifications":
        return <NotificationsScreenContent />;
      case "freestyle":
        return <FreestyleLogScreenContent />;
      case "workoutDetail":
        return <ProgramDetailScreenContent />;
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
        return <SimpleDetailScreen icon="moon" title="Sleep" summary="Vitals-linked sleep detail used to tune training plans and recovery suggestions." />;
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
  contextTab: { alignItems: "center", borderRadius: 999, borderWidth: 1, minHeight: 36, justifyContent: "center", paddingHorizontal: 14 },
  contextTabRow: { flexDirection: "row", gap: 8, paddingRight: 16 },
  contextTabText: { fontSize: 12, fontWeight: "900", letterSpacing: 0 },
  dailyPlanBody: { flex: 1, minWidth: 0 },
  dailyPlanCard: { borderRadius: 22, borderWidth: 1, elevation: 3, flexDirection: "row", gap: 12, overflow: "hidden", padding: 12, shadowOffset: { height: 10, width: 0 }, shadowOpacity: 0.1, shadowRadius: 18 },
  dailyPlanCardComplete: { opacity: 0.76 },
  dailyPlanStack: { gap: 12, marginTop: 12 },
  dailyPlanThumb: { alignItems: "center", borderRadius: 18, height: 82, justifyContent: "center", overflow: "hidden", width: 82 },
  dailyPlanThumbText: { fontSize: 24, fontWeight: "900", letterSpacing: 0 },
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
  exerciseHeroGlow: { backgroundColor: SMART_ACCENT, borderRadius: 999, height: 180, opacity: 0.28, position: "absolute", right: -44, top: -44, width: 180 },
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
  emptyPlanActions: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 16 },
  emptyPlanState: { paddingTop: 6 },
  emptyPlanText: { fontSize: 13, fontWeight: "700", letterSpacing: 0, lineHeight: 19, marginTop: 5 },
  emptyPlanTitle: { fontSize: 18, fontWeight: "900", letterSpacing: 0, lineHeight: 23 },
  filterScroll: { marginTop: 12 },
  featureCard: { elevation: 4, shadowOffset: { height: 14, width: 0 }, shadowOpacity: 0.16, shadowRadius: 24 },
  flexOne: { flex: 1, minWidth: 0 },
  fitnessDateGrid: { flexDirection: "row" },
  fitnessDatePanel: { borderRadius: 18, borderWidth: 1, elevation: 4, marginTop: 2, paddingHorizontal: 8, paddingVertical: 12, shadowOffset: { height: 6, width: 0 }, shadowOpacity: 0.12, shadowRadius: 14 },
  fitnessBottomNav: { alignItems: "center", borderRadius: 18, borderWidth: 1, flexDirection: "row", minHeight: 58, justifyContent: "space-around", maxWidth: 356, paddingHorizontal: 6, width: "100%" },
  fitnessBottomNavItem: { alignItems: "center", borderRadius: 14, flex: 1, gap: 3, minHeight: 48, justifyContent: "center", minWidth: 48 },
  fitnessBottomNavStart: { marginHorizontal: 2, minHeight: 52 },
  fitnessBottomNavText: { fontSize: 10.5, fontWeight: "900", letterSpacing: 0, lineHeight: 13 },
  fitnessBottomNavTray: { borderRadius: 22, elevation: 10, maxWidth: 364, padding: 4, shadowOffset: { height: 8, width: 0 }, shadowOpacity: 0.28, shadowRadius: 16, width: "100%" },
  fitnessBottomNavWrap: { alignItems: "center", backgroundColor: "transparent", elevation: 90, justifyContent: "center", left: 16, position: "absolute", right: 16, zIndex: 90 },
  fitnessToast: { alignItems: "center", alignSelf: "center", borderRadius: 18, elevation: 10, marginBottom: 10, maxWidth: "94%", minHeight: 44, justifyContent: "center", paddingHorizontal: 16, shadowOffset: { height: 10, width: 0 }, shadowOpacity: 0.2, shadowRadius: 18 },
  fitnessWeekdayRow: { flexDirection: "row", marginBottom: 6 },
  fitnessWeekdayText: { flex: 1, fontSize: 11, fontWeight: "800", letterSpacing: 0, textAlign: "center" },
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
  heroImagePurple: { backgroundColor: SMART_ACCENT, borderRadius: 999, height: 210, left: -70, opacity: 0.38, position: "absolute", top: -64, width: 210 },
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
  insightAction: { fontSize: 12, fontWeight: "900", letterSpacing: 0, lineHeight: 16, marginTop: 6 },
  insightBanner: { alignItems: "center", borderRadius: 20, borderWidth: 1, flexDirection: "row", gap: 12, marginTop: 16, padding: 14 },
  insightIcon: { alignItems: "center", borderRadius: 16, height: 42, justifyContent: "center", width: 42 },
  insightText: { fontSize: 14, fontWeight: "800", letterSpacing: 0, lineHeight: 20 },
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
  miniStat: { borderRadius: 14, borderWidth: 1, flex: 1, minHeight: 58, minWidth: "46%", padding: 10 },
  miniStatLabel: { fontSize: 10.5, fontWeight: "800", letterSpacing: 0, lineHeight: 13 },
  miniStatValue: { fontSize: 15, fontWeight: "900", letterSpacing: 0, lineHeight: 19, marginTop: 5 },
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
  resourcePreviewCard: { alignItems: "center", borderRadius: 18, borderWidth: 1, flexDirection: "row", gap: 12, minHeight: 74, padding: 10 },
  resourcePreviewList: { gap: 10, marginTop: 14 },
  resourceThumb: { alignItems: "center", borderRadius: 16, height: 54, justifyContent: "center", overflow: "hidden", width: 54 },
  resourceThumbText: { fontSize: 18, fontWeight: "900", letterSpacing: 0 },
  ringCenter: { alignItems: "center", bottom: 0, justifyContent: "center", left: 0, position: "absolute", right: 0, top: 0 },
  ringLabel: { fontSize: 10.5, fontWeight: "900", letterSpacing: 0, lineHeight: 13, marginTop: 2, textAlign: "center" },
  ringMeta: { fontSize: 13, fontWeight: "800", letterSpacing: 0, lineHeight: 17, marginTop: 4 },
  ringModuleCard: { padding: 16 },
  ringModuleContent: { alignItems: "center", flexDirection: "row", gap: 16 },
  ringPercent: { fontSize: 32, fontWeight: "900", letterSpacing: 0, lineHeight: 36 },
  ringStage: { height: 154, position: "relative", width: 154 },
  ringStatGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
  ringStats: { flex: 1, minWidth: 0 },
  ringTitle: { fontSize: 18, fontWeight: "900", letterSpacing: 0, lineHeight: 23 },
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
  selectedDayDate: { fontSize: 22, fontWeight: "900", letterSpacing: 0, lineHeight: 27 },
  selectedDayRow: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", marginTop: 16 },
  selectedDayStatus: { fontSize: 12, fontWeight: "900", letterSpacing: 0, lineHeight: 16, marginTop: 3, textTransform: "uppercase" },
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
  snapshotAction: { alignItems: "center", flexDirection: "row", gap: 4, justifyContent: "center", minHeight: 42, paddingHorizontal: 10 },
  snapshotActionText: { color: "#FFFFFF", flexShrink: 1, fontSize: 12, fontWeight: "900", letterSpacing: 0, lineHeight: 15 },
  snapshotCard: { borderRadius: 22, borderWidth: 1, elevation: 4, flex: 1, minHeight: 150, overflow: "hidden", shadowOffset: { height: 10, width: 0 }, shadowOpacity: 0.12, shadowRadius: 18 },
  snapshotIcon: { alignItems: "center", borderRadius: 14, height: 40, justifyContent: "center", marginBottom: 10, width: 40 },
  snapshotLabel: { fontSize: 11.5, fontWeight: "800", letterSpacing: 0, lineHeight: 15 },
  snapshotRow: { flexDirection: "row", gap: 12, marginTop: 14 },
  snapshotTop: { flex: 1, padding: 14 },
  snapshotValue: { fontSize: 20, fontWeight: "900", letterSpacing: 0, lineHeight: 25, marginTop: 4 },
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
