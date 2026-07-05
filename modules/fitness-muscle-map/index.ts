export type FitnessMuscleMapNativeLayer =
  | "workload"
  | "currentWorkout"
  | "soreness"
  | "pain"
  | "recovery"
  | "undertrained"
  | "sportImpact"
  | "pbTargets";

export type FitnessMuscleMapNativeProps = {
  activeLayer?: FitnessMuscleMapNativeLayer;
  gender?: "female" | "male";
  intensities?: {
    intensity: number;
    layer: FitnessMuscleMapNativeLayer;
    muscle: string;
    side: "left" | "right" | "both";
  }[];
  selectedMuscles?: string[];
  theme?: "light" | "dark";
  view?: "front" | "back";
};

export const FITNESS_MUSCLE_MAP_MODULE_NAME = "FitnessMuscleMap";
