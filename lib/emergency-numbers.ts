/**
 * Which emergency number to call, by region.
 *
 * Sources, checked 27 December 2026:
 * - Civil Defense and Border Guard statements (Sabq, 26 July, 2 August and
 *   12 November 2026): 911 in Makkah, Madinah, Riyadh and the Eastern Province;
 *   998 (Civil Defense) and 994 (Border Guard, sea) in every other region.
 * - Communications, Space and Technology Commission numbering page: 997 Red
 *   Crescent, 998 Civil Defense, 994 Border Guard, 993 Traffic. 992 belongs to
 *   Passports, so it must never be shown as a rescue number.
 *
 * Re-check these before every release.
 */
import type { RegionMatch } from "./geo";

export interface EmergencyNumber {
  number: string;
  name: string;
}

const UNIFIED: EmergencyNumber = { number: "911", name: "الطوارئ الموحد" };
const AMBULANCE: EmergencyNumber = { number: "997", name: "الإسعاف" };
const CIVIL_DEFENSE: EmergencyNumber = { number: "998", name: "الدفاع المدني" };
const BORDER_GUARD: EmergencyNumber = { number: "994", name: "حرس الحدود (البحر)" };

/** Regions served by the unified 911 centres. */
const REGIONS_WITH_911 = ["makkah", "madinah", "riyadh", "eastern"];

/**
 * Numbers to show for a place, most useful first.
 * Near a regional border, or when the place is unknown, every number is shown.
 */
export function numbersFor(match: RegionMatch | null): EmergencyNumber[] {
  const ids = match ? [match.region.id, ...match.alsoNear.map((r) => r.id)] : [];
  const some911 = ids.some((id) => REGIONS_WITH_911.includes(id));
  const all911 = ids.length > 0 && ids.every((id) => REGIONS_WITH_911.includes(id));
  if (all911) return [UNIFIED, AMBULANCE];
  if (some911 || !match) return [UNIFIED, AMBULANCE, CIVIL_DEFENSE, BORDER_GUARD];
  return [CIVIL_DEFENSE, AMBULANCE, BORDER_GUARD];
}
