import { usePathname } from "expo-router";
import type { JSX } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  darkFloatingNavColors,
  FloatingNavigationBar,
  lightFloatingNavColors,
} from "@/components/navigation/FloatingNavigationBar";
import { DEFAULT_NAV_ITEMS, type NavHref } from "@/components/navigation/navTypes";
import { useAppTheme } from "@/lib/theme";

const HREF_TO_ROUTE: Record<NavHref, string> = {
  "/": "index",
  "/calendar": "calendar",
  "/scan": "scan",
  "/health": "health",
  "/family": "family",
};

const ROUTE_TO_HREF: Record<string, NavHref> = {
  index: "/",
  calendar: "/calendar",
  scan: "/scan",
  health: "/health",
  family: "/family",
};

export function FloatingNavigationTabBar({ navigation, state }: any): JSX.Element {
  const insets = useSafeAreaInsets();
  const { isDark } = useAppTheme();
  const currentPathname = usePathname();
  const activeRouteName = state.routes[state.index]?.name;
  const pathname = currentPathname ?? ROUTE_TO_HREF[activeRouteName] ?? "/";

  function handleNavigate(href: NavHref): void {
    const routeName = HREF_TO_ROUTE[href];
    const route = state.routes.find((candidate: { name: string }) => candidate.name === routeName);

    if (!route) {
      return;
    }

    const event = navigation.emit({
      canPreventDefault: true,
      target: route.key,
      type: "tabPress",
    });

    if (!event.defaultPrevented) {
      navigation.navigate(route.name);
    }
  }

  return (
    <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      <FloatingNavigationBar
        colors={isDark ? darkFloatingNavColors : lightFloatingNavColors}
        items={DEFAULT_NAV_ITEMS}
        onNavigate={handleNavigate}
        pathname={pathname}
        style={{ bottom: Math.max(insets.bottom, 12) + 12 }}
      />
    </View>
  );
}
