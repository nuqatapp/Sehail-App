import React from "react";
import { Linking, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import PressableSurface from "@/components/PressableSurface";
import DangerPill from "@/components/species/DangerPill";
import SpeciesPhoto from "@/components/species/SpeciesPhoto";
import { findSpecies, sourcesOf } from "@/lib/species";

/** One dangerous animal or plant: photos, the danger, and the first step. */
export default function SpeciesScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const species = findSpecies(id);

  if (!species) {
    return (
      <View style={[styles.container, styles.empty]}>
        <Text style={styles.body}>ما لقينا هذي الصفحة.</Text>
      </View>
    );
  }

  const sources = [...new Set([...species.firstStepSources, ...species.sources])];

  return (
    <View {...(Platform.OS === "web" ? { dir: "rtl" } : {})} style={styles.container}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}>
        <View style={styles.head}>
          <Text accessibilityRole="header" style={styles.name}>{species.name}</Text>
          {species.otherName ? <Text style={styles.other}>ويسمونه: {species.otherName}</Text> : null}
          <DangerPill level={species.danger} />
        </View>

        {species.photos.length ? (
          species.photos.map((photo) => <SpeciesPhoto key={photo.file} species={species} photo={photo} />)
        ) : (
          <Text style={styles.noPhoto}>ما لقينا صورة نقدر نستخدمها. اقرأ الوصف زين.</Text>
        )}

        <View style={styles.card}>
          <Text style={styles.body}>{species.about}</Text>
          {species.note ? <Text style={styles.note}>{species.note}</Text> : null}
        </View>

        {species.firstStep && (
          <View style={styles.first}>
            <Text style={styles.firstTitle}>أول خطوة</Text>
            <Text style={styles.firstText}>{species.firstStep}</Text>
            {species.firstStep.includes("997") && (
              <PressableSurface
                dir="rtl"
                accessibilityLabel="اتصل بالإسعاف 997"
                baseStyle={styles.call}
                pressedStyle={styles.pressed}
                onPress={() => Linking.openURL("tel:997")}
              >
                <Ionicons name="call" size={20} color="#A5281B" />
                <Text style={styles.callText}>اتصل 997</Text>
              </PressableSurface>
            )}
          </View>
        )}

        <View style={styles.sources}>
          <Text style={styles.sourceTitle}>المصادر</Text>
          {sourcesOf(sources).map((s) => (
            <Text key={s.url} accessibilityRole="link" style={styles.source} onPress={() => Linking.openURL(s.url)}>
              {s.name}
            </Text>
          ))}
          <Text style={styles.scientific}>{species.scientific}</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg.primary },
  empty: { alignItems: "center", justifyContent: "center" },
  content: { padding: 14, gap: 14, width: "100%", maxWidth: 560, alignSelf: "center" },
  pressed: { opacity: 0.8 },
  head: { gap: 4 },
  name: { fontFamily: "Cairo_700Bold", fontSize: 26, lineHeight: 44, color: Colors.text.dark },
  other: { fontFamily: "Cairo_600SemiBold", fontSize: 15, lineHeight: 26, color: "#555555" },
  noPhoto: { fontFamily: "Cairo_600SemiBold", fontSize: 15, lineHeight: 26, color: "#555555" },
  card: { padding: 16, borderRadius: 20, backgroundColor: "#FFFFFF", gap: 6 },
  body: { fontFamily: "Cairo_600SemiBold", fontSize: 17, lineHeight: 31, color: Colors.text.primary },
  note: { fontFamily: "Cairo_400Regular", fontSize: 14, lineHeight: 25, color: "#555555" },
  first: { padding: 16, borderRadius: 20, backgroundColor: "#A5281B", gap: 8 },
  firstTitle: { fontFamily: "Cairo_700Bold", fontSize: 18, lineHeight: 31, color: "#FFFFFF" },
  firstText: { fontFamily: "Cairo_600SemiBold", fontSize: 16, lineHeight: 30, color: "#FFFFFF" },
  call: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    minHeight: 50,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
  },
  callText: { fontFamily: "Cairo_700Bold", fontSize: 16, lineHeight: 28, color: "#A5281B" },
  sources: { gap: 2, paddingHorizontal: 4 },
  sourceTitle: { fontFamily: "Cairo_700Bold", fontSize: 13, lineHeight: 22, color: "#555555" },
  source: { writingDirection: "rtl", paddingVertical: 4, fontFamily: "Cairo_400Regular", fontSize: 13, lineHeight: 22, color: "#2B5D8A" },
  scientific: { writingDirection: "rtl", marginTop: 6, fontFamily: "Cairo_400Regular", fontSize: 12, lineHeight: 20, color: "#666666" },
});
