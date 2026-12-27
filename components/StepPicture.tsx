import React from "react";
import Svg, { Path } from "react-native-svg";

/** One shape of a drawing made by scripts/drawings: filled, or a line. */
export interface Shape {
  d: string;
  fill?: string;
  stroke?: string;
  width?: number;
  cap?: string;
  /** Moves and sizes the shape: x, y, scale. */
  at?: number[];
}

/** Draws one step of a picture guide. Sharp at every size, and no picture file. */
export default function StepPicture({ box, shapes }: { box: string; shapes: Shape[] }) {
  const [, , width, height] = box.split(" ").map(Number);
  return (
    <Svg viewBox={box} width="100%" style={{ aspectRatio: width / height }}>
      {shapes.map(({ d, fill, stroke, width: lineWidth, cap, at }, i) => (
        <Path
          key={i}
          d={d}
          fill={fill ?? "none"}
          stroke={stroke}
          strokeWidth={lineWidth}
          strokeLinecap={cap as "round" | "butt" | undefined}
          strokeLinejoin="round"
          transform={at ? `translate(${at[0]} ${at[1]}) scale(${at[2]})` : undefined}
        />
      ))}
    </Svg>
  );
}
