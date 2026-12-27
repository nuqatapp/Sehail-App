/** Places the person saved (car, camp). Kept on the phone only. */
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { LatLng } from "./geo";

const SAVED_POINTS_KEY = "sehail_saved_points";

export interface SavedPoint extends LatLng {
  name: string;
  time: string;
}

export async function loadPoints(): Promise<SavedPoint[]> {
  try {
    const points = JSON.parse((await AsyncStorage.getItem(SAVED_POINTS_KEY)) ?? "[]");
    return Array.isArray(points) ? points : [];
  } catch {
    return [];
  }
}

export const storePoints = (points: SavedPoint[]) =>
  AsyncStorage.setItem(SAVED_POINTS_KEY, JSON.stringify(points));
