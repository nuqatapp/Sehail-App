/**
 * What to do in a city: places, rules and dangers.
 *
 * One file per city in data/cities, all in the same shape and all inside the
 * app, so every city works with no internet. To add a city, copy a file and add
 * it to CITY_GUIDES. Every line names its source, and each file says when it
 * was last checked.
 */
import jeddah from "../data/cities/jeddah.json";
import riyadh from "../data/cities/riyadh.json";
import type { Habitat } from "./species";
import { distanceKm, LatLng, nearestTowns, Town, TOWNS } from "./geo";

export interface GuideLine {
  text: string;
  source: string;
}

export interface GuidePlace {
  name: string;
  note: string;
  /** Words to look up in the phone's map app. */
  map: string;
  source: string;
}

export interface Activity {
  id: string;
  title: string;
  line: string;
  icon: string;
  environment: "sea" | "land";
  /** Which animals and plants to show: see lib/species.ts. */
  trip: { region: string; habitat: Habitat };
  places: GuidePlace[];
  rules: GuideLine[];
  /** Ids of dangers in the field guide (data/wisdom.json). */
  watchOut: string[];
}

export interface CityGuide {
  format: 1;
  id: string;
  /** Same spelling as the town in data/saudi-places.json. */
  town: string;
  version: number;
  checked: string;
  activities: Activity[];
  safety: GuideLine[];
  sources: Record<string, { name: string; url: string }>;
}

export const CITY_GUIDES: CityGuide[] = [jeddah, riyadh] as unknown as CityGuide[];

export const townOf = (guide: CityGuide): Town => TOWNS.find((t) => t.name === guide.town)!;

export interface PlaceAnswer {
  town: Town;
  km: number;
  directionFromTown: string;
  /** The guide for this town, if we have one. */
  guide: CityGuide | null;
  /** When there is none: the closest city that has one. */
  closest: { guide: CityGuide; km: number } | null;
}

/** Nearest known town, and what we can say about it. Plain maths, no internet. */
export function recognise(here: LatLng, guides: CityGuide[] = CITY_GUIDES): PlaceAnswer {
  const [near] = nearestTowns(here, 1);
  const guide = guides.find((g) => g.town === near.town.name) ?? null;
  const others = guides
    .map((g) => ({ guide: g, km: distanceKm(here, townOf(g)) }))
    .sort((a, b) => a.km - b.km);
  return { ...near, guide, closest: guide ? null : (others[0] ?? null) };
}

/** Opens the place in the phone's map app. Only the place name is sent, never where the person is. */
export const mapLink = (words: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(words)}`;
