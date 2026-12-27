import React, { useState } from "react";
import { Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import PressableSurface from "@/components/PressableSurface";
import StepPicture from "@/components/StepPicture";
import guides from "@/data/how-to.json";

/** كيف تسوي؟: short guides with one drawing for each step. All inside the app. */
export default function HowToScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [openId, setOpenId] = useState(id ?? guides[0].id);
  const guide = guides.find((g) => g.id === openId) ?? guides[0];

  return (
    <View {...(Platform.OS === "web" ? { dir: "rtl" } : {})} style={styles.container}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}>
        <View style={styles.tabs}>
          {guides.map((g) => {
            const on = g.id === guide.id;
            return (
              <PressableSurface
                key={g.id}
                dir="rtl"
                accessibilityLabel={g.title}
                accessibilityState={{ selected: on }}
                baseStyle={[styles.tab, on && styles.tabOn]}
                onPress={() => setOpenId(g.id)}
              >
                <Ionicons name={g.icon as React.ComponentProps<typeof Ionicons>["name"]} size={20} color={on ? "#FFFFFF" : Colors.primary.green} />
                <Text style={[styles.tabText, on && styles.tabTextOn]}>{g.title}</Text>
              </PressableSurface>
            );
          })}
        </View>

        <View>
          <Text accessibilityRole="header" style={styles.title}>{guide.line}</Text>
          <Text style={styles.use}>{guide.use}</Text>
        </View>

        {guide.steps.map((step, i) => (
          <View key={step.text} style={styles.step}>
            <View accessible accessibilityRole="image" accessibilityLabel={step.text} style={[styles.picture, { backgroundColor: guide.colour }]}>
              <View style={guide.id === "bowline" ? styles.tall : styles.wide}>
                <StepPicture box={step.box} shapes={step.shapes} />
              </View>
            </View>
            <View style={styles.words}>
              <View style={styles.number}>
                <Text style={styles.numberText}>{(i + 1).toLocaleString("ar-EG")}</Text>
              </View>
              <Text style={styles.stepText}>{step.text}</Text>
            </View>
          </View>
        ))}

        <View style={styles.warning}>
          <Ionicons name="warning" size={24} color="#FFFFFF" />
          <Text style={styles.warningText}>{guide.warning}</Text>
        </View>

        <Text style={styles.sources}>المصادر: {guide.sources.map((s) => s.name).join("، ")}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg.primary },
  content: { padding: 14, gap: 14, width: "100%", maxWidth: 560, alignSelf: "center" },
  tabs: { flexDirection: "row", gap: 8 },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minHeight: 50,
    paddingHorizontal: 8,
    borderRadius: 16,
    backgroundColor: "#E2EBE3",
  },
  tabOn: { backgroundColor: Colors.primary.green },
  tabText: { fontFamily: "Cairo_700Bold", fontSize: 14, lineHeight: 24, color: Colors.primary.green },
  tabTextOn: { color: "#FFFFFF" },
  title: { fontFamily: "Cairo_700Bold", fontSize: 21, lineHeight: 36, color: Colors.text.dark },
  use: { fontFamily: "Cairo_600SemiBold", fontSize: 15, lineHeight: 26, color: "#555555" },
  step: { borderRadius: 24, overflow: "hidden", backgroundColor: "#FFFFFF" },
  picture: { alignItems: "center" },
  tall: { width: "62%" },
  wide: { width: "100%" },
  words: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14 },
  number: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", backgroundColor: "#EFCF7E" },
  numberText: { fontFamily: "Cairo_700Bold", fontSize: 18, lineHeight: 30, color: "#062A1D" },
  stepText: { flex: 1, fontFamily: "Cairo_600SemiBold", fontSize: 16, lineHeight: 28, color: Colors.text.primary },
  warning: { flexDirection: "row", alignItems: "center", gap: 12, padding: 16, borderRadius: 20, backgroundColor: "#A5281B" },
  warningText: { flex: 1, fontFamily: "Cairo_600SemiBold", fontSize: 15, lineHeight: 27, color: "#FFFFFF" },
  sources: { fontFamily: "Cairo_400Regular", fontSize: 12, lineHeight: 21, color: "#666666" },
});
