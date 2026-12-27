import React from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import PressableSurface from "@/components/PressableSurface";

export interface HomeTileProps {
  title: string;
  subtitle?: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
  /** Icon colour. The tile tints its icon box with the same colour. */
  color?: string;
  /** Filled tiles are for the few actions someone needs in a hurry. */
  filled?: boolean;
  onPress: () => void;
}

/** One square on the home screen. */
export default function HomeTile({ title, subtitle, icon, color = Colors.primary.green, filled, onPress }: HomeTileProps) {
  return (
    <PressableSurface
      dir="rtl"
      accessibilityLabel={`فتح ${title}`}
      baseStyle={[styles.tile, filled && { backgroundColor: color, borderColor: color }]}
      hoverStyle={styles.hover}
      focusStyle={styles.hover}
      pressedStyle={styles.pressed}
      onPress={() => {
        if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress();
      }}
    >
      <View style={[styles.iconBox, { backgroundColor: filled ? "rgba(255,255,255,0.18)" : `${color}16` }]}>
        <Ionicons name={icon} size={22} color={filled ? "#FFFFFF" : color} />
      </View>
      <Text style={[styles.title, filled && styles.onColor]}>{title}</Text>
      {subtitle ? <Text style={[styles.subtitle, filled && styles.onColorSoft]}>{subtitle}</Text> : null}
    </PressableSurface>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    minHeight: 118,
    padding: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.card.border,
    backgroundColor: Colors.card.background,
  },
  hover: { borderColor: Colors.primary.gold },
  pressed: { opacity: 0.8, transform: [{ scale: 0.98 }] },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  title: { fontFamily: "Cairo_700Bold", fontSize: 15, lineHeight: 25, color: Colors.text.primary },
  subtitle: { fontFamily: "Cairo_400Regular", fontSize: 12, lineHeight: 20, color: Colors.text.secondary },
  onColor: { color: "#FFFFFF" },
  onColorSoft: { color: "rgba(255,255,255,0.88)" },
});
