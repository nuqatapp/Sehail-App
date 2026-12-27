import React from "react";
import { Linking, StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import Colors from "@/constants/colors";
import PressableSurface from "@/components/PressableSurface";
import { Activity, mapLink } from "@/lib/city-guides";
import { router } from "expo-router";
import { findGuideItem, openGuideItem } from "@/lib/guide-items";

const LOOK = {
  sea: { color: "#0B5C7A", soft: "#E3F0F4" },
  land: { color: "#8A4B14", soft: "#F8EBDC" },
} as const;

/** One thing to do in a city: where, the rules, and what to watch out for. */
export default function ActivityCard({ activity }: { activity: Activity }) {
  const { color, soft } = LOOK[activity.environment];
  return (
    <View style={styles.card}>
      <View style={[styles.head, { backgroundColor: color }]}>
        <Ionicons name={activity.icon as React.ComponentProps<typeof Ionicons>["name"]} size={30} color="#FFFFFF" />
        <View style={styles.flex}>
          <Text accessibilityRole="header" style={styles.title}>{activity.title}</Text>
          <Text style={styles.line}>{activity.line}</Text>
        </View>
      </View>

      <View style={styles.body}>
        {activity.places.map((place) => (
          <PressableSurface
            key={place.name}
            dir="rtl"
            accessibilityLabel={`${place.name}، افتح في الخريطة`}
            baseStyle={styles.place}
            pressedStyle={styles.pressed}
            onPress={() => Linking.openURL(mapLink(place.map))}
          >
            <View style={styles.flex}>
              <Text style={styles.placeName}>{place.name}</Text>
              <Text style={styles.note}>{place.note}</Text>
            </View>
            <View style={[styles.mapButton, { backgroundColor: soft }]}>
              <Ionicons name="map-outline" size={20} color={color} />
            </View>
          </PressableSurface>
        ))}

        <View style={[styles.rules, { backgroundColor: soft }]}>
          {activity.rules.map((rule) => (
            <View key={rule.text} style={styles.rule}>
              <Ionicons name="shield-checkmark" size={18} color={color} style={styles.ruleIcon} />
              <Text style={styles.ruleText}>{rule.text}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.label}>انتبه من</Text>
        <View style={styles.chips}>
          {activity.watchOut.map((id) => {
            const item = findGuideItem(id);
            return item ? (
              <PressableSurface
                key={id}
                dir="rtl"
                accessibilityLabel={`وش تسوي مع ${item.name}`}
                baseStyle={styles.chip}
                pressedStyle={styles.pressed}
                onPress={() => openGuideItem(id)}
              >
                <Text style={styles.chipText}>{item.name}</Text>
              </PressableSurface>
            ) : null;
          })}
        </View>
        <PressableSurface
          dir="rtl"
          accessibilityLabel={`حيوانات ونباتات ${activity.title} بالصور`}
          baseStyle={[styles.photos, { backgroundColor: color }]}
          pressedStyle={styles.pressed}
          onPress={() => router.push({ pathname: "/trip", params: activity.trip })}
        >
          <Ionicons name="images" size={20} color="#FFFFFF" />
          <Text style={styles.photosText}>حيوانات ونباتات المكان بالصور</Text>
        </PressableSurface>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.75 },
  card: {
    borderRadius: 24,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.card.border,
    backgroundColor: Colors.card.background,
  },
  head: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 18, paddingVertical: 14 },
  title: { fontFamily: "Cairo_700Bold", fontSize: 21, lineHeight: 35, color: "#FFFFFF" },
  line: { fontFamily: "Cairo_600SemiBold", fontSize: 14, lineHeight: 24, color: "#FFFFFF" },
  body: { padding: 14, gap: 4 },
  place: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 60,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.card.border,
  },
  placeName: { fontFamily: "Cairo_700Bold", fontSize: 16, lineHeight: 28, color: Colors.text.primary },
  note: { fontFamily: "Cairo_400Regular", fontSize: 14, lineHeight: 24, color: "#555555" },
  mapButton: { width: 44, height: 44, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  rules: { borderRadius: 16, padding: 12, gap: 6, marginTop: 10 },
  rule: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  ruleIcon: { marginTop: 4 },
  ruleText: { flex: 1, fontFamily: "Cairo_600SemiBold", fontSize: 14, lineHeight: 25, color: Colors.text.primary },
  label: { fontFamily: "Cairo_700Bold", fontSize: 14, lineHeight: 24, color: "#A5281B", marginTop: 10 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#E7B8B2",
    backgroundColor: "#FDF1EF",
    alignItems: "center",
    justifyContent: "center",
  },
  photos: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    minHeight: 50,
    marginTop: 12,
    borderRadius: 16,
  },
  photosText: { fontFamily: "Cairo_700Bold", fontSize: 15, lineHeight: 26, color: "#FFFFFF" },
  chipText: { fontFamily: "Cairo_600SemiBold", fontSize: 14, lineHeight: 24, color: "#8E2015" },
});
