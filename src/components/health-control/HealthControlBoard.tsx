import type { JSX } from "react";
import { useCallback, useMemo, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, useColorScheme, useWindowDimensions, View, type StyleProp, type ViewStyle } from "react-native";
import { useFocusEffect, useRouter, type Href } from "expo-router";
import Svg, { Circle, ClipPath, Defs, Image as SvgImage, Path } from "react-native-svg";

import {
  DEFAULT_HEALTH_WIDGET_SLOTS,
  getHealthFocusDefinition,
  getHealthFocusDisplayData,
  type HealthFocusDataContext,
  type HealthFocusDefinition,
  type HealthTileVisualType,
  type HealthWidgetSlot,
  type NutritionConsumptionItem,
  type WeeklyGoalDay,
} from "@/lib/healthFocusRegistry";
import { HealthFocusPickerSheet } from "@/components/health-control/HealthFocusPickerSheet";
import { createHealthTileViewModel, type HealthTileViewModel } from "@/components/health-control/healthTileTypes";
import { raisedSurface, selectedSurface, useAppTheme } from "@/lib/theme";

const FITNESS_TILE_BACKGROUND = require("../../../assets/images/fitness-tile-bg.png");
const NUTRITION_TILE_BACKGROUND = require("../../../assets/images/nutrition-tile-bg.png");

export type HealthRealmId =
  | "general"
  | "fitness"
  | "nutrition"
  | "medication"
  | "cycle"
  | "baby"
  | "pregnancy"
  | "family"
  | "records"
  | "supplements"
  | "mentalHealth";

export type RealmProgressType = "ring" | "line" | "empty";
export type RealmTilePosition = "today" | "upcoming" | "attention" | "family";
type TileShapePosition = "topLeft" | "topRight" | "bottomLeft" | "bottomRight";
export type TopicVisualType = HealthTileVisualType;

export type HealthRealmDefinition = HealthFocusDefinition;

export type HealthRealmTile = {
  id: HealthRealmId;
  moduleLabel?: string;
  displayTitle?: string;
  primaryValue?: string;
  contextLine?: string;
  visualType?: TopicVisualType;
  primaryStat?: string;
  secondaryStatus?: string;
  progress?: number;
  progressType?: RealmProgressType;
  lineData?: number[];
  weeklyGoalDays?: WeeklyGoalDay[];
  nutritionConsumptionItems?: NutritionConsumptionItem[];
  focusId?: string;
};

export type HealthRealmBoardProps = {
  title?: string;
  subtitle?: string;
  tiles?: HealthRealmTile[];
  selectedFocusSlots?: HealthWidgetSlot[];
  focusContext?: HealthFocusDataContext;
  framed?: boolean;
  style?: StyleProp<ViewStyle>;
  onRealmPress?: (realm: HealthRealmDefinition) => void;
  onTileMenuAction?: (action: HealthTileMenuAction, realm: HealthRealmDefinition) => void;
  onBoardMenuAction?: (action: HealthBoardMenuAction) => void;
};

export type HealthControlWidgetProps = HealthRealmBoardProps;

type HealthTileMenuAction = "open" | "replace" | "move" | "info" | "hide";
type HealthBoardMenuAction = "edit" | "reorder" | "default" | "reset" | "privacy";
type GuideRect = { height: number; width: number; x: number; y: number };
type TileDetailLayout = {
  tileBounds: GuideRect;
};

const TILE_BOARD_ASPECT_RATIO = 1574.92 / 1322.5;
const GUIDE_VIEWBOX = { height: 1324.14, width: 1575.1 };
const POSITION_TO_SLOT_MAP: Record<RealmTilePosition, HealthWidgetSlot["slotId"]> = {
  attention: "bottomLeft",
  family: "bottomRight",
  today: "topLeft",
  upcoming: "topRight",
};
const SLOT_TO_POSITION_MAP: Record<HealthWidgetSlot["slotId"], RealmTilePosition> = {
  bottomLeft: "attention",
  bottomRight: "family",
  topLeft: "today",
  topRight: "upcoming",
};
const LEGACY_REALM_TO_FOCUS_ID: Record<HealthRealmId, string> = {
  baby: "baby_feeding",
  cycle: "cycle_status",
  family: "family_updates",
  fitness: "fitness_plan",
  general: "health_alerts",
  medication: "medication_doses",
  mentalHealth: "mood_checkin",
  nutrition: "nutrition_overview",
  pregnancy: "pregnancy_status",
  records: "records_status",
  supplements: "supplements_today",
};
const POSITION_TO_SHAPE_MAP: Record<RealmTilePosition, TileShapePosition> = {
  today: "topLeft",
  upcoming: "topRight",
  attention: "bottomLeft",
  family: "bottomRight",
};
const TILE_SHAPE_PATHS: Record<RealmTilePosition, string> = {
  today: "M48.88 1.94l119.96 0c0.39,0.27 0.77,0.46 1.16,0.46l359.94 0c22.28,0 41.06,15.73 45.79,36.62l8.51 58.33c3.73,25.55 21.16,45.59 46.94,46.94l97.61 5.15c17.81,4.77 31.41,19.22 34.22,37.73l0 279.28c0,9.29 -3.63,14.96 -10.41,21.73l-134.86 137.6c-9.08,9.08 -16.44,10.41 -32.45,10.41l-536.43 0c-25.82,0 -46.94,-21.12 -46.94,-46.94l0 -540.37c0,-25.82 21.12,-46.94 46.94,-46.94z",
  upcoming: "M1526.03 1.94l-119.96 0c-0.39,0.27 -0.77,0.46 -1.16,0.46l-359.94 0c-22.28,0 -41.06,15.73 -45.79,36.62l-8.51 58.33c-3.73,25.55 -21.16,45.59 -46.94,46.94l-97.61 5.15c-17.81,4.77 -31.41,19.22 -34.22,37.73l0 279.28c0,9.29 3.63,14.96 10.41,21.73l134.86 137.6c9.08,9.08 16.44,10.41 32.45,10.41l536.43 0c25.82,0 46.94,-21.12 46.94,-46.94l0 -540.37c0,-25.82 -21.12,-46.94 -46.94,-46.94z",
  attention: "M48.88 1320.56l119.96 0c0.39,-0.27 0.77,-0.46 1.16,-0.46l359.94 0c22.28,0 41.06,-15.73 45.79,-36.62l8.51 -58.33c3.73,-25.55 21.16,-45.59 46.94,-46.94l97.61 -5.15c17.81,-4.77 31.41,-19.22 34.22,-37.73l0 -279.28c0,-9.29 -3.63,-14.96 -10.41,-21.73l-134.86 -137.6c-9.08,-9.08 -16.44,-10.41 -32.45,-10.41l-536.43 0c-25.82,0 -46.94,21.12 -46.94,46.94l0 540.37c0,25.82 21.12,46.94 46.94,46.94z",
  family: "M1526.03 1320.56l-119.96 0c-0.39,-0.27 -0.77,-0.46 -1.16,-0.46l-359.94 0c-22.28,0 -41.06,-15.73 -45.79,-36.62l-8.51 -58.33c-3.73,-25.55 -21.16,-45.59 -46.94,-46.94l-97.61 -5.15c-17.81,-4.77 -31.41,-19.22 -34.22,-37.73l0 -279.28c0,-9.29 3.63,-14.96 10.41,-21.73l134.86 -137.6c9.08,-9.08 16.44,-10.41 32.45,-10.41l536.43 0c25.82,0 46.94,21.12 46.94,46.94l0 540.37c0,25.82 -21.12,46.94 -46.94,46.94z",
};
const TILE_DETAIL_LAYOUTS: Record<TileShapePosition, TileDetailLayout> = {
  topLeft: {
    tileBounds: { height: 634.3, width: 761.13, x: 1.94, y: 1.94 },
  },
  topRight: {
    tileBounds: { height: 634.3, width: 761.13, x: 812.03, y: 1.94 },
  },
  bottomLeft: {
    tileBounds: { height: 634.3, width: 761.13, x: 1.94, y: 687.9 },
  },
  bottomRight: {
    tileBounds: { height: 634.3, width: 761.13, x: 812.03, y: 687.9 },
  },
} as const;

type ResolvedHealthFocusTile = HealthTileViewModel & {
  contextLine: string;
  displayTitle: string;
  definition: HealthFocusDefinition;
  moduleLabel: string;
  primaryValue: string;
};

function percent(value: number, total: number): `${number}%` {
  return `${(value / total) * 100}%` as `${number}%`;
}

function guideRectToBoardStyle(rect: GuideRect): ViewStyle {
  return {
    height: percent(rect.height, GUIDE_VIEWBOX.height),
    left: percent(rect.x, GUIDE_VIEWBOX.width),
    top: percent(rect.y, GUIDE_VIEWBOX.height),
    width: percent(rect.width, GUIDE_VIEWBOX.width),
  };
}

function resolveFocusTile(slot: HealthWidgetSlot, context: HealthFocusDataContext): ResolvedHealthFocusTile {
  const definition = getHealthFocusDefinition(slot.focusId);
  const displayData = getHealthFocusDisplayData(definition, context);
  const viewModel = createHealthTileViewModel({ displayData, focus: definition, slotId: slot.slotId });

  return {
    ...viewModel,
    contextLine: viewModel.copy.contextLine ?? "",
    definition,
    displayTitle: viewModel.copy.displayTitle,
    moduleLabel: viewModel.copy.moduleLabel,
    primaryValue: viewModel.copy.primaryValue,
  };
}

function focusIdFromLegacyTile(tile: HealthRealmTile): string {
  return tile.focusId ?? LEGACY_REALM_TO_FOCUS_ID[tile.id] ?? "nutrition_overview";
}

function slotsFromLegacyTiles(tiles: HealthRealmTile[]): HealthWidgetSlot[] {
  const positions: HealthWidgetSlot["slotId"][] = ["topLeft", "topRight", "bottomLeft", "bottomRight"];

  return positions.map((slotId, index) => ({
    focusId: tiles[index] ? focusIdFromLegacyTile(tiles[index]) : DEFAULT_HEALTH_WIDGET_SLOTS[index].focusId,
    slotId,
  }));
}

export function HealthRealmBoard({
  title = "Health Control",
  subtitle = "Your modular health board",
  tiles,
  selectedFocusSlots,
  focusContext = {},
  framed = true,
  style,
  onRealmPress,
  onTileMenuAction,
  onBoardMenuAction,
}: HealthRealmBoardProps): JSX.Element {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const { theme } = useAppTheme();
  const initialSlots = useMemo(() => selectedFocusSlots ?? (tiles ? slotsFromLegacyTiles(tiles) : DEFAULT_HEALTH_WIDGET_SLOTS), [selectedFocusSlots, tiles]);
  const [widgetSlots, setWidgetSlots] = useState<HealthWidgetSlot[]>(initialSlots);
  const [activeSlotId, setActiveSlotId] = useState<HealthWidgetSlot["slotId"] | null>(null);
  const [focusPickerSlotId, setFocusPickerSlotId] = useState<HealthWidgetSlot["slotId"] | null>(null);
  const [boardMenuOpen, setBoardMenuOpen] = useState(false);

  const cardWidth = Math.min(width - 32, framed ? 420 : 480);
  const boardWidth = cardWidth - (framed ? 36 : 0);
  const boardHeight = boardWidth / TILE_BOARD_ASPECT_RATIO;
  const headingColor = theme.textPrimary;
  const mutedColor = theme.textSecondary;
  const activeTile = useMemo(() => {
    const slot = widgetSlots.find((item) => item.slotId === activeSlotId);

    return slot ? resolveFocusTile(slot, focusContext) : null;
  }, [activeSlotId, focusContext, widgetSlots]);
  const pickerTile = useMemo(() => {
    const slot = widgetSlots.find((item) => item.slotId === focusPickerSlotId);

    return slot ? resolveFocusTile(slot, focusContext) : null;
  }, [focusContext, focusPickerSlotId, widgetSlots]);
  const positionedTiles = useMemo(
    () =>
      widgetSlots.slice(0, 4).map((slot) => ({
        position: SLOT_TO_POSITION_MAP[slot.slotId],
        tile: resolveFocusTile(slot, focusContext),
      })),
    [focusContext, widgetSlots]
  );

  useFocusEffect(
    useCallback(() => {
      return () => {
        setBoardMenuOpen(false);
        setActiveSlotId(null);
        setFocusPickerSlotId(null);
      };
    }, [])
  );

  function openRealm(realm: HealthRealmDefinition): void {
    setBoardMenuOpen(false);
    setActiveSlotId(null);
    onRealmPress?.(realm);
    router.push(realm.route as Href);
  }

  function handleTileAction(action: HealthTileMenuAction, tile: ResolvedHealthFocusTile): void {
    setActiveSlotId(null);
    const realm = tile.definition;

    onTileMenuAction?.(action, realm);

    if (action === "open") {
      openRealm(realm);
      return;
    }

    if (action === "replace") {
      setFocusPickerSlotId(tile.slotId);
    }
  }

  function handleBoardMenuOpenChange(open: boolean): void {
    setBoardMenuOpen(open);

    if (open) {
      setActiveSlotId(null);
    }
  }

  function handleBoardAction(action: HealthBoardMenuAction): void {
    setBoardMenuOpen(false);
    onBoardMenuAction?.(action);
  }

  function replaceSlotFocus(slotId: HealthWidgetSlot["slotId"], focusId: string): void {
    // TODO BACKEND INTEGRATION: persist HealthBoardPreferences.
    setWidgetSlots((currentSlots) => currentSlots.map((slot) => (slot.slotId === slotId ? { ...slot, focusId } : slot)));
  }

  return (
    <View style={[styles.container, framed ? styles.framedCard : styles.frameless, framed && raisedSurface(theme), { width: cardWidth }, style]}>
      <View style={styles.header}>
        <View style={styles.headerCopy}>
          <Text style={[styles.heading, { color: headingColor }]}>{title}</Text>
          <Text style={[styles.subheading, { color: mutedColor }]}>{subtitle}</Text>
        </View>
        <HealthBoardManageSheet isOpen={boardMenuOpen} onAction={handleBoardAction} onOpenChange={handleBoardMenuOpenChange} textColor={headingColor} />
      </View>

      <View style={[styles.tileBoard, { height: boardHeight, width: boardWidth }]}> 
        {positionedTiles.map(({ position, tile }) => (
          <HealthRealmTileButton
            isDark={isDark}
            key={position}
            onLongPress={() => {
              setBoardMenuOpen(false);
              setActiveSlotId(POSITION_TO_SLOT_MAP[position]);
            }}
            onPress={() => openRealm(tile.definition)}
            position={position}
            tile={tile}
          />
        ))}
        <CenterConnector />
        {activeTile ? (
          <HealthWidgetFocusPopover
            onAction={handleTileAction}
            onClose={() => setActiveSlotId(null)}
            tile={activeTile}
          />
        ) : null}
      </View>
      {pickerTile ? (
        <HealthFocusPickerSheet
          currentFocus={{
            accentColor: pickerTile.definition.accentColor,
            currentValue: pickerTile.primaryValue,
            displayTitle: pickerTile.displayTitle,
            focusId: pickerTile.focusId,
            label: pickerTile.definition.label,
            slotLabel: pickerTile.slotId,
          }}
          isOpen={Boolean(focusPickerSlotId)}
          onClose={() => setFocusPickerSlotId(null)}
          onSelectFocus={(focusId) => {
            replaceSlotFocus(pickerTile.slotId, focusId);
            setFocusPickerSlotId(null);
          }}
        />
      ) : null}

    </View>
  );
}

function HealthRealmTileButton({
  tile,
  position,
  isDark,
  onPress,
  onLongPress,
}: {
  tile: ResolvedHealthFocusTile;
  position: RealmTilePosition;
  isDark: boolean;
  onPress: () => void;
  onLongPress: () => void;
}): JSX.Element {
  const { definition } = tile;
  const shapePosition = POSITION_TO_SHAPE_MAP[position];
  const layout = TILE_DETAIL_LAYOUTS[shapePosition];
  const tileFrameStyle = guideRectToBoardStyle(layout.tileBounds);
  const tileBackground = getTileBackgroundForCategory(definition.category);

  return (
    <Pressable
      accessibilityLabel={tile.state === "private" ? `${tile.moduleLabel}. Private.` : tile.copy.accessibilitySummary}
      accessibilityRole="button"
      delayLongPress={450}
      onLongPress={onLongPress}
      onPress={onPress}
      style={({ pressed }) => [styles.tileContent, tileFrameStyle, pressed && styles.tilePressed]}
    >
      {tileBackground ? (
        <TileImageSvg position={position} shapePosition={shapePosition} source={tileBackground} />
      ) : (
        <TileShapeSvg definition={definition} isDark={isDark} position={position} shapePosition={shapePosition} />
      )}
      <View pointerEvents="none" style={styles.tileHitSurface} />
    </Pressable>
  );
}

function getTileBackgroundForCategory(category: HealthFocusDefinition["category"]): number | null {
  switch (category) {
    case "fitness":
      return FITNESS_TILE_BACKGROUND;
    case "nutrition":
      return NUTRITION_TILE_BACKGROUND;
    default:
      return null;
  }
}

function TileImageSvg({
  position,
  shapePosition,
  source,
}: {
  position: RealmTilePosition;
  shapePosition: TileShapePosition;
  source: number;
}): JSX.Element {
  const tileBounds = TILE_DETAIL_LAYOUTS[shapePosition].tileBounds;
  const clipId = `tile-background-${position}`;

  return (
    <Svg
      height="100%"
      pointerEvents="none"
      preserveAspectRatio="none"
      style={styles.tileShapeSvg}
      viewBox={`${tileBounds.x} ${tileBounds.y} ${tileBounds.width} ${tileBounds.height}`}
      width="100%"
    >
      <Defs>
        <ClipPath id={clipId}>
          <Path d={TILE_SHAPE_PATHS[position]} />
        </ClipPath>
      </Defs>
      <SvgImage
        clipPath={`url(#${clipId})`}
        height={tileBounds.height}
        href={source}
        preserveAspectRatio="xMidYMid slice"
        width={tileBounds.width}
        x={tileBounds.x}
        y={tileBounds.y}
      />
    </Svg>
  );
}

function TileShapeSvg({
  definition,
  isDark,
  position,
  shapePosition,
}: {
  definition: HealthRealmDefinition;
  isDark: boolean;
  position: RealmTilePosition;
  shapePosition: TileShapePosition;
}): JSX.Element {
  const tileBounds = TILE_DETAIL_LAYOUTS[shapePosition].tileBounds;
  const fill = isDark ? definition.darkTileBackground : definition.lightTileBackground;

  return (
    <Svg
      height="100%"
      pointerEvents="none"
      preserveAspectRatio="none"
      style={styles.tileShapeSvg}
      viewBox={`${tileBounds.x} ${tileBounds.y} ${tileBounds.width} ${tileBounds.height}`}
      width="100%"
    >
      <Path d={TILE_SHAPE_PATHS[position]} fill={fill} />
    </Svg>
  );
}

function CenterConnector(): JSX.Element {
  const { isDark } = useAppTheme();
  const iconColor = isDark ? "#F5F6F7" : "#090A0C";
  const backingColor = isDark ? "rgba(5,6,7,0.34)" : "rgba(255,255,255,0.42)";

  return (
    <View pointerEvents="none" style={styles.centerConnector}>
      <Svg height="100%" viewBox="0 0 24 24" width="100%">
        <Circle cx="12" cy="12" fill={backingColor} r="11" />
        <Path d="M8.15 19.725q-.375-.275-.55-.7L5.3 13H2q-.425 0-.712-.288T1 12t.288-.712T2 11h4q.325 0 .563.175t.362.475L9 17.1l4.6-12.125q.175-.425.55-.7T15 4t.85.275t.55.7L18.7 11H22q.425 0 .713.288T23 12t-.288.713T22 13h-4q-.325 0-.562-.175t-.363-.475L15 6.9l-4.6 12.125q-.175.425-.55.7T9 20t-.85-.275" fill={iconColor} />
      </Svg>
    </View>
  );
}

function HealthWidgetFocusPopover({
  onAction,
  onClose,
  tile,
}: {
  onAction: (action: HealthTileMenuAction, tile: ResolvedHealthFocusTile) => void;
  onClose: () => void;
  tile: ResolvedHealthFocusTile;
}): JSX.Element {
  const { theme } = useAppTheme();
  const textColor = theme.textPrimary;
  const mutedColor = theme.textSecondary;
  const positionStyle = popoverStyleForSlot(tile.slotId);
  const headerSubtitle = `${tile.primaryValue} - ${tile.contextLine}`;

  return (
    <>
      <Pressable onPress={onClose} style={styles.focusPopoverScrim} />
      <View style={[styles.focusPopover, raisedSurface(theme), positionStyle]}>
        <View style={styles.focusSheetHeader}>
          <View style={[styles.focusAccentMark, { backgroundColor: tile.definition.accentColor }]} />
          <View style={styles.focusHeaderCopy}>
            <Text numberOfLines={1} style={[styles.focusSheetTitle, { color: textColor }]}>
              {tile.definition.label}
            </Text>
            <Text numberOfLines={1} style={[styles.focusSheetSubtitle, { color: mutedColor }]}>
              {headerSubtitle}
            </Text>
          </View>
        </View>

        <View style={styles.focusPopoverList}>
          <FocusPopoverRow description="Go to the selected tracker" label="Open focus" onPress={() => onAction("open", tile)} textColor={textColor} mutedColor={mutedColor} />
          <FocusPopoverRow description="Choose another focus source" label="Replace focus" onPress={() => onAction("replace", tile)} textColor={textColor} mutedColor={mutedColor} />
          <FocusPopoverRow description="Reorder support is coming later" label="Move widget" onPress={() => onAction("move", tile)} textColor={textColor} mutedColor={mutedColor} />
          <FocusPopoverRow description="Review this widget focus" label="View info" onPress={() => onAction("info", tile)} textColor={textColor} mutedColor={mutedColor} />
          <FocusPopoverRow description="Hide support is coming later" label="Hide widget" onPress={() => onAction("hide", tile)} textColor={textColor} mutedColor={mutedColor} />
        </View>
      </View>
    </>
  );
}

function FocusPopoverRow({
  description,
  label,
  mutedColor,
  onPress,
  textColor,
}: {
  description: string;
  label: string;
  mutedColor: string;
  onPress: () => void;
  textColor: string;
}): JSX.Element {
  return (
    <Pressable onPress={onPress} style={styles.focusPopoverRow}>
      <Text style={[styles.heroMenuTitle, { color: textColor }]}>{label}</Text>
      <Text style={[styles.heroMenuDescription, { color: mutedColor }]}>{description}</Text>
    </Pressable>
  );
}

function popoverStyleForSlot(slotId: HealthWidgetSlot["slotId"]): ViewStyle {
  switch (slotId) {
    case "topRight":
      return { right: "4%", top: "45%" };
    case "bottomLeft":
      return { left: "4%", top: "86%" };
    case "bottomRight":
      return { right: "4%", top: "86%" };
    case "topLeft":
    default:
      return { left: "4%", top: "45%" };
  }
}
function KebabMenuIcon({ color }: { color: string }): JSX.Element {
  return (
    <Svg height="20" viewBox="0 0 20 20" width="20">
      <Circle cx="10" cy="4.5" fill={color} r="1.55" />
      <Circle cx="10" cy="10" fill={color} r="1.55" />
      <Circle cx="10" cy="15.5" fill={color} r="1.55" />
    </Svg>
  );
}

function HealthBoardManageSheet({
  isOpen,
  onAction,
  onOpenChange,
  textColor,
}: {
  isOpen: boolean;
  onAction: (action: HealthBoardMenuAction) => void;
  onOpenChange: (open: boolean) => void;
  textColor: string;
}): JSX.Element {
  const { theme } = useAppTheme();
  const menuItems: { action: HealthBoardMenuAction; label: string }[] = [
    { action: "edit", label: "Edit Health Realms" },
    { action: "reorder", label: "Reorder Tiles" },
    { action: "default", label: "Choose Default Realm" },
    { action: "reset", label: "Reset Board" },
    { action: "privacy", label: "Health Privacy" },
  ];

  return (
    <>
      <Pressable
        accessibilityLabel="Manage health board"
        accessibilityRole="button"
        onPress={() => onOpenChange(true)}
        style={[styles.menuButton, selectedSurface(theme)]}
      >
        <KebabMenuIcon color={textColor} />
      </Pressable>
      <Modal animationType="fade" onRequestClose={() => onOpenChange(false)} transparent visible={isOpen}>
        <Pressable onPress={() => onOpenChange(false)} style={styles.menuOverlay} />
        <View pointerEvents="box-none" style={styles.menuPopoverDock}>
          <View style={[styles.menuPopover, raisedSurface(theme)]}>
            <Text style={[styles.menuLabel, { color: theme.textMuted }]}>Health Control</Text>
            {menuItems.map((item) => (
              <Pressable
                accessibilityRole="button"
                key={item.action}
                onPress={() => onAction(item.action)}
                style={({ pressed }) => [styles.menuAction, pressed && styles.menuActionPressed]}
              >
                <Text style={[styles.menuActionText, { color: theme.textPrimary }]}>{item.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>
    </>
  );
}

export function HealthControlWidget(props: HealthControlWidgetProps): JSX.Element {
  return <HealthRealmBoard {...props} />;
}


const styles = StyleSheet.create({
  container: { alignSelf: "center" },
  framedCard: {
    backgroundColor: "#333338",
    borderColor: "rgba(255,255,255,0.08)",
    borderRadius: 32,
    borderWidth: 1,
    elevation: 9,
    overflow: "hidden",
    paddingHorizontal: 18,
    paddingTop: 18,
    shadowColor: "#000000",
    shadowOffset: { height: 18, width: 0 },
    shadowOpacity: 0.28,
    shadowRadius: 38,
  },
  frameless: { backgroundColor: "transparent", overflow: "visible" },
  header: { alignItems: "flex-start", flexDirection: "row", gap: 12, justifyContent: "space-between", marginBottom: 4 },
  headerCopy: { flex: 1 },
  heading: { fontSize: 28, fontWeight: "900", letterSpacing: 0, lineHeight: 31 },
  subheading: { fontSize: 13, fontWeight: "600", letterSpacing: 0, lineHeight: 16, marginTop: 6 },
  menuButton: { alignItems: "center", backgroundColor: "rgba(15,23,42,0.08)", borderRadius: 999, height: 36, justifyContent: "center", width: 36 },
  menuOverlay: {
    backgroundColor: "rgba(0,0,0,0.12)",
    bottom: 0,
    left: 0,
    position: "absolute",
    right: 0,
    top: 0,
  },
  menuPopoverDock: {
    alignItems: "flex-end",
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 156,
  },
  menuPopover: {
    borderRadius: 18,
    borderWidth: 1,
    minWidth: 260,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  menuLabel: {
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 0.5,
    paddingHorizontal: 10,
    paddingVertical: 8,
    textTransform: "uppercase",
  },
  menuAction: {
    borderRadius: 12,
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  menuActionPressed: {
    opacity: 0.72,
  },
  menuActionText: {
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: 0,
  },
  sheetOverlay: { backgroundColor: "rgba(0,0,0,0.28)" },
  focusSheetBackground: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    elevation: 16,
    shadowColor: "#000000",
    shadowOffset: { height: -8, width: 0 },
    shadowOpacity: 0.22,
    shadowRadius: 24,
  },
  focusSheetContent: { maxHeight: 620, paddingBottom: 20, paddingHorizontal: 18, paddingTop: 10 },
  focusPopover: {
    borderRadius: 18,
    borderWidth: 1,
    elevation: 16,
    maxHeight: "86%",
    overflow: "hidden",
    paddingBottom: 8,
    paddingHorizontal: 10,
    paddingTop: 8,
    position: "absolute",
    shadowColor: "#000000",
    shadowOffset: { height: 10, width: 0 },
    shadowOpacity: 0.22,
    shadowRadius: 24,
    width: "58%",
    zIndex: 20,
  },
  focusPopoverList: { gap: 2 },
  focusPopoverRow: { borderRadius: 10, minHeight: 42, paddingHorizontal: 7, paddingVertical: 6 },
  focusPopoverScrim: { bottom: 0, left: 0, position: "absolute", right: 0, top: 0, zIndex: 19 },
  sheetHandle: { alignSelf: "center", backgroundColor: "rgba(148,163,184,0.45)", borderRadius: 999, height: 4, marginBottom: 14, width: 42 },
  focusSheetHeader: { alignItems: "center", flexDirection: "row", gap: 8, marginBottom: 5 },
  focusAccentMark: { borderRadius: 999, height: 22, width: 4 },
  focusHeaderCopy: { flex: 1, minWidth: 0 },
  focusSheetTitle: { fontSize: 13.5, fontWeight: "900", letterSpacing: 0, lineHeight: 15 },
  focusSheetSubtitle: { fontSize: 9.8, fontWeight: "700", letterSpacing: 0, lineHeight: 11, marginTop: 1 },
  heroMenuAccentDot: { borderRadius: 999, height: 8, marginRight: 5, width: 8 },
  heroMenuDescription: { fontSize: 9.5, fontWeight: "700", letterSpacing: 0, lineHeight: 11, marginTop: 0 },
  heroMenuFooter: { alignItems: "center", flexDirection: "row", gap: 7, marginTop: 6, paddingHorizontal: 7, paddingVertical: 5 },
  heroMenuFooterDot: { borderRadius: 999, height: 8, width: 8 },
  heroMenuFooterText: { fontSize: 10.5, fontWeight: "800", letterSpacing: 0, lineHeight: 13 },
  heroMenuGroupTitle: { fontSize: 8.8, fontWeight: "900", letterSpacing: 0.5, lineHeight: 10, marginTop: 5, paddingHorizontal: 5, textTransform: "uppercase" },
  heroMenuRowCopy: { flex: 1, minWidth: 0 },
  heroMenuTitle: { fontSize: 11.2, fontWeight: "900", letterSpacing: 0, lineHeight: 13 },
  tileBoard: { alignSelf: "center", marginBottom: 8, marginTop: 14, position: "relative" },
  tileShapeSvg: { bottom: 0, left: 0, position: "absolute", right: 0, top: 0 },
  tileContent: { backgroundColor: "transparent", position: "absolute", zIndex: 3 },
  tilePressable: { backgroundColor: "transparent", flex: 1 },
  tileHitSurface: { backgroundColor: "rgba(255,255,255,0.001)", bottom: 0, left: 0, position: "absolute", right: 0, top: 0 },
  tilePressed: { transform: [{ scale: 0.98 }] },
  centerConnector: { height: 42, left: "50%", marginLeft: -21, marginTop: -21, position: "absolute", top: "50%", width: 42, zIndex: 4 },
});
