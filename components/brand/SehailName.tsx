import React from "react";
import { StyleSheet, Text } from "react-native";

export interface SehailNameProps {
  /** Letter size in points. */
  size: number;
  color?: string;
}

/** The word سهيل in the app's own font, to stand beside the logo. */
export default function SehailName({ size, color = "#EFCF7E" }: SehailNameProps) {
  return <Text style={[styles.name, { fontSize: size, lineHeight: size * 1.7, color }]}>سهيل</Text>;
}

const styles = StyleSheet.create({
  name: { fontFamily: "Cairo_700Bold", writingDirection: "rtl" },
});
