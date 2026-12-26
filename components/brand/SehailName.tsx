import React from "react";
import Svg, { Path } from "react-native-svg";
import { NAME, NAME_BOX } from "./logoPaths";

export interface SehailNameProps {
  height: number;
  color?: string;
}

/** The word سهيل with the gold star standing on the lam. */
export default function SehailName({ height, color = "#EFCF7E" }: SehailNameProps) {
  return (
    <Svg
      width={(height * NAME_BOX.width) / NAME_BOX.height}
      height={height}
      viewBox={`${NAME_BOX.x} ${NAME_BOX.y} ${NAME_BOX.width} ${NAME_BOX.height}`}
      accessibilityLabel="سهيل"
    >
      <Path d={NAME} fill={color} />
    </Svg>
  );
}
