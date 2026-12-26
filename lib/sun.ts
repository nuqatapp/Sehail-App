/**
 * Sunrise and sunset, worked out on the phone (no internet needed).
 *
 * Uses the NOAA solar equations. Good to about two minutes for Saudi Arabia,
 * which is enough to plan a way back before dark. Not for prayer times.
 */
import type { LatLng } from "./geo";

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

export interface SunTimes {
  sunrise: Date;
  sunset: Date;
}

/** Sun times for the calendar day (Saudi time, UTC+3) that contains `when`. */
export function sunTimes(here: LatLng, when: Date = new Date()): SunTimes {
  const saudi = new Date(when.getTime() + 3 * 3600_000);
  const dayStart = Date.UTC(saudi.getUTCFullYear(), saudi.getUTCMonth(), saudi.getUTCDate());
  const yearStart = Date.UTC(saudi.getUTCFullYear(), 0, 1);
  const dayIndex = Math.round((dayStart - yearStart) / 86_400_000);
  const g = ((2 * Math.PI) / 365) * dayIndex;

  const equationOfTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(g) -
      0.032077 * Math.sin(g) -
      0.014615 * Math.cos(2 * g) -
      0.040849 * Math.sin(2 * g));
  const declination =
    0.006918 -
    0.399912 * Math.cos(g) +
    0.070257 * Math.sin(g) -
    0.006758 * Math.cos(2 * g) +
    0.000907 * Math.sin(2 * g) -
    0.002697 * Math.cos(3 * g) +
    0.00148 * Math.sin(3 * g);

  // 90.833 degrees: the sun's edge on the horizon, with the bending of light by the air.
  const cosHour =
    Math.cos(rad(90.833)) / (Math.cos(rad(here.lat)) * Math.cos(declination)) -
    Math.tan(rad(here.lat)) * Math.tan(declination);
  const halfDay = deg(Math.acos(Math.max(-1, Math.min(1, cosHour))));

  // Minutes after midnight UTC on that day.
  const at = (hourAngle: number) => 720 - 4 * (here.lng + hourAngle) - equationOfTime;
  return {
    sunrise: new Date(dayStart + at(halfDay) * 60_000),
    sunset: new Date(dayStart + at(-halfDay) * 60_000),
  };
}

/** Clock time in Saudi Arabia, for example "5:11 م". */
export function saudiClock(d: Date): string {
  const s = new Date(d.getTime() + 3 * 3600_000 + 30_000);
  const h = s.getUTCHours();
  const m = String(s.getUTCMinutes()).padStart(2, "0");
  return `${h % 12 === 0 ? 12 : h % 12}:${m} ${h < 12 ? "ص" : "م"}`;
}
