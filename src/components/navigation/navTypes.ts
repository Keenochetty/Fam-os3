export type NavHref = "/" | "/calendar" | "/scan" | "/health" | "/family";

export type NavIconName = "home" | "calendar" | "scan" | "heart" | "family";

export type NavItem = {
  href: NavHref;
  icon: NavIconName;
  label: string;
};

export const DEFAULT_NAV_ITEMS: NavItem[] = [
  { href: "/", icon: "home", label: "Home" },
  { href: "/calendar", icon: "calendar", label: "Calendar" },
  { href: "/scan", icon: "scan", label: "Scan" },
  { href: "/health", icon: "heart", label: "Health" },
  { href: "/family", icon: "family", label: "Family" },
];

export function isActiveNavItem(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname.startsWith(href);
}
