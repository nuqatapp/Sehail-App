import React from "react";
import { FlatList, Linking, Platform, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import PressableSurface from "@/components/PressableSurface";
import { findSpecies, PHOTO_CREDITS } from "@/lib/species";

/** Who took each photo. The licences ask for the name, the licence, the source and our changes. */
export default function PhotoCreditsScreen() {
  const insets = useSafeAreaInsets();
  return (
    <View {...(Platform.OS === "web" ? { dir: "rtl" } : {})} style={styles.container}>
      <FlatList
        data={PHOTO_CREDITS}
        keyExtractor={(c) => c.file}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}
        ListHeaderComponent={
          <Text style={styles.intro}>
            شكرًا لكل مصور شارك صورته. الصور من iNaturalist برخصة تسمح باستخدامها، وعدّلنا مقاسها.
          </Text>
        }
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.name}>{findSpecies(item.species)?.name}</Text>
            <Text style={styles.line}>تصوير {item.author}</Text>
            <Text style={styles.line}>التعديل: {item.changes.join("، ")}</Text>
            <View style={styles.links}>
              <PressableSurface
                dir="rtl"
                accessibilityRole="link"
                accessibilityLabel={`افتح الصورة الأصلية، تصوير ${item.author}`}
                baseStyle={styles.link}
                onPress={() => Linking.openURL(item.page)}
              >
                <Text style={styles.linkText}>الصورة الأصلية</Text>
              </PressableSurface>
              <PressableSurface
                dir="rtl"
                accessibilityRole="link"
                accessibilityLabel={`افتح الرخصة ${item.licence}`}
                baseStyle={styles.link}
                onPress={() => Linking.openURL(item.licenceUrl)}
              >
                <Text style={styles.linkText}>{item.licence}</Text>
              </PressableSurface>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg.primary },
  content: { padding: 14, gap: 10, width: "100%", maxWidth: 560, alignSelf: "center" },
  intro: { fontFamily: "Cairo_600SemiBold", fontSize: 15, lineHeight: 27, color: Colors.text.primary },
  row: { padding: 14, borderRadius: 18, backgroundColor: "#FFFFFF" },
  name: { fontFamily: "Cairo_700Bold", fontSize: 16, lineHeight: 28, color: Colors.text.primary },
  line: { fontFamily: "Cairo_400Regular", fontSize: 14, lineHeight: 24, color: "#555555" },
  links: { flexDirection: "row", gap: 18 },
  link: { minHeight: 44, justifyContent: "center" },
  linkText: { fontFamily: "Cairo_600SemiBold", fontSize: 14, lineHeight: 24, color: "#2B5D8A" },
});
