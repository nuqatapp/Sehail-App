/**
 * The only place that asks the phone where it is for "وين أنا؟".
 *
 * Rules: ask only after a tap, ask once, never in the background, and never
 * send the answer anywhere. A rough place is enough to know the city, so the
 * phone can use Wi-Fi or cell towers and the battery hardly notices.
 */
import * as Location from "expo-location";
import type { LatLng } from "./geo";

export type PositionResult =
  | { ok: true; position: LatLng }
  | { ok: false; reason: "denied" | "unavailable" };

const TIMEOUT_MS = 20_000;
const RECENT_MS = 30 * 60_000;

export async function findMe(): Promise<PositionResult> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const { granted } = await Location.requestForegroundPermissionsAsync();
    if (!granted) return { ok: false, reason: "denied" };
    // The phone may already know. Asking again would only cost battery.
    const recent = await Location.getLastKnownPositionAsync({ maxAge: RECENT_MS }).catch(() => null);
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error("Location timeout")), TIMEOUT_MS);
    });
    const found =
      recent ??
      (await Promise.race([Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low }), timeout]));
    return { ok: true, position: { lat: found.coords.latitude, lng: found.coords.longitude } };
  } catch {
    return { ok: false, reason: "unavailable" };
  } finally {
    clearTimeout(timer);
  }
}
