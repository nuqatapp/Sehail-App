import { describe, expect, test } from "@jest/globals";
import {
  bearing,
  directionName,
  distanceKm,
  findRegion,
  formatDistance,
  nearestTowns,
} from "../geo";
import { numbersFor } from "../emergency-numbers";
import { currentSeason, daysUntilSuhail } from "../seasons";
import { saudiClock, sunTimes } from "../sun";

const JEDDAH = { lat: 21.54, lng: 39.17 };
const RIYADH = { lat: 24.71, lng: 46.68 };
const ABHA = { lat: 18.22, lng: 42.5 };
const ALULA = { lat: 26.61, lng: 37.92 };

const numbers = (p: { lat: number; lng: number }) => numbersFor(findRegion(p)).map((n) => n.number);

describe("geo", () => {
  test("distance from Jeddah to Riyadh is about 845 km", () => {
    const km = distanceKm(JEDDAH, RIYADH);
    expect(km).toBeGreaterThan(830);
    expect(km).toBeLessThan(860);
  });

  test("Riyadh is north east of Jeddah", () => {
    expect(directionName(bearing(JEDDAH, RIYADH))).toBe("شمال شرق");
  });

  test("direction names wrap around north", () => {
    expect(directionName(359)).toBe("شمال");
    expect(directionName(-10)).toBe("شمال");
    expect(directionName(361)).toBe("شمال");
  });

  test("nearest town to a point in north Jeddah is Jeddah", () => {
    expect(nearestTowns({ lat: 21.75, lng: 39.12 })[0].town.name).toBe("جدة");
  });

  test.each([
    [JEDDAH, "makkah"],
    [RIYADH, "riyadh"],
    [ABHA, "asir"],
    [ALULA, "madinah"],
    [{ lat: 28.38, lng: 36.57 }, "tabuk"],
    [{ lat: 27.52, lng: 41.7 }, "hail"],
    [{ lat: 26.43, lng: 50.1 }, "eastern"],
  ])("region of %o is %s", (point, id) => {
    expect(findRegion(point)?.region.id).toBe(id);
  });

  test("a boat 20 km off Jeddah still gets the Makkah region", () => {
    expect(findRegion({ lat: 21.54, lng: 38.95 })?.region.id).toBe("makkah");
  });

  test("a point outside Saudi Arabia has no region", () => {
    expect(findRegion({ lat: 51.5, lng: -0.12 })).toBeNull();
    expect(findRegion({ lat: 30.04, lng: 31.24 })).toBeNull();
  });

  test("distance wording", () => {
    expect(formatDistance(0.324)).toBe("320 م");
    expect(formatDistance(4.25)).toMatch(/^4\.[23] كم$/);
    expect(formatDistance(42.4)).toBe("42 كم");
  });
});

describe("emergency numbers", () => {
  test("911 leads in the four regions that have it", () => {
    expect(numbers(JEDDAH)[0]).toBe("911");
    expect(numbers(RIYADH)[0]).toBe("911");
  });

  test("other regions get 998 and 994, not 911", () => {
    expect(numbers(ABHA)).toEqual(["998", "997", "994"]);
  });

  test("an unknown place shows every number", () => {
    expect(numbersFor(null).map((n) => n.number)).toEqual(["911", "997", "998", "994"]);
  });

  test("992 (Passports) is never offered as a rescue number", () => {
    for (const p of [JEDDAH, RIYADH, ABHA, ALULA]) expect(numbers(p)).not.toContain("992");
  });
});

describe("sun times", () => {
  /** Minutes after midnight, Saudi time. */
  const minutes = (d: Date) => ((d.getTime() / 60_000 + 180) % 1440);

  test("Riyadh midsummer: about 5:04 and 6:45", () => {
    const t = sunTimes(RIYADH, new Date("2026-06-21T09:00:00Z"));
    expect(Math.abs(minutes(t.sunrise) - (5 * 60 + 4))).toBeLessThan(4);
    expect(Math.abs(minutes(t.sunset) - (18 * 60 + 45))).toBeLessThan(4);
  });

  test("sunset comes after sunrise and clock text is Arabic", () => {
    const t = sunTimes(JEDDAH, new Date("2026-12-27T09:00:00Z"));
    expect(t.sunset.getTime()).toBeGreaterThan(t.sunrise.getTime());
    expect(saudiClock(t.sunrise)).toMatch(/ص$/);
    expect(saudiClock(t.sunset)).toMatch(/م$/);
  });
});

describe("seasons", () => {
  test("names the season on known dates", () => {
    expect(currentSeason(new Date(2026, 7, 24)).title).toBe("طلع سهيل");
    expect(currentSeason(new Date(2026, 9, 16)).title).toBe("الوسم");
    expect(currentSeason(new Date(2026, 11, 27)).title).toBe("المربعانية");
    expect(currentSeason(new Date(2027, 0, 10)).title).toBe("المربعانية");
    expect(currentSeason(new Date(2027, 4, 1)).title).toBe("ننتظر سهيل");
  });

  test("counts the days to Suhail", () => {
    expect(daysUntilSuhail(new Date(2027, 7, 23))).toBe(1);
    expect(daysUntilSuhail(new Date(2027, 7, 24))).toBe(0);
    expect(daysUntilSuhail(new Date(2027, 7, 25))).toBe(365);
  });
});
