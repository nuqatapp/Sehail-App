/**
 * Photos for a trip: pick a kind of place and a region, download, remove after.
 *
 * A photo that two trips share is stored once, and stays until no trip needs it.
 * A trip is ready only when every one of its photos is on the phone. If a
 * download stops half way, trying again fetches only what is missing.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useSyncExternalStore } from "react";
import regionData from "../data/saudi-places.json";
import { removePhotos, savedPhotos, savePhoto } from "./photo-store";
import { Habitat, Species, SpeciesPhoto, speciesIn } from "./species";

export interface Trip {
  habitat: Habitat;
  region: string;
}

export const HABITATS: { id: Habitat; name: string; icon: "sunny" | "triangle" | "water"; color: string }[] = [
  { id: "desert", name: "البر", icon: "sunny", color: "#8A4B14" },
  { id: "mountain", name: "الجبل", icon: "triangle", color: "#4A5A2B" },
  { id: "sea", name: "البحر", icon: "water", color: "#0B5C7A" },
];

/** Shorter than the official names, and with the cities people say. */
const SHORT: Record<string, string> = { makkah: "جدة ومكة", eastern: "الشرقية", madinah: "المدينة وينبع" };
const ORDER = ["makkah", "riyadh", "eastern", "madinah", "asir", "tabuk", "jazan", "bahah", "hail", "qassim", "najran", "jawf", "northern-borders"];
export const REGIONS = ORDER.map((id) => ({
  id,
  name: SHORT[id] ?? regionData.regions.find((r) => r.id === id)!.name,
}));

export const isHabitat = (v: unknown): v is Habitat => HABITATS.some((h) => h.id === v);
export const regionsWith = (habitat: Habitat) => REGIONS.filter((r) => speciesIn(habitat, r.id).length > 0);
export const tripKey = (t: Trip) => `${t.habitat}:${t.region}`;
export const tripName = (t: Trip) =>
  `${HABITATS.find((h) => h.id === t.habitat)!.name}، ${REGIONS.find((r) => r.id === t.region)!.name}`;
export const tripSpecies = (t: Trip): Species[] => speciesIn(t.habitat, t.region);
export const tripPhotos = (t: Trip): SpeciesPhoto[] => tripSpecies(t).flatMap((s) => s.photos);
export const totalBytes = (photos: SpeciesPhoto[]) => photos.reduce((sum, p) => sum + p.bytes, 0);

const KEY = "sehail_photo_trips";
const AT_ONCE = 4;

interface State {
  loaded: boolean;
  trips: Trip[];
  /** Names of the photos on this phone. */
  saved: string[];
  /** The trip being downloaded now. */
  busy: { key: string; done: number; total: number } | null;
  /** The trip whose last download did not finish. */
  failed: string | null;
}

let state: State = { loaded: false, trips: [], saved: [], busy: null, failed: null };
const listeners = new Set<() => void>();

function set(change: Partial<State>) {
  state = { ...state, ...change };
  listeners.forEach((tell) => tell());
}

const sameTrip = (a: Trip) => (b: Trip) => tripKey(a) === tripKey(b);
const known = (t: Trip) => isHabitat(t?.habitat) && ORDER.includes(t?.region);

/** Deletes every photo no trip needs, old versions included. */
async function clean(trips: Trip[], saved: string[]): Promise<string[]> {
  const needed = new Set(trips.flatMap(tripPhotos).map((p) => p.file));
  const extra = saved.filter((file) => !needed.has(file));
  if (extra.length) await removePhotos(extra);
  return saved.filter((file) => needed.has(file));
}

let loading: Promise<void> | null = null;

export function loadTrips(): Promise<void> {
  loading ??= (async () => {
    let trips: Trip[] = [];
    try {
      const raw = JSON.parse((await AsyncStorage.getItem(KEY)) ?? "[]");
      if (Array.isArray(raw)) trips = raw.filter(known);
    } catch {
      // A broken list means no trips. The photos can be downloaded again.
    }
    const saved = await savedPhotos().catch(() => []);
    set({ loaded: true, trips, saved });
  })();
  return loading;
}

/** Downloads what this trip is missing. Returns true when the trip is ready. */
export async function downloadTrip(trip: Trip): Promise<boolean> {
  await loadTrips();
  if (state.busy) return false;
  const key = tripKey(trip);
  const photos = tripPhotos(trip);
  // Taken before the first wait, so a second tap cannot start a second download.
  set({ busy: { key, done: 0, total: photos.length }, failed: null });

  let failed = false;
  try {
    const trips = state.trips.some(sameTrip(trip)) ? state.trips : [...state.trips, trip];
    // Remembered first: a download that is cut off can go on later.
    await AsyncStorage.setItem(KEY, JSON.stringify(trips));
    const saved = await clean(trips, await savedPhotos());
    const queue = photos.filter((p) => !saved.includes(p.file));
    set({ trips, saved, busy: { key, done: photos.length - queue.length, total: photos.length } });

    const worker = async () => {
      for (let next = queue.shift(); next && !failed; next = queue.shift()) {
        try {
          await savePhoto(next);
          set({
            saved: [...state.saved, next.file],
            busy: { key, done: state.busy!.done + 1, total: photos.length },
          });
        } catch {
          failed = true;
        }
      }
    };
    await Promise.all(Array.from({ length: AT_ONCE }, worker));
  } catch {
    failed = true;
  }
  set({ busy: null, failed: failed ? key : null });
  return !failed;
}

/** Takes a trip's photos off the phone. They stay online. */
export async function removeTrip(trip: Trip): Promise<void> {
  await loadTrips();
  if (state.busy) return;
  const trips = state.trips.filter((t) => !sameTrip(trip)(t));
  await AsyncStorage.setItem(KEY, JSON.stringify(trips));
  const saved = await clean(trips, await savedPhotos());
  set({ trips, saved, failed: null });
}

/** What removing this trip gives back. Photos another trip needs are not counted. */
export function freedBy(trip: Trip, now: Pick<State, "trips" | "saved">): number {
  const others = new Set(now.trips.filter((t) => !sameTrip(trip)(t)).flatMap(tripPhotos).map((p) => p.file));
  return totalBytes(tripPhotos(trip).filter((p) => now.saved.includes(p.file) && !others.has(p.file)));
}

export const missingFrom = (trip: Trip, saved: string[]) => tripPhotos(trip).filter((p) => !saved.includes(p.file));

const subscribe = (tell: () => void) => {
  listeners.add(tell);
  return () => void listeners.delete(tell);
};

/** The saved trips, kept up to date on every screen. */
export function useTrips(): State {
  useEffect(() => void loadTrips(), []);
  return useSyncExternalStore(subscribe, () => state, () => state);
}

/** For tests: forget what is in memory, as if the app was opened again. */
export function forgetTrips(): void {
  loading = null;
  state = { loaded: false, trips: [], saved: [], busy: null, failed: null };
}

