import type { JSX } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { G, Path } from "react-native-svg";

import type { BodyMapGender, BodyMapView, MuscleKey, MuscleMapIntensity, MuscleMapLayer, MuscleSide } from "@/lib/fitnessRealmData";
import type { FitnessTheme } from "@/theme/fitnessTheme";

import { getFitnessMuscleMapPathSet, type FitnessMuscleMapBodyPartKey, type FitnessMuscleMapRegion } from "./fitnessMuscleMapPaths";

const LAYER_COLORS: Record<MuscleMapLayer, string> = {
  currentWorkout: "#6C4CFF",
  pain: "#FF4C4C",
  pbTargets: "#FFD54A",
  recovery: "#39D98A",
  soreness: "#FF4C4C",
  sportImpact: "#45B8FF",
  undertrained: "#45B8FF",
  workload: "#FF7A3D",
};

const LAYER_LABELS: Record<MuscleMapLayer, string> = {
  currentWorkout: "Current workout",
  pain: "Pain",
  pbTargets: "PB targets",
  recovery: "Recovery",
  soreness: "Soreness",
  sportImpact: "Sport impact",
  undertrained: "Undertrained",
  workload: "Workload",
};

export type FitnessMuscleMapProps = {
  activeLayer: MuscleMapLayer;
  gender: BodyMapGender;
  intensities: MuscleMapIntensity[];
  mode?: "layer" | "overview";
  onLongPressMuscle?: (muscle: MuscleKey, side: MuscleSide) => void;
  onSelectMuscle?: (muscle: MuscleKey, side: MuscleSide) => void;
  selectedMuscles?: MuscleKey[];
  showCaption?: boolean;
  theme: FitnessTheme;
  view: BodyMapView;
};

function titleCase(value: string): string {
  return value.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function isMuscleKey(value: FitnessMuscleMapBodyPartKey): value is MuscleKey {
  return value !== "hair";
}

function matchesSide(regionSide: MuscleSide, intensitySide: MuscleSide): boolean {
  return intensitySide === "both" || regionSide === "both" || intensitySide === regionSide;
}

function getRegionIntensity(region: FitnessMuscleMapRegion, activeLayer: MuscleMapLayer, intensities: MuscleMapIntensity[]): number {
  if (!isMuscleKey(region.muscle)) {
    return 0;
  }

  const relevant = intensities.filter((item) => item.layer === activeLayer && item.muscle === region.muscle && matchesSide(region.side, item.side));

  if (relevant.length === 0) {
    return 0;
  }

  return Math.max(...relevant.map((item) => item.intensity));
}

function getOverviewLayer(region: FitnessMuscleMapRegion, intensities: MuscleMapIntensity[]): MuscleMapLayer | null {
  if (!isMuscleKey(region.muscle)) {
    return null;
  }

  const layers: MuscleMapLayer[] = ["pain", "soreness", "workload", "recovery", "undertrained"];
  const activeLayers = layers.filter((layer) => getRegionIntensity(region, layer, intensities) > 0);

  return activeLayers[0] ?? null;
}

function getRegionFill(
  region: FitnessMuscleMapRegion,
  activeLayer: MuscleMapLayer,
  intensities: MuscleMapIntensity[],
  selectedMuscles: MuscleKey[],
  theme: FitnessTheme,
  mode: "layer" | "overview"
): string {
  if (!isMuscleKey(region.muscle)) {
    return "#8B909E";
  }

  if (selectedMuscles.includes(region.muscle)) {
    return theme.realm;
  }

  if (mode === "overview") {
    const overviewLayer = getOverviewLayer(region, intensities);
    return overviewLayer ? LAYER_COLORS[overviewLayer] : "#8B909E";
  }

  if (getRegionIntensity(region, activeLayer, intensities) <= 0) {
    return "#8B909E";
  }

  return LAYER_COLORS[activeLayer];
}

function getRegionOpacity(
  region: FitnessMuscleMapRegion,
  activeLayer: MuscleMapLayer,
  intensities: MuscleMapIntensity[],
  selectedMuscles: MuscleKey[],
  mode: "layer" | "overview"
): number {
  if (!isMuscleKey(region.muscle)) {
    return 0.42;
  }

  if (selectedMuscles.includes(region.muscle)) {
    return 0.98;
  }

  if (mode === "overview") {
    const overviewLayer = getOverviewLayer(region, intensities);
    if (!overviewLayer) {
      return 0.54;
    }

    return Math.max(0.72, Math.min(1, getRegionIntensity(region, overviewLayer, intensities)));
  }

  const intensity = getRegionIntensity(region, activeLayer, intensities);

  if (intensity <= 0) {
    return 0.5;
  }

  return Math.max(0.68, Math.min(0.98, intensity));
}

function getStroke(region: FitnessMuscleMapRegion, selectedMuscles: MuscleKey[], theme: FitnessTheme): string {
  if (!isMuscleKey(region.muscle)) {
    return "transparent";
  }

  return selectedMuscles.includes(region.muscle) ? theme.warning : theme.cardBorder;
}

function getStrokeWidth(region: FitnessMuscleMapRegion, selectedMuscles: MuscleKey[]): number {
  if (!isMuscleKey(region.muscle)) {
    return 0;
  }

  return selectedMuscles.includes(region.muscle) ? 2.4 : 1.15;
}

export function FitnessMuscleMap({
  activeLayer,
  gender,
  intensities,
  mode = "layer",
  onLongPressMuscle,
  onSelectMuscle,
  selectedMuscles = [],
  showCaption = true,
  theme,
  view,
}: FitnessMuscleMapProps): JSX.Element {
  const pathSet = getFitnessMuscleMapPathSet(gender, view);
  const activeColor = mode === "overview" ? theme.realm : LAYER_COLORS[activeLayer];
  const activeCount = pathSet.regions.filter((region) => {
    if (!isMuscleKey(region.muscle)) {
      return false;
    }

    return selectedMuscles.includes(region.muscle) || (mode === "overview" ? getOverviewLayer(region, intensities) !== null : getRegionIntensity(region, activeLayer, intensities) > 0);
  }).length;
  const mapLabel = mode === "overview" ? "Overview" : LAYER_LABELS[activeLayer];

  return (
    <View accessibilityLabel={`${gender} ${view} ${mapLabel} muscle heat map`} style={styles.wrap}>
      <Svg height="100%" preserveAspectRatio="xMidYMid meet" viewBox={pathSet.viewBox} width="100%">
        <G>
          {pathSet.regions.map((region) => {
            const fill = getRegionFill(region, activeLayer, intensities, selectedMuscles, theme, mode);
            const opacity = getRegionOpacity(region, activeLayer, intensities, selectedMuscles, mode);
            const label = `${titleCase(region.muscle)} ${region.side}`;

            if (!isMuscleKey(region.muscle)) {
              return <Path d={region.d} fill={fill} key={region.id} opacity={opacity} stroke="transparent" strokeWidth={0} />;
            }

            const muscle = region.muscle;
            const selected = selectedMuscles.includes(muscle);

            return (
              <G key={region.id}>
                <Path
                  accessibilityLabel={label}
                  d={region.d}
                  fill={fill}
                  onLongPress={() => onLongPressMuscle?.(muscle, region.side)}
                  onPress={() => onSelectMuscle?.(muscle, region.side)}
                  opacity={opacity}
                  stroke={getStroke(region, selectedMuscles, theme)}
                  strokeLinejoin="round"
                  strokeWidth={getStrokeWidth(region, selectedMuscles)}
                />
                <Path
                  d={region.d}
                  fill="transparent"
                  onLongPress={() => onLongPressMuscle?.(muscle, region.side)}
                  onPress={() => onSelectMuscle?.(muscle, region.side)}
                  stroke="transparent"
                  strokeWidth={selected ? 16 : 12}
                />
              </G>
            );
          })}
        </G>
      </Svg>

      {showCaption ? (
        <View pointerEvents="none" style={[styles.caption, { backgroundColor: theme.card }]}>
          <View style={[styles.captionDot, { backgroundColor: activeColor }]} />
          <Text style={[styles.captionText, { color: theme.textSecondary }]}>
            {mapLabel} - {activeCount} active areas
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  caption: {
    alignItems: "center",
    alignSelf: "center",
    borderRadius: 999,
    bottom: 8,
    flexDirection: "row",
    gap: 7,
    minHeight: 28,
    paddingHorizontal: 10,
    position: "absolute",
  },
  captionDot: {
    borderRadius: 999,
    height: 8,
    width: 8,
  },
  captionText: {
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 0,
  },
  wrap: {
    aspectRatio: 0.52,
    minHeight: 280,
    position: "relative",
    width: "100%",
  },
});
