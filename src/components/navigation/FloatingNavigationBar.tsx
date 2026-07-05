import type { JSX } from "react";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { NavIcon } from "./NavIcons";
import { DEFAULT_NAV_ITEMS, isActiveNavItem, type NavHref, type NavItem } from "./navTypes";

export type FloatingNavigationColors = {
  activeIcon: string;
  activeNavSurface: string;
  inactiveIcon: string;
  navHighlight: string;
  navOuterTray: string;
  navSurface: string;
  borderSoft: string;
  shadowDeep: string;
  shadowSoft: string;
};

export const lightFloatingNavColors: FloatingNavigationColors = {
  activeIcon: "#FFFFFF",
  activeNavSurface: "#17191C",
  inactiveIcon: "#72787E",
  navHighlight: "rgba(255,255,255,0.95)",
  navOuterTray: "#E3E5E1",
  navSurface: "#FAFBF8",
  borderSoft: "rgba(20, 24, 28, 0.08)",
  shadowDeep: "rgba(20, 24, 28, 0.20)",
  shadowSoft: "rgba(20, 24, 28, 0.12)",
};

export const darkFloatingNavColors: FloatingNavigationColors = {
  activeIcon: "#F5F6F7",
  activeNavSurface: "#050607",
  inactiveIcon: "#8C929A",
  navHighlight: "rgba(255,255,255,0.10)",
  navOuterTray: "#111419",
  navSurface: "#1A1D22",
  borderSoft: "rgba(255, 255, 255, 0.08)",
  shadowDeep: "rgba(0, 0, 0, 0.68)",
  shadowSoft: "rgba(0, 0, 0, 0.38)",
};

type NavButtonProps = {
  activeIconColor: string;
  highlighted: boolean;
  inactiveIconColor: string;
  item: NavItem;
  onPress: () => void;
  onPressIn: () => void;
  onPressOut: () => void;
  selected: boolean;
  selectedSurfaceStyle: ViewStyle;
};

function NavButton({
  activeIconColor,
  highlighted,
  inactiveIconColor,
  item,
  onPress,
  onPressIn,
  onPressOut,
  selected,
  selectedSurfaceStyle,
}: NavButtonProps): JSX.Element {
  const activeProgress = useSharedValue(highlighted ? 1 : 0);

  useEffect(() => {
    activeProgress.value = withTiming(highlighted ? 1 : 0, { duration: 120 });
  }, [activeProgress, highlighted]);

  const activeTileStyle = useAnimatedStyle(() => ({
    opacity: activeProgress.value,
    transform: [{ scale: 0.92 + activeProgress.value * 0.08 }],
  }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={item.label}
      accessibilityState={{ selected }}
      hitSlop={8}
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      style={styles.navButton}
    >
      <View style={styles.iconHalo}>
        <Animated.View style={[styles.activeIconBackground, selectedSurfaceStyle, activeTileStyle]} />
        <NavIcon name={item.icon} color={highlighted ? activeIconColor : inactiveIconColor} />
      </View>
    </Pressable>
  );
}

export function FloatingNavigationBar({
  colors = lightFloatingNavColors,
  items = DEFAULT_NAV_ITEMS,
  onNavigate,
  pathname,
  style,
}: {
  colors?: FloatingNavigationColors;
  items?: NavItem[];
  onNavigate: (href: NavHref) => void;
  pathname: string;
  style?: StyleProp<ViewStyle>;
}): JSX.Element {
  const [pressedHref, setPressedHref] = useState<NavHref | null>(null);
  const overrideHref = pressedHref !== null && !isActiveNavItem(pathname, pressedHref) ? pressedHref : null;

  function handleNavPress(href: NavHref): void {
    setPressedHref(null);
    onNavigate(href);
  }

  return (
    <View pointerEvents="box-none" style={[styles.wrap, style]}>
      <View style={[styles.navOuterTray, { backgroundColor: colors.navOuterTray, shadowColor: colors.shadowDeep }]}>
        <View
          style={[
            styles.glassBar,
            {
              backgroundColor: colors.navSurface,
              borderColor: colors.borderSoft,
            },
          ]}
        >
          {items.map((item) => {
            const active = isActiveNavItem(pathname, item.href);
            const highlighted = overrideHref === null ? active : overrideHref === item.href;

            return (
              <NavButton
                activeIconColor={colors.activeIcon}
                highlighted={highlighted}
                inactiveIconColor={colors.inactiveIcon}
                item={item}
                key={item.href}
                onPress={() => handleNavPress(item.href)}
                onPressIn={() => setPressedHref(item.href)}
                onPressOut={() => setPressedHref(null)}
                selected={active}
                selectedSurfaceStyle={{
                  backgroundColor: colors.activeNavSurface,
                  borderColor: colors.navHighlight,
                  borderWidth: 1,
                  elevation: 4,
                  shadowColor: colors.shadowSoft,
                  shadowOffset: { height: 3, width: 0 },
                  shadowOpacity: 1,
                  shadowRadius: 8,
                }}
              />
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  activeIconBackground: {
    borderRadius: 13,
    bottom: 0,
    left: 0,
    position: "absolute",
    right: 0,
    top: 0,
  },
  glassBar: {
    alignItems: "center",
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: "row",
    height: 52,
    justifyContent: "space-around",
    maxWidth: 356,
    overflow: "hidden",
    paddingHorizontal: 6,
    width: "100%",
  },
  iconHalo: {
    alignItems: "center",
    backgroundColor: "transparent",
    borderRadius: 13,
    height: 40,
    justifyContent: "center",
    overflow: "hidden",
    width: 48,
  },
  navButton: {
    alignItems: "center",
    backgroundColor: "transparent",
    borderRadius: 14,
    flex: 1,
    height: 40,
    justifyContent: "center",
    minWidth: 46,
  },
  navOuterTray: {
    borderRadius: 22,
    elevation: 8,
    maxWidth: 364,
    padding: 4,
    shadowOffset: { height: 6, width: 0 },
    shadowOpacity: 1,
    shadowRadius: 14,
    width: "100%",
  },
  wrap: {
    alignItems: "center",
    backgroundColor: "transparent",
    bottom: 34,
    elevation: 100,
    justifyContent: "center",
    left: 16,
    position: "absolute",
    right: 16,
    zIndex: 100,
  },
});
