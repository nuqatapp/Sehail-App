/**
 * The only place that asks the phone where it is for "وين أنا؟".
 *
 * Rules: ask only after a tap, only while the screen is open, never in the
 * background, and never send the answer anywhere.
 */
import * as Location from "expo-location";
import type { LatLng } from "./geo";

export interface Position extends LatLng {
  /** Radius in metres the phone is confident about. */
  accuracy: number | null;
}

export type PositionResult =
  | { ok: true; position: Position }
  | { ok: false; reason: "denied" | "unavailable" };

const GPS_TIMEOUT_MS = 45_000;

const toPosition = (l: Location.LocationObject): Position => ({
  lat: l.coords.latitude,
  lng: l.coords.longitude,
  accuracy: l.coords.accuracy,
});

export async function findMe(): Promise<PositionResult> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const { granted } = await Location.requestForegroundPermissionsAsync();
    if (!granted) return { ok: false, reason: "denied" };
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error("GPS timeout")), GPS_TIMEOUT_MS);
    });
    const found = await Promise.race([
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }),
      timeout,
    ]);
    return { ok: true, position: toPosition(found) };
  } catch {
    return { ok: false, reason: "unavailable" };
  } finally {
    clearTimeout(timer);
  }
}

/** Follows the person while they walk back. Call the returned function to stop. */
export async function followMe(onMove: (p: Position) => void): Promise<() => void> {
  const watch = await Location.watchPositionAsync(
    { accuracy: Location.Accuracy.High, distanceInterval: 8, timeInterval: 4000 },
    (l) => onMove(toPosition(l)),
  );
  return () => watch.remove();
}

/** Which way the phone points, in degrees from north. Phones only. */
export async function followHeading(onTurn: (degrees: number) => void): Promise<() => void> {
  const watch = await Location.watchHeadingAsync((h) =>
    onTurn(h.trueHeading >= 0 ? h.trueHeading : h.magHeading),
  );
  return () => watch.remove();
}
