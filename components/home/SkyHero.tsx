import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import Svg, { Circle, Path } from "react-native-svg";
import PressableSurface from "@/components/PressableSurface";
import SehailIcon from "@/components/brand/SehailIcon";
import SehailName from "@/components/brand/SehailName";
import { useLogo } from "@/lib/logo-choice";
import { currentSeason } from "@/lib/seasons";

type Phase = "dawn" | "day" | "dusk" | "night";

/** Sky colours, top to horizon. The top stays dark so the white text is easy to read. */
const SKY: Record<Phase, [string, string, string]> = {
  dawn: ["#0B3B3A", "#2F6F66", "#E9B872"],
  day: ["#04492F", "#1C7F5B", "#E8D9A0"],
  dusk: ["#0A2A2B", "#6B4A3A", "#E08A3C"],
  night: ["#020F0B", "#06301F", "#0C5B39"],
};

/** Dune colours, far to near. */
const DUNES: Record<Phase, [string, string, string]> = {
  dawn: ["#D9A566", "#C28B4C", "#A97338"],
  day: ["#E3BE7B", "#D2A45B", "#BD8A42"],
  dusk: ["#B9682F", "#8F4C25", "#6B381D"],
  night: ["#0E4A32", "#0A3A28", "#062A1D"],
};

/** Star positions on a 400 x 200 sky: x, y, radius. */
const STARS = [
  [24, 40, 1.2], [66, 88, 0.9], [104, 26, 1.4], [148, 70, 0.9], [176, 18, 1],
  [214, 52, 1.3], [252, 96, 0.9], [286, 30, 1.1], [322, 74, 1.4], [356, 22, 0.9],
  [384, 60, 1.2], [42, 128, 0.8], [232, 130, 0.8], [340, 118, 0.9],
];

export function skyPhase(hour: number): Phase {
  if (hour >= 5 && hour < 7) return "dawn";
  if (hour >= 7 && hour < 16) return "day";
  if (hour >= 16 && hour < 19) return "dusk";
  return "night";
}

export interface SkyHeroProps {
  topInset: number;
  onPrepare: () => void;
  onSettings: () => void;
}

/**
 * Top of the home screen: the desert sky at this hour, the Saudi season, and
 * the main action. Drawn with code, so it adds no picture files to the app.
 */
export default function SkyHero({ topInset, onPrepare, onSettings }: SkyHeroProps) {
  const { logo } = useLogo();
  const now = new Date();
  const phase = skyPhase(now.getHours());
  const season = currentSeason(now);
  const [far, middle, near] = DUNES[phase];

  return (
    <LinearGradient colors={SKY[phase]} locations={[0, 0.62, 1]} style={[styles.hero, { paddingTop: topInset + 14 }]}>
      {(phase === "night" || phase === "dawn") && (
        <Svg style={styles.sky} viewBox="0 0 400 200" preserveAspectRatio="xMidYMin slice">
          {STARS.map(([x, y, r]) => (
            <Circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#FBF0C4" opacity={phase === "night" ? 0.85 : 0.35} />
          ))}
        </Svg>
      )}
      <Svg style={styles.dunes} viewBox="0 0 400 110" preserveAspectRatio="none">
        <Path d="M0 46C60 18 110 22 170 48C230 74 300 40 400 20V110H0Z" fill={far} />
        <Path d="M0 74C80 40 150 60 214 78C280 96 340 66 400 58V110H0Z" fill={middle} />
        <Path d="M0 96C90 74 170 84 250 98C310 108 360 96 400 90V110H0Z" fill={near} />
      </Svg>

      <View style={styles.topRow}>
        <View style={styles.brand}>
          <SehailIcon option={logo} size={48} />
          <SehailName height={50} />
        </View>
        <PressableSurface dir="rtl" accessibilityLabel="فتح الإعدادات" hitSlop={10} baseStyle={styles.settings} onPress={onSettings}>
          <Ionicons name="settings-outline" size={21} color="#FFFFFF" />
        </PressableSurface>
      </View>

      <Text style={styles.season}>{season.title}</Text>
      <Text style={styles.seasonLine}>{season.line}</Text>

      <PressableSurface
        dir="rtl"
        accessibilityLabel="جهّز طلعتك"
        baseStyle={styles.cta}
        pressedStyle={styles.ctaPressed}
        onPress={onPrepare}
      >
        <Ionicons name="bonfire" size={19} color="#062A1D" />
        <Text style={styles.ctaText}>جهّز طلعتك</Text>
      </PressableSurface>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  hero: {
    minHeight: 330,
    paddingHorizontal: 18,
    paddingBottom: 26,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    overflow: "hidden",
  },
  sky: { position: "absolute", top: 0, left: 0, right: 0, height: 200, width: "100%" },
  dunes: { position: "absolute", bottom: 0, left: 0, right: 0, height: 110, width: "100%" },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  brand: { flexDirection: "row", alignItems: "center", gap: 12 },
  settings: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.14)",
  },
  season: { fontFamily: "Cairo_700Bold", fontSize: 30, lineHeight: 48, color: "#FFFFFF", marginTop: 26 },
  seasonLine: { fontFamily: "Cairo_600SemiBold", fontSize: 15, lineHeight: 25, color: "#F4EBCF" },
  cta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-start",
    gap: 8,
    minHeight: 50,
    paddingHorizontal: 24,
    borderRadius: 25,
    marginTop: 18,
    backgroundColor: "#EFCF7E",
  },
  ctaPressed: { opacity: 0.85 },
  ctaText: { fontFamily: "Cairo_700Bold", fontSize: 16, lineHeight: 26, color: "#062A1D" },
});
