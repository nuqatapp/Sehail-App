/**
 * Offline geography for Sehail.
 *
 * Everything here is plain maths on data that ships inside the app
 * (data/saudi-places.json). Nothing in this file uses the internet, asks for
 * permission, or stores anything.
 */
import placesData from "../data/saudi-places.json";

export interface LatLng {
  lat: number;
  lng: number;
}

export interface Town extends LatLng {
  name: string;
}

export interface Region {
  id: string;
  name: string;
  /** Outer borders, each a list of [longitude, latitude] points. */
  rings: number[][][];
}

const EARTH_RADIUS_KM = 6371;
const rad = (deg: number) => (deg * Math.PI) / 180;

export const TOWNS = placesData.towns as Town[];
export const REGIONS = placesData.regions as unknown as Region[];

/** Straight-line distance in kilometres. */
export function distanceKm(a: LatLng, b: LatLng): number {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Compass direction to travel from `a` to reach `b`: 0 is north, 90 is east. */
export function bearing(a: LatLng, b: LatLng): number {
  const dLng = rad(b.lng - a.lng);
  const y = Math.sin(dLng) * Math.cos(rad(b.lat));
  const x =
    Math.cos(rad(a.lat)) * Math.sin(rad(b.lat)) -
    Math.sin(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.cos(dLng);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

const DIRECTIONS = [
  "شمال",
  "شمال شرق",
  "شرق",
  "جنوب شرق",
  "جنوب",
  "جنوب غرب",
  "غرب",
  "شمال غرب",
];

/** Arabic name of the nearest of the eight compass directions. */
export function directionName(degrees: number): string {
  const normal = ((degrees % 360) + 360) % 360;
  return DIRECTIONS[Math.round(normal / 45) % 8];
}

export interface NearbyTown {
  town: Town;
  km: number;
  /** Where the person is, seen from the town ("شمال غرب الطائف"). */
  directionFromTown: string;
}

/** The closest known towns, nearest first. */
export function nearestTowns(here: LatLng, count = 3): NearbyTown[] {
  return TOWNS.map((town) => ({
    town,
    km: distanceKm(here, town),
    directionFromTown: directionName(bearing(town, here)),
  }))
    .sort((a, b) => a.km - b.km)
    .slice(0, count);
}

function insideRing(p: LatLng, ring: number[][]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > p.lat !== yj > p.lat && p.lng < ((xj - xi) * (p.lat - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

/** Shortest distance in kilometres from a point to a region's border. */
function kmToBorder(p: LatLng, region: Region): number {
  // Flat map around the point. Accurate enough at the few-kilometre scale used here.
  const kx = 111.32 * Math.cos(rad(p.lat));
  const ky = 110.57;
  let best = Infinity;
  for (const ring of region.rings) {
    for (let i = 1; i < ring.length; i++) {
      const ax = (ring[i - 1][0] - p.lng) * kx;
      const ay = (ring[i - 1][1] - p.lat) * ky;
      const dx = (ring[i][0] - p.lng) * kx - ax;
      const dy = (ring[i][1] - p.lat) * ky - ay;
      const len2 = dx * dx + dy * dy;
      const t = len2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2)) : 0;
      best = Math.min(best, Math.hypot(ax + t * dx, ay + t * dy));
    }
  }
  return best;
}

export interface RegionMatch {
  region: Region;
  /** Other regions whose border is so close that we cannot be sure. */
  alsoNear: Region[];
}

/**
 * Which of the 13 regions a point is in.
 *
 * The borders in the data are simplified, so within `toleranceKm` of a border
 * the neighbour is returned too, and a point just off the coast still gets the
 * nearest region. Returns null when the point is not in or near Saudi Arabia.
 */
export function findRegion(here: LatLng, toleranceKm = 10, seaKm = 60): RegionMatch | null {
  const measured = REGIONS.map((region) => ({
    region,
    inside: region.rings.some((ring) => insideRing(here, ring)),
    km: kmToBorder(here, region),
  }));
  const home =
    measured.find((m) => m.inside) ??
    measured.filter((m) => m.km <= seaKm).sort((a, b) => a.km - b.km)[0];
  if (!home) return null;
  return {
    region: home.region,
    alsoNear: measured
      .filter((m) => m !== home && m.km <= toleranceKm + (home.inside ? 0 : home.km))
      .map((m) => m.region),
  };
}

/** "850 م" under one kilometre, "4.2 كم" under ten, "42 كم" above. */
export function formatDistance(km: number): string {
  if (km < 1) return `${Math.round((km * 1000) / 10) * 10} م`;
  if (km < 10) return `${km.toFixed(1)} كم`;
  return `${Math.round(km)} كم`;
}

/** Coordinates in the form rescuers can type into any map. */
export function formatCoords(p: LatLng): string {
  return `${p.lat.toFixed(5)}, ${p.lng.toFixed(5)}`;
}
