import React, { useState } from "react";
import { ActivityIndicator, Linking, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import PressableSurface from "@/components/PressableSurface";
import ActivityCard from "@/components/place/ActivityCard";
import { CITY_GUIDES, CityGuide, recognise, townOf } from "@/lib/city-guides";
import { numbersFor } from "@/lib/emergency-numbers";
import { findRegion, formatDistance, LatLng } from "@/lib/geo";
import { findMe } from "@/lib/position";
import { saudiClock, sunTimes } from "@/lib/sun";

type Status = "idle" | "searching" | "denied" | "unavailable";

/** Within this distance of the middle of a city we say "you are in it". */
const IN_CITY_KM = 30;

function sunLine(here: LatLng, now: Date): string {
  const { sunrise, sunset } = sunTimes(here, now);
  return `الشروق ${saudiClock(sunrise)}، والغروب ${saudiClock(sunset)}`;
}

/**
 * وين أنا؟: recognises the city and says what to do there.
 * One tap, a rough place, and nothing is sent. Anyone who prefers not to use
 * location picks the city from the list and gets the same page.
 */
export default function WhereAmIScreen() {
  const insets = useSafeAreaInsets();
  const [status, setStatus] = useState<Status>("idle");
  const [here, setHere] = useState<LatLng | null>(null);
  const [picked, setPicked] = useState<CityGuide | null>(null);

  const locate = async () => {
    setStatus("searching");
    const result = await findMe();
    if (result.ok) {
      setPicked(null);
      setHere(result.position);
      setStatus("idle");
    } else {
      setStatus(result.reason);
    }
  };

  const pick = (guide: CityGuide) => {
    setStatus("idle");
    setHere(null);
    setPicked(guide);
  };

  const answer = here ? recognise(here) : null;
  const guide = picked ?? answer?.guide ?? null;
  const place = here ?? (picked ? townOf(picked) : null);
  const region = here ? findRegion(here) : place ? findRegion(place) : null;
  const abroad = here !== null && !region;

  const title = picked
    ? picked.town
    : abroad
      ? "أنت خارج السعودية"
      : answer
        ? answer.km <= IN_CITY_KM
          ? `أنت في ${answer.town.name}`
          : `أنت قريب من ${answer.town.name}`
        : "";

  return (
    <View {...(Platform.OS === "web" ? { dir: "rtl" } : {})} style={styles.container}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}>
        <View style={styles.hero}>
          {place ? (
            <>
              <Text accessibilityRole="header" style={styles.city}>{title}</Text>
              {answer && !abroad && answer.km > IN_CITY_KM && (
                <Text style={styles.heroText}>
                  {formatDistance(answer.km)} {answer.directionFromTown} {answer.town.name}
                </Text>
              )}
              {!abroad && <Text style={styles.heroText}>{sunLine(place, new Date())}</Text>}
            </>
          ) : (
            <>
              <Text style={styles.city}>وين أنت الحين؟</Text>
              <Text style={styles.heroText}>نعرف مدينتك، ونقول لك وش تسوي فيها.</Text>
            </>
          )}

          <PressableSurface
            dir="rtl"
            accessibilityLabel="حدد مدينتي"
            accessibilityState={{ busy: status === "searching" }}
            disabled={status === "searching"}
            baseStyle={styles.mainButton}
            pressedStyle={styles.pressed}
            onPress={locate}
          >
            {status === "searching" ? (
              <ActivityIndicator color="#062A1D" />
            ) : (
              <Ionicons name="locate" size={20} color="#062A1D" />
            )}
            <Text style={styles.mainButtonText}>{status === "searching" ? "لحظة..." : "حدد مدينتي"}</Text>
          </PressableSurface>

          <Text style={styles.heroText}>أو اختر مدينة</Text>
          <View style={styles.cities}>
            {CITY_GUIDES.map((g) => (
              <PressableSurface
                key={g.id}
                dir="rtl"
                accessibilityLabel={`اختر ${g.town}`}
                accessibilityState={{ selected: guide?.id === g.id }}
                baseStyle={[styles.cityChip, guide?.id === g.id && styles.cityChipOn]}
                pressedStyle={styles.pressed}
                onPress={() => pick(g)}
              >
                <Text style={[styles.cityChipText, guide?.id === g.id && styles.cityChipTextOn]}>{g.town}</Text>
              </PressableSurface>
            ))}
          </View>

          <View style={styles.privacy}>
            <Ionicons name="lock-closed" size={14} color="#EFCF7E" />
            <Text style={styles.privacyText}>مكانك يبقى في جوالك. ما نرسله لأحد.</Text>
          </View>
        </View>

        {status === "denied" && (
          <Text style={styles.notice}>ما أخذنا إذن الموقع، وما فيه مشكلة. اختر مدينتك من فوق.</Text>
        )}
        {status === "unavailable" && (
          <Text style={styles.notice}>ما قدرنا نعرف مكانك الحين. اختر مدينتك من فوق.</Text>
        )}

        {answer && !answer.guide && !abroad && (
          <View style={styles.missing}>
            <Text style={styles.missingTitle}>دليل {answer.town.name} ما جهز للحين</Text>
            {answer.closest && (
              <PressableSurface
                dir="rtl"
                accessibilityLabel={`افتح دليل ${answer.closest.guide.town}`}
                baseStyle={styles.missingButton}
                pressedStyle={styles.pressed}
                onPress={() => pick(answer.closest!.guide)}
              >
                <Text style={styles.missingButtonText}>
                  أقرب دليل جاهز: {answer.closest.guide.town}، {formatDistance(answer.closest.km)}
                </Text>
              </PressableSurface>
            )}
          </View>
        )}

        {guide?.activities.map((activity) => <ActivityCard key={activity.id} activity={activity} />)}

        {guide && (
          <View style={styles.rain}>
            <Ionicons name="thunderstorm" size={28} color="#FFFFFF" />
            <View style={styles.flex}>
              {guide.safety.map((line) => (
                <Text key={line.text} style={styles.rainText}>{line.text}</Text>
              ))}
            </View>
          </View>
        )}

        {place && !abroad && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>لو احتجت فزعة هنا</Text>
            <View style={styles.numbers}>
              {numbersFor(region).map((n) => (
                <PressableSurface
                  key={n.number}
                  dir="rtl"
                  accessibilityLabel={`اتصل على ${n.number}، ${n.name}`}
                  baseStyle={styles.number}
                  pressedStyle={styles.pressed}
                  onPress={() => Linking.openURL(`tel:${n.number}`)}
                >
                  <Text style={styles.numberText}>{n.number}</Text>
                  <Text style={styles.numberName}>{n.name}</Text>
                </PressableSurface>
              ))}
            </View>
          </View>
        )}

        {guide && (
          <>
            <PressableSurface
              dir="rtl"
              accessibilityLabel="جهّز أغراضك"
              baseStyle={styles.prepare}
              pressedStyle={styles.pressed}
              onPress={() => router.push("/prep-gear")}
            >
              <Ionicons name="briefcase" size={20} color="#FFFFFF" />
              <Text style={styles.prepareText}>جهّز أغراضك</Text>
            </PressableSurface>
            <View style={styles.sources}>
              <Text style={styles.sourceTitle}>المصادر، آخر مراجعة {guide.checked.split("-").reverse().join("/")}</Text>
              {Object.values(guide.sources).map((s) => (
                <Text key={s.url} style={styles.source}>{s.name}</Text>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg.primary },
  content: { padding: 14, gap: 14, width: "100%", maxWidth: 640, alignSelf: "center" },
  flex: { flex: 1 },
  pressed: { opacity: 0.8 },
  hero: { padding: 20, borderRadius: 26, backgroundColor: "#06301F", gap: 6 },
  city: { fontFamily: "Cairo_700Bold", fontSize: 28, lineHeight: 46, color: "#FFFFFF" },
  heroText: { fontFamily: "Cairo_600SemiBold", fontSize: 15, lineHeight: 26, color: "#E4EFE8" },
  mainButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    minHeight: 54,
    marginTop: 8,
    marginBottom: 6,
    borderRadius: 18,
    backgroundColor: "#EFCF7E",
  },
  mainButtonText: { fontFamily: "Cairo_700Bold", fontSize: 17, lineHeight: 29, color: "#062A1D" },
  cities: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  cityChip: {
    minHeight: 44,
    paddingHorizontal: 22,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  cityChipOn: { backgroundColor: "#FFFFFF", borderColor: "#FFFFFF" },
  cityChipText: { fontFamily: "Cairo_700Bold", fontSize: 15, lineHeight: 26, color: "#FFFFFF" },
  cityChipTextOn: { color: "#06301F" },
  privacy: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 8 },
  privacyText: { fontFamily: "Cairo_600SemiBold", fontSize: 13, lineHeight: 22, color: "#EFCF7E" },
  notice: {
    padding: 14,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#FDF1E3",
    fontFamily: "Cairo_600SemiBold",
    fontSize: 15,
    lineHeight: 26,
    color: "#6B3F0A",
  },
  missing: { padding: 16, borderRadius: 20, backgroundColor: "#FDF1E3", gap: 8 },
  missingTitle: { fontFamily: "Cairo_700Bold", fontSize: 16, lineHeight: 28, color: "#6B3F0A" },
  missingButton: { minHeight: 46, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: "#6B3F0A" },
  missingButtonText: { fontFamily: "Cairo_700Bold", fontSize: 14, lineHeight: 24, color: "#FFFFFF" },
  rain: { flexDirection: "row", alignItems: "center", gap: 14, padding: 16, borderRadius: 20, backgroundColor: "#24405A" },
  rainText: { fontFamily: "Cairo_600SemiBold", fontSize: 15, lineHeight: 27, color: "#FFFFFF" },
  card: {
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.card.border,
    backgroundColor: Colors.card.background,
    gap: 8,
  },
  cardTitle: { fontFamily: "Cairo_700Bold", fontSize: 16, lineHeight: 28, color: Colors.text.primary },
  numbers: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  number: { flexGrow: 1, flexBasis: 90, paddingVertical: 10, borderRadius: 16, alignItems: "center", backgroundColor: "#C0392B" },
  numberText: { fontFamily: "Cairo_700Bold", fontSize: 24, lineHeight: 36, color: "#FFFFFF" },
  numberName: { fontFamily: "Cairo_600SemiBold", fontSize: 12, lineHeight: 20, color: "#FFFFFF", textAlign: "center" },
  prepare: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    minHeight: 54,
    borderRadius: 18,
    backgroundColor: Colors.primary.green,
  },
  prepareText: { fontFamily: "Cairo_700Bold", fontSize: 16, lineHeight: 28, color: "#FFFFFF" },
  sources: { gap: 2, paddingHorizontal: 4 },
  sourceTitle: { fontFamily: "Cairo_700Bold", fontSize: 12, lineHeight: 20, color: "#666666" },
  source: { writingDirection: "rtl", fontFamily: "Cairo_400Regular", fontSize: 12, lineHeight: 20, color: "#666666" },
});
