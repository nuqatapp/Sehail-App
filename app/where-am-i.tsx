import React, { ReactNode, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Linking, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import PressableSurface from "@/components/PressableSurface";
import { numbersFor } from "@/lib/emergency-numbers";
import {
  bearing,
  directionName,
  distanceKm,
  findRegion,
  formatCoords,
  formatDistance,
  LatLng,
  nearestTowns,
} from "@/lib/geo";
import { findMe, followHeading, followMe, Position } from "@/lib/position";
import { loadCar, saveCar, SavedPoint } from "@/lib/saved-points";
import { saudiClock, sunTimes } from "@/lib/sun";

/** TEST ONLY: places to try the screen with, without leaving home. Remove before release. */
const EXAMPLES: { name: string; at: LatLng }[] = [
  { name: "بر شمال الطائف", at: { lat: 21.6, lng: 40.5 } },
  { name: "جبال عسير", at: { lat: 18.6, lng: 42.2 } },
  { name: "بحر ينبع", at: { lat: 24.0, lng: 37.7 } },
];

type Status = "idle" | "searching" | "denied" | "unavailable";

function Card({ children, tint }: { children: ReactNode; tint?: string }) {
  return <View style={[styles.card, tint ? { backgroundColor: tint, borderColor: tint } : null]}>{children}</View>;
}

function sunsetLine(here: LatLng, now: Date): string {
  const { sunrise, sunset } = sunTimes(here, now);
  if (now < sunrise) return `الشروق ${saudiClock(sunrise)}`;
  if (now > sunset) return `الشمس غابت ${saudiClock(sunset)}`;
  const left = Math.round((sunset.getTime() - now.getTime()) / 60_000);
  const text = left >= 60 ? `${Math.floor(left / 60)} س و ${left % 60} د` : `${left} دقيقة`;
  return `الغروب ${saudiClock(sunset)}، باقي ${text}`;
}

/**
 * وين أنا؟: where you are, who to call there, and the way back to the car.
 * Works with no internet. The position never leaves the phone unless the
 * person copies the message and sends it themselves.
 */
export default function WhereAmIScreen() {
  const insets = useSafeAreaInsets();
  const [status, setStatus] = useState<Status>("idle");
  const [here, setHere] = useState<Position | null>(null);
  const [isExample, setIsExample] = useState(false);
  const [car, setCar] = useState<SavedPoint | null>(null);
  const [following, setFollowing] = useState(false);
  const [heading, setHeading] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const stops = useRef<(() => void)[]>([]);

  const stopFollowing = () => {
    stops.current.forEach((stop) => stop());
    stops.current = [];
    setFollowing(false);
    setHeading(null);
  };

  useEffect(() => {
    loadCar().then(setCar);
    // Leaving the screen always turns the GPS off.
    return () => stops.current.forEach((stop) => stop());
  }, []);

  const locate = async () => {
    stopFollowing();
    setStatus("searching");
    const result = await findMe();
    if (result.ok) {
      setHere(result.position);
      setIsExample(false);
      setStatus("idle");
    } else {
      setStatus(result.reason);
    }
  };

  const startReturn = async () => {
    setFollowing(true);
    try {
      stops.current.push(await followMe(setHere));
      if (Platform.OS !== "web") stops.current.push(await followHeading(setHeading));
    } catch {
      stopFollowing();
      setStatus("unavailable");
    }
  };

  const copyMessage = async () => {
    if (!here) return;
    const near = nearestTowns(here, 1)[0];
    await Clipboard.setStringAsync(
      `موقعي: ${formatCoords(here)}\n${formatDistance(near.km)} ${near.directionFromTown} ${near.town.name}\nhttps://maps.google.com/?q=${here.lat.toFixed(5)},${here.lng.toFixed(5)}`,
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const region = here ? findRegion(here) : null;
  const towns = here ? nearestTowns(here, 3) : [];
  const toCar = here && car ? { km: distanceKm(here, car), degrees: bearing(here, car) } : null;

  return (
    <View {...(Platform.OS === "web" ? { dir: "rtl" } : {})} style={styles.container}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}>
        {!here && (
          <Card tint="#06301F">
            <Ionicons name="navigate-circle" size={44} color="#EFCF7E" />
            <Text style={styles.introTitle}>اعرف مكانك بدون إنترنت</Text>
            <Text style={styles.introText}>أقرب مدينة، والرقم اللي تتصل عليه، وطريق الرجعة للسيارة.</Text>
          </Card>
        )}

        <PressableSurface
          dir="rtl"
          accessibilityLabel="حدد مكاني"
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
          <Text style={styles.mainButtonText}>
            {status === "searching" ? "ندوّر على القمر الصناعي..." : here ? "حدّث مكاني" : "حدد مكاني"}
          </Text>
        </PressableSurface>
        <View style={styles.privacyRow}>
          <Ionicons name="lock-closed" size={14} color={Colors.primary.green} />
          <Text style={styles.privacyText}>مكانك يبقى في جوالك. سهيل ما يرسله لأحد.</Text>
        </View>

        {status === "denied" && (
          <Card tint="#FDF1E3">
            <Text style={styles.body}>ما عطيتنا إذن الموقع. باقي سهيل يشتغل عادي بدونه.</Text>
            {Platform.OS !== "web" && (
              <PressableSurface dir="rtl" accessibilityLabel="فتح إعدادات الجوال" baseStyle={styles.smallButton} onPress={() => Linking.openSettings()}>
                <Text style={styles.smallButtonText}>افتح الإعدادات</Text>
              </PressableSurface>
            )}
          </Card>
        )}
        {status === "unavailable" && (
          <Card tint="#FDF1E3">
            <Text style={styles.body}>ما قدرنا نحدد مكانك. اطلع لمكان مكشوف، وشغّل الموقع في جوالك، وجرّب مرة ثانية.</Text>
          </Card>
        )}

        {here && (
          <>
            {isExample && <Text style={styles.exampleTag}>هذا موقع للتجربة، مو مكانك</Text>}
            <Card>
              <Text style={styles.label}>أنت الحين</Text>
              <Text style={styles.big}>
                {towns[0].km < 5
                  ? `قريب من ${towns[0].town.name}`
                  : `${formatDistance(towns[0].km)} ${towns[0].directionFromTown} ${towns[0].town.name}`}
              </Text>
              <Text style={styles.body}>
                {!region
                  ? "خارج السعودية"
                  : region.region.id === "eastern"
                    ? region.region.name
                    : `منطقة ${region.region.name}`}
              </Text>
              <Text selectable style={styles.coords}>
                {formatCoords(here)}
              </Text>
              {here.accuracy ? <Text style={styles.small}>الدقة: حوالي {Math.round(here.accuracy)} متر</Text> : null}
              <PressableSurface dir="rtl" accessibilityLabel="انسخ رسالة بموقعي" baseStyle={styles.smallButton} onPress={copyMessage}>
                <Ionicons name={copied ? "checkmark" : "copy-outline"} size={16} color={Colors.primary.green} />
                <Text style={styles.smallButtonText}>{copied ? "انتسخت" : "انسخ رسالة بموقعي"}</Text>
              </PressableSurface>
            </Card>

            <Card>
              <Text style={styles.label}>لو احتجت فزعة هنا</Text>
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
            </Card>

            <Card>
              <View style={styles.inline}>
                <Ionicons name="partly-sunny-outline" size={20} color="#A8741A" />
                <Text style={styles.body}>{sunsetLine(here, new Date())}</Text>
              </View>
            </Card>

            <Card>
              <Text style={styles.label}>السيارة</Text>
              {toCar ? (
                <View style={styles.inline}>
                  <View style={styles.dial}>
                    <View style={{ transform: [{ rotate: `${toCar.degrees - (heading ?? 0)}deg` }] }}>
                      <Ionicons name="arrow-up" size={40} color={Colors.primary.green} />
                    </View>
                  </View>
                  <View style={styles.flex}>
                    <Text style={styles.big}>{formatDistance(toCar.km)}</Text>
                    <Text style={styles.body}>جهة {directionName(toCar.degrees)}</Text>
                    <Text style={styles.small}>
                      {heading === null ? "السهم على أساس إن الشمال فوق" : "امش مع السهم"}
                    </Text>
                  </View>
                </View>
              ) : (
                <Text style={styles.body}>قبل ما تبعد، احفظ مكان السيارة ونرجّعك لها.</Text>
              )}
              <View style={styles.numbers}>
                <PressableSurface
                  dir="rtl"
                  accessibilityLabel="السيارة هنا، احفظ مكانها"
                  baseStyle={[styles.smallButton, styles.flex]}
                  onPress={async () => setCar(await saveCar(here))}
                >
                  <Ionicons name="car-outline" size={16} color={Colors.primary.green} />
                  <Text style={styles.smallButtonText}>السيارة هنا</Text>
                </PressableSurface>
                {toCar && !isExample && (
                  <PressableSurface
                    dir="rtl"
                    accessibilityLabel={following ? "وقّف التتبع" : "رجّعني للسيارة"}
                    baseStyle={[styles.smallButton, styles.flex]}
                    onPress={following ? stopFollowing : startReturn}
                  >
                    <Ionicons name={following ? "stop-circle-outline" : "walk-outline"} size={16} color={Colors.primary.green} />
                    <Text style={styles.smallButtonText}>{following ? "وقّف" : "رجّعني لها"}</Text>
                  </PressableSurface>
                )}
              </View>
            </Card>

            <Card>
              <Text style={styles.label}>أقرب المدن</Text>
              {towns.map(({ town, km }) => (
                <View key={town.name} style={styles.townRow}>
                  <Text style={styles.body}>{town.name}</Text>
                  <Text style={styles.small}>
                    {formatDistance(km)}، جهة {directionName(bearing(here, town))}
                  </Text>
                </View>
              ))}
            </Card>
          </>
        )}

        <View style={styles.examples}>
          <Text style={styles.small}>للتجربة بدون ما تطلع من البيت:</Text>
          <View style={styles.numbers}>
            {EXAMPLES.map(({ name, at }) => (
              <PressableSurface
                key={name}
                dir="rtl"
                accessibilityLabel={`جرّب ${name}`}
                baseStyle={styles.exampleChip}
                onPress={() => {
                  stopFollowing();
                  setStatus("idle");
                  setIsExample(true);
                  setHere({ ...at, accuracy: null });
                }}
              >
                <Text style={styles.exampleText}>{name}</Text>
              </PressableSurface>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg.primary },
  content: { padding: 14, gap: 12, width: "100%", maxWidth: 640, alignSelf: "center" },
  flex: { flex: 1 },
  card: {
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.card.border,
    backgroundColor: Colors.card.background,
    gap: 4,
  },
  introTitle: { fontFamily: "Cairo_700Bold", fontSize: 21, lineHeight: 36, color: "#FFFFFF" },
  introText: { fontFamily: "Cairo_400Regular", fontSize: 15, lineHeight: 26, color: "#E4EFE8" },
  mainButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    minHeight: 54,
    borderRadius: 18,
    backgroundColor: "#EFCF7E",
  },
  mainButtonText: { fontFamily: "Cairo_700Bold", fontSize: 16, lineHeight: 28, color: "#062A1D" },
  pressed: { opacity: 0.8 },
  privacyRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  privacyText: { fontFamily: "Cairo_600SemiBold", fontSize: 13, lineHeight: 22, color: Colors.primary.green },
  label: { fontFamily: "Cairo_600SemiBold", fontSize: 13, lineHeight: 22, color: "#8A6416" },
  big: { fontFamily: "Cairo_700Bold", fontSize: 22, lineHeight: 38, color: Colors.text.dark },
  body: { fontFamily: "Cairo_600SemiBold", fontSize: 15, lineHeight: 26, color: Colors.text.primary },
  small: { fontFamily: "Cairo_400Regular", fontSize: 13, lineHeight: 22, color: Colors.text.secondary },
  coords: {
    fontFamily: "Cairo_700Bold",
    fontSize: 18,
    lineHeight: 32,
    color: Colors.primary.green,
    textAlign: "center",
    writingDirection: "ltr",
    paddingVertical: 6,
    marginTop: 6,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "rgba(0, 108, 53, 0.07)",
  },
  smallButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minHeight: 46,
    marginTop: 8,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: "rgba(0, 108, 53, 0.09)",
  },
  smallButtonText: { fontFamily: "Cairo_600SemiBold", fontSize: 14, lineHeight: 24, color: Colors.primary.green },
  numbers: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 4 },
  number: { flexGrow: 1, flexBasis: 90, paddingVertical: 10, borderRadius: 16, alignItems: "center", backgroundColor: "#C0392B" },
  numberText: { fontFamily: "Cairo_700Bold", fontSize: 24, lineHeight: 36, color: "#FFFFFF" },
  numberName: { fontFamily: "Cairo_600SemiBold", fontSize: 12, lineHeight: 20, color: "#FFFFFF", textAlign: "center" },
  inline: { flexDirection: "row", alignItems: "center", gap: 14 },
  dial: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 3,
    borderColor: "#EFCF7E",
    alignItems: "center",
    justifyContent: "center",
  },
  townRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  exampleTag: {
    alignSelf: "center",
    paddingHorizontal: 14,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#FDF1E3",
    fontFamily: "Cairo_600SemiBold",
    fontSize: 13,
    lineHeight: 28,
    color: "#7A4A0C",
  },
  examples: { marginTop: 10, gap: 2 },
  exampleChip: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: Colors.card.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.card.background,
  },
  exampleText: { fontFamily: "Cairo_600SemiBold", fontSize: 13, lineHeight: 22, color: Colors.text.primary },
});
