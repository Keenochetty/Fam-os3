export type FitnessRoute = `/health/fitness${string}`;

export type BodyMapGender = "female" | "male";
export type BodyMapView = "front" | "back";
export type MuscleSide = "left" | "right" | "both";

export type MuscleMapLayer =
  | "workload"
  | "currentWorkout"
  | "soreness"
  | "pain"
  | "recovery"
  | "undertrained"
  | "sportImpact"
  | "pbTargets";

export type MuscleKey =
  | "abs"
  | "biceps"
  | "calves"
  | "chest"
  | "deltoids"
  | "feet"
  | "forearm"
  | "gluteal"
  | "hamstring"
  | "hands"
  | "head"
  | "knees"
  | "lower-back"
  | "obliques"
  | "quadriceps"
  | "tibialis"
  | "trapezius"
  | "triceps"
  | "upper-back"
  | "rotator-cuff"
  | "serratus"
  | "rhomboids"
  | "ankles"
  | "adductors"
  | "neck"
  | "hip-flexors"
  | "upper-chest"
  | "lower-chest"
  | "inner-quad"
  | "outer-quad"
  | "upper-abs"
  | "lower-abs"
  | "front-deltoid"
  | "rear-deltoid"
  | "upper-trapezius"
  | "lower-trapezius";

export type FitnessIconKey =
  | "activity"
  | "bell"
  | "dumbbell"
  | "flame"
  | "footprints"
  | "heart"
  | "medal"
  | "moon"
  | "play"
  | "search"
  | "shield"
  | "sparkles"
  | "timer"
  | "trophy"
  | "users";

export type FitnessProfile = {
  id: string;
  displayName: string;
  title: string;
  greeting: string;
  notificationCount: number;
  bodyMapGender: BodyMapGender;
  unitPreferences: {
    distance: "km" | "miles";
    energy: "kcal" | "kJ";
    height: "cm" | "ft-in";
    time: "12h" | "24h";
    weight: "kg" | "lb";
  };
};

export type FitnessStat = {
  color: string;
  icon: FitnessIconKey;
  label: string;
  route: FitnessRoute;
  value: string;
};

export type FitnessAction = {
  description: string;
  icon: FitnessIconKey;
  route: FitnessRoute;
  title: string;
};

export type ExerciseMuscleTarget = {
  muscle: MuscleKey;
  role: "primary" | "secondary" | "stabilizer";
  side: MuscleSide;
  weight: number;
};

export type ExerciseRecord = {
  category: "strength" | "cardio" | "mobility" | "sport" | "recovery";
  difficulty: "beginner" | "easy" | "medium" | "hard" | "extreme";
  equipment: string[];
  id: string;
  intensityTag: "gentle" | "normal" | "driven" | "beast" | "insane";
  locations: ("home" | "gym" | "outside" | "small-space" | "chair" | "sport-field")[];
  movementPattern: string;
  muscles: ExerciseMuscleTarget[];
  name: string;
  safetyTags: string[];
  sportCarryover?: string;
  thumbnailLabel: string;
};

export type FitnessWorkout = {
  description: string;
  durationMin: number;
  exerciseCount: number;
  exercises: string[];
  id: string;
  intensity: "Easy" | "Medium" | "Hard";
  location: "Home" | "Gym" | "Outside";
  progress: number;
  source: "AI suggested" | "Manual" | "Shared";
  status: "ready" | "in-progress" | "scheduled";
  tags: string[];
  title: string;
};

export type MuscleMapIntensity = {
  intensity: number;
  layer: MuscleMapLayer;
  muscle: MuscleKey;
  side: MuscleSide;
  source: "exercise" | "workout" | "sport" | "manual" | "vitals" | "userReport" | "aiEstimate";
  updatedAt: string;
};

export type SportJourney = {
  latestSport: {
    date: string;
    durationMin: number;
    position: string;
    result: "Win" | "Loss" | "Draw";
    sport: string;
    type: string;
  };
  record: {
    draws: number;
    losses: number;
    wins: number;
  };
};

export type RewardProgress = {
  nextReward: {
    id: string;
    progress: number;
    requirement: string;
    title: string;
  };
  rank: {
    category: string;
    nextRankXp: number;
    rank: string;
    xp: number;
  };
  streak: {
    current: number;
    longest: number;
    status: "active" | "missed" | "paused";
  };
};

export type SharedFitnessPerson = {
  id: string;
  initials: string;
  name: string;
  relationship: string;
};

export const FITNESS_PROFILE: FitnessProfile = {
  bodyMapGender: "female",
  displayName: "Keeno",
  greeting: "Good morning",
  id: "profile_keeno",
  notificationCount: 3,
  title: "Keeno's Fitness Realm",
  unitPreferences: {
    distance: "km",
    energy: "kcal",
    height: "cm",
    time: "24h",
    weight: "kg",
  },
};

export const FITNESS_STATS: FitnessStat[] = [
  { color: "#FF6B4A", icon: "flame", label: "Day Streak", route: "/health/fitness/progress", value: "12" },
  { color: "#FFD54A", icon: "shield", label: "Strength Rank", route: "/health/fitness/ranks", value: "C" },
  { color: "#39D98A", icon: "activity", label: "Weekly Load", route: "/health/fitness/progress", value: "68%" },
  { color: "#45B8FF", icon: "heart", label: "Readiness", route: "/health/fitness/vitals-readiness", value: "Good" },
];

export const START_TRAINING_ACTIONS: FitnessAction[] = [
  { description: "Let AI build today's session", icon: "sparkles", route: "/health/fitness/builder", title: "AI Plan" },
  { description: "Build your own session", icon: "dumbbell", route: "/health/fitness/builder", title: "Manual Workout" },
  { description: "Log what you already did", icon: "play", route: "/health/fitness/freestyle", title: "Freestyle Log" },
  { description: "Track matches and practices", icon: "trophy", route: "/health/fitness/sports-log", title: "Log Sport" },
  { description: "Timers, sets and safety actions", icon: "timer", route: "/health/fitness/focus", title: "Focus Timer" },
];

export const FITNESS_WORKOUTS: FitnessWorkout[] = [
  {
    description: "AI suggested based on your readiness, recovery and goals.",
    durationMin: 35,
    exerciseCount: 6,
    exercises: ["ex_push_up", "ex_goblet_squat", "ex_plank", "ex_band_row"],
    id: "plan_today_001",
    intensity: "Medium",
    location: "Home",
    progress: 0.55,
    source: "AI suggested",
    status: "ready",
    tags: ["35 min", "6 exercises", "Home", "Medium"],
    title: "Upper Body Strength",
  },
  {
    description: "Three day lower-body plan with heat-map balance.",
    durationMin: 42,
    exerciseCount: 7,
    exercises: ["ex_bodyweight_squat", "ex_glute_bridge", "ex_reverse_lunge", "ex_treadmill_run"],
    id: "program_legs_003",
    intensity: "Medium",
    location: "Gym",
    progress: 0.32,
    source: "Manual",
    status: "scheduled",
    tags: ["3 days", "Legs", "Gym", "Balance"],
    title: "Leg Day Builder",
  },
  {
    description: "Mobility and core recovery for loaded legs.",
    durationMin: 22,
    exerciseCount: 5,
    exercises: ["ex_plank", "ex_dead_bug", "ex_hip_mobility"],
    id: "recovery_core_002",
    intensity: "Easy",
    location: "Home",
    progress: 0.12,
    source: "AI suggested",
    status: "ready",
    tags: ["22 min", "Recovery", "Core", "Low impact"],
    title: "Core Reset",
  },
];

export const EXERCISES: ExerciseRecord[] = [
  {
    category: "strength",
    difficulty: "beginner",
    equipment: ["None"],
    id: "ex_bodyweight_squat",
    intensityTag: "normal",
    locations: ["home", "gym", "outside", "small-space"],
    movementPattern: "squat",
    muscles: [
      { muscle: "quadriceps", role: "primary", side: "both", weight: 0.85 },
      { muscle: "gluteal", role: "primary", side: "both", weight: 0.75 },
      { muscle: "hamstring", role: "secondary", side: "both", weight: 0.45 },
      { muscle: "calves", role: "stabilizer", side: "both", weight: 0.25 },
      { muscle: "abs", role: "stabilizer", side: "both", weight: 0.25 },
    ],
    name: "Bodyweight Squat",
    safetyTags: ["low-impact", "no-equipment"],
    thumbnailLabel: "SQ",
  },
  {
    category: "strength",
    difficulty: "medium",
    equipment: ["Dumbbell", "Kettlebell"],
    id: "ex_goblet_squat",
    intensityTag: "driven",
    locations: ["home", "gym"],
    movementPattern: "squat",
    muscles: [
      { muscle: "quadriceps", role: "primary", side: "both", weight: 0.86 },
      { muscle: "gluteal", role: "primary", side: "both", weight: 0.78 },
      { muscle: "abs", role: "secondary", side: "both", weight: 0.36 },
    ],
    name: "Goblet Squat",
    safetyTags: ["strength", "legs"],
    thumbnailLabel: "GS",
  },
  {
    category: "strength",
    difficulty: "easy",
    equipment: ["None", "Band"],
    id: "ex_glute_bridge",
    intensityTag: "normal",
    locations: ["home", "gym", "small-space"],
    movementPattern: "hinge",
    muscles: [
      { muscle: "gluteal", role: "primary", side: "both", weight: 0.9 },
      { muscle: "hamstring", role: "secondary", side: "both", weight: 0.55 },
      { muscle: "abs", role: "stabilizer", side: "both", weight: 0.22 },
    ],
    name: "Glute Bridge",
    safetyTags: ["low-impact", "pregnancy-aware"],
    thumbnailLabel: "GB",
  },
  {
    category: "cardio",
    difficulty: "medium",
    equipment: ["Treadmill"],
    id: "ex_treadmill_run",
    intensityTag: "driven",
    locations: ["gym", "home"],
    movementPattern: "run",
    muscles: [
      { muscle: "calves", role: "primary", side: "both", weight: 0.68 },
      { muscle: "quadriceps", role: "primary", side: "both", weight: 0.58 },
      { muscle: "hamstring", role: "secondary", side: "both", weight: 0.42 },
      { muscle: "gluteal", role: "secondary", side: "both", weight: 0.38 },
    ],
    name: "Treadmill Run",
    safetyTags: ["running", "cardio", "treadmill", "home-gym"],
    sportCarryover: "Soccer conditioning",
    thumbnailLabel: "TR",
  },
  {
    category: "strength",
    difficulty: "medium",
    equipment: ["Dumbbell"],
    id: "ex_romanian_deadlift",
    intensityTag: "driven",
    locations: ["home", "gym"],
    movementPattern: "hinge",
    muscles: [
      { muscle: "hamstring", role: "primary", side: "both", weight: 0.9 },
      { muscle: "gluteal", role: "primary", side: "both", weight: 0.72 },
      { muscle: "lower-back", role: "stabilizer", side: "both", weight: 0.28 },
    ],
    name: "Romanian Deadlift",
    safetyTags: ["strength", "legs", "hinge"],
    thumbnailLabel: "RD",
  },
  {
    category: "strength",
    difficulty: "beginner",
    equipment: ["None"],
    id: "ex_push_up",
    intensityTag: "normal",
    locations: ["home", "gym", "outside"],
    movementPattern: "push",
    muscles: [
      { muscle: "chest", role: "primary", side: "both", weight: 0.8 },
      { muscle: "triceps", role: "primary", side: "both", weight: 0.64 },
      { muscle: "front-deltoid", role: "secondary", side: "both", weight: 0.48 },
      { muscle: "abs", role: "stabilizer", side: "both", weight: 0.36 },
    ],
    name: "Push-up",
    safetyTags: ["no-equipment", "upper-body"],
    thumbnailLabel: "PU",
  },
  {
    category: "strength",
    difficulty: "easy",
    equipment: ["Band"],
    id: "ex_band_row",
    intensityTag: "normal",
    locations: ["home", "gym", "small-space"],
    movementPattern: "pull",
    muscles: [
      { muscle: "upper-back", role: "primary", side: "both", weight: 0.72 },
      { muscle: "rhomboids", role: "primary", side: "both", weight: 0.66 },
      { muscle: "biceps", role: "secondary", side: "both", weight: 0.36 },
    ],
    name: "Band Row",
    safetyTags: ["home", "posture"],
    thumbnailLabel: "BR",
  },
  {
    category: "strength",
    difficulty: "easy",
    equipment: ["None"],
    id: "ex_plank",
    intensityTag: "normal",
    locations: ["home", "gym", "small-space"],
    movementPattern: "core",
    muscles: [
      { muscle: "abs", role: "primary", side: "both", weight: 0.82 },
      { muscle: "obliques", role: "secondary", side: "both", weight: 0.58 },
      { muscle: "deltoids", role: "stabilizer", side: "both", weight: 0.22 },
    ],
    name: "Plank",
    safetyTags: ["core", "no-equipment"],
    thumbnailLabel: "PL",
  },
  {
    category: "mobility",
    difficulty: "beginner",
    equipment: ["Mat"],
    id: "ex_hip_mobility",
    intensityTag: "gentle",
    locations: ["home", "gym", "small-space"],
    movementPattern: "mobility",
    muscles: [
      { muscle: "hip-flexors", role: "primary", side: "both", weight: 0.72 },
      { muscle: "gluteal", role: "secondary", side: "both", weight: 0.38 },
      { muscle: "lower-back", role: "secondary", side: "both", weight: 0.26 },
    ],
    name: "Hip Mobility Flow",
    safetyTags: ["mobility", "recovery", "low-impact"],
    thumbnailLabel: "HM",
  },
  {
    category: "strength",
    difficulty: "beginner",
    equipment: ["None"],
    id: "ex_dead_bug",
    intensityTag: "gentle",
    locations: ["home", "gym", "small-space"],
    movementPattern: "core",
    muscles: [
      { muscle: "abs", role: "primary", side: "both", weight: 0.76 },
      { muscle: "hip-flexors", role: "secondary", side: "both", weight: 0.34 },
    ],
    name: "Dead Bug",
    safetyTags: ["core", "low-impact", "adaptive"],
    thumbnailLabel: "DB",
  },
];

export const MUSCLE_INTENSITIES: MuscleMapIntensity[] = [
  { intensity: 0.86, layer: "workload", muscle: "quadriceps", side: "both", source: "sport", updatedAt: "2026-07-05T08:00:00Z" },
  { intensity: 0.78, layer: "workload", muscle: "hamstring", side: "both", source: "sport", updatedAt: "2026-07-05T08:00:00Z" },
  { intensity: 0.72, layer: "workload", muscle: "gluteal", side: "both", source: "workout", updatedAt: "2026-07-05T08:00:00Z" },
  { intensity: 0.24, layer: "undertrained", muscle: "abs", side: "both", source: "aiEstimate", updatedAt: "2026-07-05T08:00:00Z" },
  { intensity: 0.18, layer: "undertrained", muscle: "deltoids", side: "both", source: "aiEstimate", updatedAt: "2026-07-05T08:00:00Z" },
  { intensity: 0.56, layer: "currentWorkout", muscle: "chest", side: "both", source: "workout", updatedAt: "2026-07-05T08:00:00Z" },
  { intensity: 0.42, layer: "currentWorkout", muscle: "triceps", side: "both", source: "workout", updatedAt: "2026-07-05T08:00:00Z" },
  { intensity: 0.32, layer: "soreness", muscle: "calves", side: "both", source: "userReport", updatedAt: "2026-07-05T08:00:00Z" },
  { intensity: 0.44, layer: "pain", muscle: "knees", side: "left", source: "userReport", updatedAt: "2026-07-05T08:00:00Z" },
  { intensity: 0.68, layer: "recovery", muscle: "chest", side: "both", source: "vitals", updatedAt: "2026-07-05T08:00:00Z" },
  { intensity: 0.62, layer: "recovery", muscle: "triceps", side: "both", source: "vitals", updatedAt: "2026-07-05T08:00:00Z" },
  { intensity: 0.7, layer: "currentWorkout", muscle: "abs", side: "both", source: "aiEstimate", updatedAt: "2026-07-05T08:00:00Z" },
  { intensity: 0.54, layer: "currentWorkout", muscle: "deltoids", side: "both", source: "aiEstimate", updatedAt: "2026-07-05T08:00:00Z" },
];

export const TODAY_METRICS: FitnessStat[] = [
  { color: "#39D98A", icon: "timer", label: "Active Minutes", route: "/health/fitness/activity-active-minutes", value: "45 min" },
  { color: "#FF9F1C", icon: "footprints", label: "Steps", route: "/health/fitness/activity-steps", value: "5,214" },
  { color: "#FF4C7A", icon: "heart", label: "Avg. Heart Rate", route: "/health/fitness/vitals-heart-rate", value: "142 bpm" },
  { color: "#FF6B4A", icon: "flame", label: "Calories Burned", route: "/health/fitness/activity-energy", value: "612 kcal" },
  { color: "#6C8CFF", icon: "moon", label: "Sleep", route: "/health/fitness/vitals-sleep", value: "7h 24m" },
];

export const SPORT_JOURNEY: SportJourney = {
  latestSport: {
    date: "2026-07-04",
    durationMin: 90,
    position: "Midfielder",
    result: "Win",
    sport: "Soccer",
    type: "Match",
  },
  record: { draws: 1, losses: 2, wins: 6 },
};

export const REWARD_PROGRESS: RewardProgress = {
  nextReward: {
    id: "reward_consistency_pro",
    progress: 0.72,
    requirement: "Complete 2 more sessions",
    title: "Consistency Pro",
  },
  rank: {
    category: "Strength",
    nextRankXp: 500,
    rank: "C",
    xp: 320,
  },
  streak: {
    current: 12,
    longest: 18,
    status: "active",
  },
};

export const RECENT_PEOPLE: SharedFitnessPerson[] = [
  { id: "person_jason", initials: "JS", name: "Jason", relationship: "Gym Partner" },
  { id: "person_sarah", initials: "SR", name: "Sarah", relationship: "Running Friend" },
  { id: "group_family", initials: "FM", name: "Family Circle", relationship: "Family Group" },
];

export const WORKOUT_FILTERS = ["Home", "Gym", "No Equipment", "Dumbbells", "Treadmill", "Beginner", "Low Impact", "Pregnancy Safe", "Adaptive", "Kids", "Strength", "Cardio", "Mobility"];

export function findExercise(exerciseId?: string): ExerciseRecord {
  return EXERCISES.find((exercise) => exercise.id === exerciseId) ?? EXERCISES[0];
}

export function findWorkout(workoutId?: string): FitnessWorkout {
  return FITNESS_WORKOUTS.find((workout) => workout.id === workoutId) ?? FITNESS_WORKOUTS[0];
}
