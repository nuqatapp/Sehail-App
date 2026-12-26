/** The daily learning streak: which days the person answered the daily tip. */
import AsyncStorage from "@react-native-async-storage/async-storage";

const STREAK_KEY = "sehail_streak";
const NEW_TIPS_KEY = "sehail_new_tips_count";

export interface StreakData {
  count: number;
  lastDate: string;
  history: string[];
}

/** Local calendar day as YYYY-MM-DD. */
export function dayKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function daysBetween(later: string, earlier: string): number {
  const ms = new Date(`${later}T00:00:00`).getTime() - new Date(`${earlier}T00:00:00`).getTime();
  return Math.round(ms / 86_400_000);
}

/** The last seven days, oldest first. */
export function lastSevenDays(today: Date = new Date()): string[] {
  return Array.from({ length: 7 }, (_, i) =>
    dayKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() - (6 - i))),
  );
}

/** The streak after answering today's tip: grows by one a day, restarts after a missed day. */
export function advanceStreak(current: StreakData | null, today: string): StreakData {
  if (!current?.lastDate) return { count: 1, lastDate: today, history: [today] };
  const gap = daysBetween(today, current.lastDate);
  if (gap === 0) return current;
  if (gap === 1) return { count: current.count + 1, lastDate: today, history: [...current.history, today] };
  return { count: 1, lastDate: today, history: [today] };
}

export async function loadStreak(): Promise<StreakData | null> {
  try {
    const data = JSON.parse((await AsyncStorage.getItem(STREAK_KEY)) ?? "null");
    const valid =
      data && typeof data.count === "number" && typeof data.lastDate === "string" && Array.isArray(data.history);
    return valid ? data : null;
  } catch {
    return null;
  }
}

export const saveStreak = (data: StreakData) => AsyncStorage.setItem(STREAK_KEY, JSON.stringify(data));

export async function loadNewTipsCount(): Promise<number> {
  return parseInt((await AsyncStorage.getItem(NEW_TIPS_KEY)) ?? "0", 10) || 0;
}

export const saveNewTipsCount = (count: number) => AsyncStorage.setItem(NEW_TIPS_KEY, String(count));
