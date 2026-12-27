import React from "react";
import { StyleSheet, Text, View } from "react-native";
import type { Species } from "@/lib/species";

const LOOK = {
  high: { text: "خطر عالي", color: "#A5281B" },
  medium: { text: "خطر متوسط", color: "#8A4B14" },
  low: { text: "خطر منخفض", color: "#1F5E86" },
} as const;

/** How dangerous it is, in words as well as colour. */
export default function DangerPill({ level }: { level: Species["danger"] }) {
  const { text, color } = LOOK[level];
  return (
    <View style={[styles.pill, { backgroundColor: color }]}>
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { alignSelf: "flex-start", paddingHorizontal: 12, paddingVertical: 2, borderRadius: 14 },
  text: { fontFamily: "Cairo_700Bold", fontSize: 12, lineHeight: 21, color: "#FFFFFF" },
});
