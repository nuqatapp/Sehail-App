import React, { useEffect, useState } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import PressableSurface from "@/components/PressableSurface";
import wisdomData from "@/data/wisdom.json";
import {
  advanceStreak,
  dayKey,
  lastSevenDays,
  loadNewTipsCount,
  loadStreak,
  saveNewTipsCount,
  saveStreak,
  StreakData,
} from "@/lib/streak";

/** Sunday first, to match Date.getDay(). */
const DAY_LETTERS = ["ح", "ن", "ث", "ر", "خ", "ج", "س"];

function tipOfTheDay(now: Date): string {
  const dayOfYear = Math.floor((now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86_400_000);
  const tips = wisdomData.categories.dailyTips;
  return tips[dayOfYear % tips.length].text;
}

/** Arabic counts days differently for one, two, a few and many. */
function streakLabel(days: number): string {
  if (days === 1) return "أول يوم في السلسلة";
  if (days === 2) return "سلسلة يومين";
  return `سلسلة ${days} ${days <= 10 ? "أيام" : "يوم"}`;
}

/** Suhail's daily tip. Answering it turns the buttons into the seven day streak. */
export default function TipCard() {
  const today = dayKey();
  const [streak, setStreak] = useState<StreakData | null>(null);
  const [newTips, setNewTips] = useState(0);
  const answered = streak?.lastDate === today;

  useEffect(() => {
    loadStreak().then(setStreak);
    loadNewTipsCount().then(setNewTips);
  }, []);

  const answer = async (isNew: boolean) => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const next = advanceStreak(streak, today);
    setStreak(next);
    await saveStreak(next);
    if (isNew) {
      setNewTips(newTips + 1);
      await saveNewTipsCount(newTips + 1);
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Ionicons name="sparkles" size={16} color={Colors.primary.gold} />
        <Text style={styles.label}>نصيحة سهيل اليوم</Text>
      </View>
      <Text style={styles.tip}>{tipOfTheDay(new Date())}</Text>

      {!answered ? (
        <View style={styles.row}>
          <PressableSurface dir="rtl" accessibilityLabel="هذه المعلومة جديدة علي" baseStyle={[styles.button, styles.buttonGold]} onPress={() => answer(true)}>
            <Text style={styles.buttonText}>معلومة جديدة!</Text>
          </PressableSurface>
          <PressableSurface dir="rtl" accessibilityLabel="أعرف هذه المعلومة" baseStyle={[styles.button, styles.buttonGreen]} onPress={() => answer(false)}>
            <Text style={[styles.buttonText, { color: Colors.primary.green }]}>أيوا عارفها</Text>
          </PressableSurface>
        </View>
      ) : (
        <View style={styles.streak}>
          <View style={styles.header}>
            <Ionicons name="flame" size={18} color={Colors.primary.gold} />
            <Text style={styles.streakText}>
              {streakLabel(streak.count)}
              {newTips > 0 ? `، ومعلوماتك الجديدة ${newTips}` : ""}
            </Text>
          </View>
          <View style={styles.days}>
            {lastSevenDays().map((day) => {
              const done = streak.history.includes(day);
              return (
                <View key={day} style={[styles.dot, done && styles.dotDone]}>
                  <Text style={[styles.dotText, done && styles.dotTextDone]}>
                    {DAY_LETTERS[new Date(`${day}T00:00:00`).getDay()]}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(212, 175, 55, 0.45)",
    backgroundColor: "#FFFBF0",
  },
  header: { flexDirection: "row", alignItems: "center", gap: 6 },
  label: { fontFamily: "Cairo_600SemiBold", fontSize: 13, lineHeight: 22, color: "#8A6416" },
  tip: { fontFamily: "Cairo_600SemiBold", fontSize: 17, lineHeight: 30, color: Colors.text.primary, marginTop: 4 },
  row: { flexDirection: "row", gap: 10, marginTop: 12 },
  button: { flex: 1, minHeight: 44, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  buttonGold: { backgroundColor: "#EFCF7E" },
  buttonGreen: { backgroundColor: "rgba(0, 108, 53, 0.09)" },
  buttonText: { fontFamily: "Cairo_600SemiBold", fontSize: 14, lineHeight: 23, color: "#4A3608" },
  streak: { marginTop: 12, gap: 10 },
  streakText: { fontFamily: "Cairo_600SemiBold", fontSize: 13, lineHeight: 22, color: Colors.text.primary },
  days: { flexDirection: "row", justifyContent: "space-between" },
  dot: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0, 0, 0, 0.05)",
  },
  dotDone: { backgroundColor: Colors.primary.green },
  dotText: { fontFamily: "Cairo_600SemiBold", fontSize: 12, lineHeight: 20, color: Colors.text.secondary },
  dotTextDone: { color: "#FFFFFF" },
});
