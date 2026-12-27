import { beforeEach, describe, expect, jest, test } from "@jest/globals";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { existsSync, readFileSync, readdirSync } from "fs";
import { createHash } from "crypto";
import { join } from "path";
import regionData from "../../data/saudi-places.json";
import wisdom from "../../data/wisdom.json";
import { SPECIES_THUMBS } from "../../data/species-thumbs";
import { CITY_GUIDES } from "../city-guides";
import { creditOf, PHOTO_CREDITS, SPECIES, sourcesOf, speciesIn, speciesOfGuideItem } from "../species";
import * as trips from "../trips";

const mockPhone = new Set<string>();
const mockSave = jest.fn(async (photo: { file: string }) => void mockPhone.add(photo.file));
jest.mock("../photo-store", () => ({
  savedPhotos: async () => [...mockPhone],
  savePhoto: (photo: { file: string }) => mockSave(photo),
  removePhotos: async (files: string[]) => files.forEach((f) => mockPhone.delete(f)),
  savedPhotoAddress: (file: string) => `file:///${file}`,
}));

const root = join(__dirname, "../..");
const desert: trips.Trip = { habitat: "desert", region: "riyadh" };
const mountain: trips.Trip = { habitat: "mountain", region: "makkah" };
const names = (t: trips.Trip) => trips.tripPhotos(t).map((p) => p.file).sort();

describe("the animals and plants", () => {
  test("every photo is there, unchanged, credited and allowed", () => {
    const files = readdirSync(join(root, "public/photos")).sort();
    const photos = SPECIES.flatMap((s) => s.photos);
    expect(photos.map((p) => p.file).sort()).toEqual(files);
    expect(PHOTO_CREDITS).toHaveLength(files.length);
    for (const p of photos) {
      const raw = readFileSync(join(root, "public/photos", p.file));
      expect(raw.length).toBe(p.bytes);
      expect(createHash("md5").update(raw).digest("hex")).toBe(p.md5);
      const credit = creditOf(p.file)!;
      expect(credit.author).toBeTruthy();
      expect(["CC BY 4.0", "CC0"]).toContain(credit.licence);
      expect(credit.licenceUrl).toMatch(/^https:\/\/creativecommons\.org\//);
      expect(credit.page).toMatch(/^https:\/\//);
    }
  });

  test("words are complete and sources are named", () => {
    const regions = regionData.regions.map((r) => r.id);
    for (const s of SPECIES) {
      expect(s.about).toBeTruthy();
      expect(s.habitats.length).toBeGreaterThan(0);
      expect(s.regions.every((r) => regions.includes(r))).toBe(true);
      expect(sourcesOf([...s.sources, ...s.firstStepSources]).every((x) => x?.name && x.url.startsWith("https://"))).toBe(true);
      // A first step always names a health source.
      expect(Boolean(s.firstStep)).toBe(s.firstStepSources.length > 0);
      expect(Boolean(SPECIES_THUMBS[s.id])).toBe(s.photos.length > 0);
      if (s.photos.length) expect(existsSync(join(root, `assets/species/${s.id}.webp`))).toBe(true);
    }
  });

  test("no first step is made up where no health source gives one", () => {
    expect(SPECIES.filter((s) => !s.firstStep).map((s) => s.id).sort()).toEqual(["camel_spider", "fire_coral"]);
  });

  test("الحرمل is two plants, and every link to the guide is real", () => {
    expect(speciesOfGuideItem("fg7").map((s) => s.id).sort()).toEqual(["peganum", "rhazya"]);
    const guide = wisdom.categories.fieldGuide.sections.flatMap((s) => s.items.map((i) => i.id));
    for (const s of SPECIES) if (s.appId) expect(guide).toContain(s.appId);
  });

  test("the sea shows sea animals only, and only where there is a sea", () => {
    expect(speciesIn("sea", "makkah").length).toBeGreaterThan(5);
    expect(speciesIn("sea", "riyadh")).toEqual([]);
    expect(trips.regionsWith("sea").map((r) => r.id)).not.toContain("riyadh");
    expect(speciesIn("sea", "makkah").some((s) => s.id === "yellow_scorpion")).toBe(false);
  });

  test("every city activity opens a trip that has something to show", () => {
    for (const a of CITY_GUIDES.flatMap((g) => g.activities)) expect(trips.tripSpecies(a.trip).length).toBeGreaterThan(0);
  });
});

describe("photos for a trip", () => {
  beforeEach(async () => {
    mockPhone.clear();
    mockSave.mockReset();
    mockSave.mockImplementation(async (photo) => void mockPhone.add(photo.file));
    await AsyncStorage.clear();
    trips.forgetTrips();
  });

  test("a download brings exactly this trip's photos", async () => {
    expect(await trips.downloadTrip(desert)).toBe(true);
    expect([...mockPhone].sort()).toEqual(names(desert));
    expect(trips.missingFrom(desert, [...mockPhone])).toEqual([]);
  });

  test("a photo two trips share is downloaded once, and stays until no trip needs it", async () => {
    const shared = names(desert).filter((f) => names(mountain).includes(f));
    expect(shared.length).toBeGreaterThan(0);
    await trips.downloadTrip(desert);
    await trips.downloadTrip(mountain);
    expect(mockSave).toHaveBeenCalledTimes(new Set([...names(desert), ...names(mountain)]).size);

    await trips.removeTrip(desert);
    expect([...mockPhone].sort()).toEqual(names(mountain));
    await trips.removeTrip(mountain);
    expect(mockPhone.size).toBe(0);
  });

  test("a download that stops goes on later with what is missing", async () => {
    let left = 5;
    mockSave.mockImplementation(async (photo) => {
      if (left-- <= 0) throw new Error("no internet");
      mockPhone.add(photo.file);
    });
    expect(await trips.downloadTrip(desert)).toBe(false);
    expect(mockPhone.size).toBe(5);

    // The app is closed and opened again: the trip and its five photos are still known.
    trips.forgetTrips();
    mockSave.mockReset();
    mockSave.mockImplementation(async (photo) => void mockPhone.add(photo.file));
    expect(await trips.downloadTrip(desert)).toBe(true);
    expect(mockSave).toHaveBeenCalledTimes(names(desert).length - 5);
  });

  test("two quick taps start one download", async () => {
    const [first, second] = await Promise.all([trips.downloadTrip(desert), trips.downloadTrip(desert)]);
    expect([first, second].sort()).toEqual([false, true]);
    expect(mockSave).toHaveBeenCalledTimes(names(desert).length);
  });

  test("an old photo from an earlier version is cleaned away", async () => {
    mockPhone.add("wolf_1.00000000.webp");
    await trips.downloadTrip(desert);
    expect(mockPhone.has("wolf_1.00000000.webp")).toBe(false);
  });

  test("a broken saved list does not stop the app", async () => {
    await AsyncStorage.setItem("sehail_photo_trips", '[{"habitat":"moon","region":"x"},null]');
    expect(await trips.downloadTrip(desert)).toBe(true);
  });

  test("the size to give back leaves out photos another trip needs", () => {
    const now = { trips: [desert, mountain], saved: [...names(desert), ...names(mountain)] };
    const own = trips.tripPhotos(desert).filter((p) => !names(mountain).includes(p.file));
    expect(trips.freedBy(desert, now)).toBe(trips.totalBytes(own));
  });
});
