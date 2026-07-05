import type { JSX } from "react";
import Svg, { Path, Rect } from "react-native-svg";

import type { NavIconName } from "./navTypes";

const ICON_SIZE = 27;
const COMPACT_ICON_SIZE = 25;

export function NavIcon({ color, name }: { color: string; name: NavIconName }): JSX.Element {
  const strokeWidth = 2.3;

  if (name === "home") {
    return (
      <Svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 24 24" fill="none">
        <Path
          d="M3.5 10.7 12 3.75l8.5 6.95v8.05a1.75 1.75 0 0 1-1.75 1.75h-4.2v-5.4h-5.1v5.4h-4.2a1.75 1.75 0 0 1-1.75-1.75V10.7Z"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
      </Svg>
    );
  }

  if (name === "calendar") {
    return (
      <Svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 24 24" fill="none">
        <Rect x={4} y={5} width={16} height={15} rx={3} stroke={color} strokeWidth={strokeWidth} />
        <Path
          d="M8 3.5v4M16 3.5v4M4.8 10h14.4"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        <Path
          d="M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01"
          stroke={color}
          strokeWidth={3}
          strokeLinecap="round"
        />
      </Svg>
    );
  }

  if (name === "scan") {
    return (
      <Svg width={COMPACT_ICON_SIZE} height={COMPACT_ICON_SIZE} viewBox="0 0 48 48" fill="none">
        <Path d="M6,18a2,2,0,0,0,2-2V8h8a2,2,0,0,0,0-4H8A4,4,0,0,0,4,8v8A2,2,0,0,0,6,18Z" fill={color} />
        <Path d="M40,4H32a2,2,0,0,0,0,4h8v8a2,2,0,0,0,4,0V8A4,4,0,0,0,40,4Z" fill={color} />
        <Path d="M42,30a2,2,0,0,0-2,2v8H32a2,2,0,0,0,0,4h8a4,4,0,0,0,4-4V32A2,2,0,0,0,42,30Z" fill={color} />
        <Path d="M16,40H8V32a2,2,0,0,0-4,0v8a4,4,0,0,0,4,4h8a2,2,0,0,0,0-4Z" fill={color} />
        <Path d="M42,22H6a2,2,0,0,0,0,4H42a2,2,0,0,0,0-4Z" fill={color} />
      </Svg>
    );
  }

  if (name === "heart") {
    return (
      <Svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 24 24" fill="none">
        <Path
          d="M20.2 8.65c0 5.15-8.2 10.1-8.2 10.1s-8.2-4.95-8.2-10.1A4.55 4.55 0 0 1 12 5.95a4.55 4.55 0 0 1 8.2 2.7Z"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
        <Path
          d="M7.4 12.2h2.2l1-2.3 1.8 4.5 1.25-2.2h2.95"
          stroke={color}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    );
  }

  return (
    <Svg width={COMPACT_ICON_SIZE} height={COMPACT_ICON_SIZE} viewBox="-1 -1 26 24" fill="none">
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9 0C5.96243 0 3.5 2.46243 3.5 5.5C3.5 8.53757 5.96243 11 9 11C12.0376 11 14.5 8.53757 14.5 5.5C14.5 2.46243 12.0376 0 9 0ZM5.5 5.5C5.5 3.567 7.067 2 9 2C10.933 2 12.5 3.567 12.5 5.5C12.5 7.433 10.933 9 9 9C7.067 9 5.5 7.433 5.5 5.5Z"
        fill={color}
      />
      <Path
        d="M15.5 0C14.9477 0 14.5 0.447715 14.5 1C14.5 1.55228 14.9477 2 15.5 2C17.433 2 19 3.567 19 5.5C19 7.433 17.433 9 15.5 9C14.9477 9 14.5 9.44771 14.5 10C14.5 10.5523 14.9477 11 15.5 11C18.5376 11 21 8.53757 21 5.5C21 2.46243 18.5376 0 15.5 0Z"
        fill={color}
      />
      <Path
        d="M19.0837 14.0157C19.3048 13.5096 19.8943 13.2786 20.4004 13.4997C22.5174 14.4246 24 16.538 24 19V21C24 21.5523 23.5523 22 23 22C22.4477 22 22 21.5523 22 21V19C22 17.3613 21.0145 15.9505 19.5996 15.3324C19.0935 15.1113 18.8625 14.5217 19.0837 14.0157Z"
        fill={color}
      />
      <Path
        d="M6 13C2.68629 13 0 15.6863 0 19V21C0 21.5523 0.447715 22 1 22C1.55228 22 2 21.5523 2 21V19C2 16.7909 3.79086 15 6 15H12C14.2091 15 16 16.7909 16 19V21C16 21.5523 16.4477 22 17 22C17.5523 22 18 21.5523 18 21V19C18 15.6863 15.3137 13 12 13H6Z"
        fill={color}
      />
    </Svg>
  );
}
