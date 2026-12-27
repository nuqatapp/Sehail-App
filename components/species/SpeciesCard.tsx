import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Image } from "expo-image";
import { router } from "expo-router";
import Colors from "@/constants/colors";
import PressableSurface from "@/components/PressableSurface";
import { SPECIES_THUMBS } from "@/data/species-thumbs";
import type { Species } from "@/lib/species";
import DangerPill from "./DangerPill";

/** One animal or plant in a list. The tiny picture is inside the app, so it always shows. */
export default function SpeciesCard({ species }: { species: Species }) {
  const thumb = SPECIES_THUMBS[species.id];
  return (
    <PressableSurface
      dir="rtl"
      accessibilityLabel={`افتح ${species.name}`}
      baseStyle={styles.card}
      pressedStyle={styles.pressed}
      onPress={() => router.push({ pathname: "/species", params: { id: species.id } })}
    >
      {thumb ? (
        <Image source={thumb} contentFit="cover" style={styles.picture} />
      ) : (
        <View style={[styles.picture, styles.noPicture]}>
          <Ionicons name={species.kind === "plant" ? "leaf" : "paw"} size={34} color="#7C887C" />
          <Text style={styles.noPictureText}>ما عندنا صورة</Text>
        </View>
      )}
      <View style={styles.words}>
        <Text style={styles.name}>{species.name}</Text>
        <DangerPill level={species.danger} />
      </View>
    </PressableSurface>
  );
}

const styles = StyleSheet.create({
  card: { flexBasis: "47%", flexGrow: 1, maxWidth: "49%", borderRadius: 20, overflow: "hidden", backgroundColor: Colors.card.background },
  pressed: { opacity: 0.8 },
  picture: { width: "100%", aspectRatio: 1, backgroundColor: "#D9DED6" },
  noPicture: { alignItems: "center", justifyContent: "center", gap: 4 },
  noPictureText: { fontFamily: "Cairo_600SemiBold", fontSize: 13, lineHeight: 22, color: "#5B675B" },
  words: { padding: 12, gap: 6, alignItems: "flex-start" },
  name: { fontFamily: "Cairo_700Bold", fontSize: 15, lineHeight: 26, color: Colors.text.primary },
});
