import React, { useId } from "react";
import Svg, { ClipPath, Defs, G, LinearGradient, Path, Rect, Stop } from "react-native-svg";
import { LOGO_PARTS, STAR_BOX, TILE_BOX } from "./logoPaths";

export interface SehailIconProps {
  /** Height in points. */
  size: number;
  /**
   * true: the gold star on its black square, for light backgrounds.
   * false: the gold star alone, for dark backgrounds.
   */
  tile?: boolean;
  accessibilityLabel?: string;
}

/** Sehail's logo, drawn as a vector so it stays sharp at every size. */
export default function SehailIcon({
  size,
  tile = true,
  accessibilityLabel = "شعار تطبيق سهيل",
}: SehailIconProps) {
  // Several logos can be on screen at once, so every gradient needs its own id.
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const box = tile ? TILE_BOX : STAR_BOX;

  return (
    <Svg
      width={(size * box.width) / box.height}
      height={size}
      viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`}
      accessibilityLabel={accessibilityLabel}
    >
      <Defs>
        {LOGO_PARTS.map(({ name, x1, y1, x2, y2, stops }) => (
          <LinearGradient key={name} id={`${name}${id}`} gradientUnits="userSpaceOnUse" x1={x1} y1={y1} x2={x2} y2={y2}>
            {stops.map((color, i) => (
              <Stop key={i} offset={i / (stops.length - 1)} stopColor={color} />
            ))}
          </LinearGradient>
        ))}
        <ClipPath id={`tile${id}`}>
          <Rect {...TILE_BOX} rx={TILE_BOX.width * 0.224} />
        </ClipPath>
      </Defs>
      <G clipPath={tile ? `url(#tile${id})` : undefined}>
        {tile && <Rect {...TILE_BOX} fill="#000000" />}
        {LOGO_PARTS.map(({ name, path }) => (
          <Path key={name} d={path} fill={`url(#${name}${id})`} fillRule="evenodd" />
        ))}
      </G>
    </Svg>
  );
}
