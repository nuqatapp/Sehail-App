import React, { useId } from "react";
import Svg, { ClipPath, Defs, G, LinearGradient, Path, Rect, Stop } from "react-native-svg";
import {
  LogoOption,
  NAME_IN_ICON,
  STAR_LINE,
  STAR_LINE_S,
  STAR_SOLID,
  STAR_SOLID_LIGHT,
  VALLEY,
  VALLEY_STAR,
} from "./logoPaths";

const BACKGROUND: Record<LogoOption, [string, string, string]> = {
  1: ["#000000", "#000000", "#000000"],
  2: ["#0A7A44", "#056838", "#00552B"],
  3: ["#03150F", "#06402A", "#0B7043"],
  4: ["#0A7A44", "#056838", "#00552B"],
};

export interface SehailIconProps {
  option: LogoOption;
  size: number;
  accessibilityLabel?: string;
}

/** The app icon drawn as a vector, so it stays sharp at every size. */
export default function SehailIcon({
  option,
  size,
  accessibilityLabel = "شعار تطبيق سهيل",
}: SehailIconProps) {
  // Several icons can be on screen at once, so every gradient needs its own id.
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [top, middle, bottom] = BACKGROUND[option];
  const gold = `url(#gold${id})`;

  return (
    <Svg width={size} height={size} viewBox="0 0 1024 1024" accessibilityLabel={accessibilityLabel}>
      <Defs>
        <LinearGradient id={`bg${id}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={top} />
          <Stop offset="0.55" stopColor={middle} />
          <Stop offset="1" stopColor={bottom} />
        </LinearGradient>
        <LinearGradient id={`gold${id}`} gradientUnits="userSpaceOnUse" x1="100" y1="60" x2="924" y2="940">
          <Stop offset="0" stopColor="#FBF0C4" />
          <Stop offset="0.5" stopColor="#EFCF7E" />
          <Stop offset="1" stopColor="#D9A94A" />
        </LinearGradient>
        <ClipPath id={`tile${id}`}>
          <Rect width={1024} height={1024} rx={229} />
        </ClipPath>
        <ClipPath id={`cut${id}`}>
          <Path d="M0 0H1024V640H0ZM0 846H1024V1024H0Z" />
        </ClipPath>
        <ClipPath id={`star${id}`}>
          <Path d={STAR_SOLID} />
        </ClipPath>
      </Defs>
      <G clipPath={`url(#tile${id})`}>
        <Rect width={1024} height={1024} fill={`url(#bg${id})`} />
        {option === 1 && (
          <>
            <Path clipPath={`url(#cut${id})`} d={STAR_LINE} fill={gold} fillRule="evenodd" />
            <Path d={STAR_LINE_S} fill={gold} />
          </>
        )}
        {option === 2 && (
          <G clipPath={`url(#star${id})`}>
            <Rect width={1024} height={1024} fill="#CC9A43" />
            <Path d={STAR_SOLID_LIGHT} fill="#F9DD9A" />
          </G>
        )}
        {option === 3 && (
          <G transform="translate(26 26) scale(0.95)">
            <Path d={VALLEY} fill={gold} />
            <Path d={VALLEY_STAR} fill={gold} />
          </G>
        )}
        {option === 4 && <Path d={NAME_IN_ICON} fill={gold} />}
      </G>
    </Svg>
  );
}
