import React, { useState } from "react";
import { Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import PressableSurface from "@/components/PressableSurface";
import SpeciesCard from "@/components/species/SpeciesCard";
import { Habitat, sizeText } from "@/lib/species";
import {
  downloadTrip, freedBy, HABITATS, isHabitat, missingFrom, REGIONS, regionsWith, removeTrip, totalBytes, Trip,
  tripKey, tripName, tripPhotos, tripSpecies, useTrips,
} from "@/lib/trips";

const number = (n: number) => n.toLocaleString("ar-EG");

/**
 * رحلتك: pick where you are going, see what to watch out for there, and take
 * the photos with you. After the trip one tap removes them.
 */
export default function TripScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ habitat?: string; region?: string }>();
  const [habitat, setHabitat] = useState<Habitat>(isHabitat(params.habitat) ? params.habitat : "desert");
  const [region, setRegion] = useState(REGIONS.find((r) => r.id === params.region)?.id ?? "makkah");
  const state = useTrips();

  const pickHabitat = (next: Habitat) => {
    setHabitat(next);
    // Not every region has a sea.
    const regions = regionsWith(next);
    if (!regions.some((r) => r.id === region)) setRegion(regions[0].id);
  };

  const trip: Trip = { habitat, region };
  const look = HABITATS.find((h) => h.id === habitat)!;
  const list = tripSpecies(trip);
  const others = state.trips.filter((t) => tripKey(t) !== tripKey(trip));

  return (
    <View {...(Platform.OS === "web" ? { dir: "rtl" } : {})} style={styles.container}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}>
        <Text accessibilityRole="header" style={styles.title}>وين رايح؟</Text>
        <View style={styles.habitats}>
          {HABITATS.map((h) => {
            const on = h.id === habitat;
            return (
              <PressableSurface
                key={h.id}
                dir="rtl"
                accessibilityLabel={h.name}
                accessibilityState={{ selected: on }}
                baseStyle={[styles.habitat, on && { backgroundColor: h.color, borderColor: h.color }]}
                pressedStyle={styles.pressed}
                onPress={() => pickHabitat(h.id)}
              >
                <Ionicons name={h.icon} size={26} color={on ? "#FFFFFF" : h.color} />
                <Text style={[styles.habitatText, on && styles.onColor]}>{h.name}</Text>
              </PressableSurface>
            );
          })}
        </View>
        <View style={styles.regions}>
          {regionsWith(habitat).map((r) => {
            const on = r.id === region;
            return (
              <PressableSurface
                key={r.id}
                dir="rtl"
                accessibilityLabel={r.name}
                accessibilityState={{ selected: on }}
                baseStyle={[styles.region, on && styles.regionOn]}
                pressedStyle={styles.pressed}
                onPress={() => setRegion(r.id)}
              >
                <Text style={[styles.regionText, on && styles.onColor]}>{r.name}</Text>
              </PressableSurface>
            );
          })}
        </View>

        <TripPhotos trip={trip} color={look.color} />

        <Text style={styles.title}>انتبه من {number(list.length)} هناك</Text>
        <View style={styles.grid}>
          {list.map((s) => <SpeciesCard key={s.id} species={s} />)}
        </View>

        {others.length > 0 && (
          <>
            <Text style={styles.title}>صور رحلات ثانية في جوالك</Text>
            {others.map((t) => <SavedTrip key={tripKey(t)} trip={t} />)}
          </>
        )}

        <PressableSurface
          dir="rtl"
          accessibilityLabel="مين صوّر هالصور؟"
          baseStyle={styles.credits}
          pressedStyle={styles.pressed}
          onPress={() => router.push("/photo-credits")}
        >
          <Text style={styles.creditsText}>مين صوّر هالصور؟</Text>
        </PressableSurface>
      </ScrollView>
    </View>
  );
}

/** The size, the download, how far it is, and the way to remove it. */
function TripPhotos({ trip, color }: { trip: Trip; color: string }) {
  const { loaded, trips, saved, busy, failed } = useTrips();
  const key = tripKey(trip);
  const kept = trips.some((t) => tripKey(t) === key);
  const missing = missingFrom(trip, saved);
  const downloading = busy?.key === key;

  if (!loaded) return <View style={[styles.photos, { backgroundColor: color, minHeight: 150 }]} />;

  if (kept && missing.length === 0 && !downloading) {
    return (
      <View style={[styles.photos, { backgroundColor: color }]}>
        <View style={styles.line}>
          <Ionicons name="checkmark-circle" size={28} color="#FFFFFF" />
          <Text style={styles.photosTitle}>صور رحلتك في جوالك</Text>
        </View>
        <Text style={styles.photosText}>تفتح بدون نت. لو رجعت، احذفها وتبقى أونلاين.</Text>
        <RemoveButton trip={trip} />
      </View>
    );
  }

  return (
    <View style={[styles.photos, { backgroundColor: color }]}>
      <Text style={styles.photosTitle}>{number(tripPhotos(trip).length)} صورة لرحلتك</Text>
      <Text style={styles.photosText}>
        {failed === key ? "وقف التنزيل. تأكد من النت، ونكمل من مكان ما وقفنا." : "الكلام دايم في جوالك. نزّل الصور قبل ما تطلع وتفتح بدون نت."}
      </Text>
      {downloading ? (
        <View accessibilityLiveRegion="polite" style={styles.progressBox}>
          <View style={styles.track}>
            <View style={[styles.bar, { width: `${(busy.done / busy.total) * 100}%` }]} />
          </View>
          <Text style={styles.photosText}>{number(busy.done)} من {number(busy.total)}</Text>
        </View>
      ) : (
        <PressableSurface
          dir="rtl"
          accessibilityLabel={`نزّل الصور، ${sizeText(totalBytes(missing))}`}
          accessibilityState={{ disabled: busy !== null }}
          disabled={busy !== null}
          baseStyle={[styles.button, busy !== null && styles.waiting]}
          pressedStyle={styles.pressed}
          onPress={() => downloadTrip(trip)}
        >
          <Ionicons name="download" size={22} color="#062A1D" />
          <Text style={styles.buttonText}>
            {kept ? "كمّل" : "نزّل الصور"}، {sizeText(totalBytes(missing))}
          </Text>
        </PressableSurface>
      )}
      {kept && !downloading && <RemoveButton trip={trip} />}
    </View>
  );
}

function RemoveButton({ trip }: { trip: Trip }) {
  const state = useTrips();
  return (
    <PressableSurface
      dir="rtl"
      accessibilityLabel={`احذف صور ${tripName(trip)} من جوالي`}
      disabled={state.busy !== null}
      baseStyle={styles.remove}
      pressedStyle={styles.pressed}
      onPress={() => removeTrip(trip)}
    >
      <Ionicons name="trash-outline" size={20} color="#FFFFFF" />
      <Text style={styles.removeText}>احذفها من جوالي، {sizeText(freedBy(trip, state))}</Text>
    </PressableSurface>
  );
}

function SavedTrip({ trip }: { trip: Trip }) {
  const color = HABITATS.find((h) => h.id === trip.habitat)!.color;
  return (
    <View style={[styles.photos, { backgroundColor: color }]}>
      <Text style={styles.photosTitle}>{tripName(trip)}</Text>
      <RemoveButton trip={trip} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg.primary },
  content: { padding: 14, gap: 14, width: "100%", maxWidth: 640, alignSelf: "center" },
  pressed: { opacity: 0.8 },
  title: { fontFamily: "Cairo_700Bold", fontSize: 21, lineHeight: 36, color: Colors.text.dark },
  onColor: { color: "#FFFFFF" },
  habitats: { flexDirection: "row", gap: 10 },
  habitat: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 14,
    gap: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.card.border,
    backgroundColor: "#FFFFFF",
  },
  habitatText: { fontFamily: "Cairo_700Bold", fontSize: 16, lineHeight: 28, color: Colors.text.primary },
  regions: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  region: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  regionOn: { backgroundColor: Colors.primary.green, borderColor: Colors.primary.green },
  regionText: { fontFamily: "Cairo_600SemiBold", fontSize: 14, lineHeight: 24, color: Colors.text.primary },
  photos: { padding: 18, borderRadius: 24, gap: 8 },
  line: { flexDirection: "row", alignItems: "center", gap: 8 },
  photosTitle: { fontFamily: "Cairo_700Bold", fontSize: 19, lineHeight: 33, color: "#FFFFFF" },
  photosText: { fontFamily: "Cairo_600SemiBold", fontSize: 15, lineHeight: 27, color: "#FFFFFF" },
  progressBox: { gap: 4 },
  track: { height: 12, borderRadius: 6, overflow: "hidden", backgroundColor: "rgba(255, 255, 255, 0.3)" },
  bar: { height: 12, borderRadius: 6, backgroundColor: "#EFCF7E" },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    minHeight: 54,
    borderRadius: 18,
    backgroundColor: "#EFCF7E",
  },
  waiting: { opacity: 0.5 },
  buttonText: { fontFamily: "Cairo_700Bold", fontSize: 17, lineHeight: 29, color: "#062A1D" },
  remove: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    minHeight: 48,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.6)",
  },
  removeText: { fontFamily: "Cairo_700Bold", fontSize: 15, lineHeight: 26, color: "#FFFFFF" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  credits: { minHeight: 44, alignItems: "center", justifyContent: "center" },
  creditsText: { fontFamily: "Cairo_600SemiBold", fontSize: 14, lineHeight: 24, color: "#2B5D8A" },
});
