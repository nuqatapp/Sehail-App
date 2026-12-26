/** Places the person saved (car, camp). Kept on the phone only. */
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { LatLng } from "./geo";

const SAVED_POINTS_KEY = "sehail_saved_points";
export const CAR_POINT_NAME = "السيارة";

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

/** Saves where the car is now. There is one car, so the old place is replaced. */
export async function saveCar(here: LatLng): Promise<SavedPoint> {
  const car: SavedPoint = {
    name: CAR_POINT_NAME,
    lat: here.lat,
    lng: here.lng,
    time: new Date().toLocaleString("ar-SA"),
  };
  const others = (await loadPoints()).filter((p) => p.name !== CAR_POINT_NAME);
  await storePoints([car, ...others]);
  return car;
}

export async function loadCar(): Promise<SavedPoint | null> {
  return (await loadPoints()).find((p) => p.name === CAR_POINT_NAME) ?? null;
}
