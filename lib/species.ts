/**
 * Dangerous animals and plants: the words, always inside the app.
 * Made from the approved photo set by scripts/data/build_species.py.
 */
import data from "../data/species.json";
import creditRows from "../data/photo-credits.json";

export type Habitat = "desert" | "mountain" | "sea";

export interface SpeciesPhoto {
  file: string;
  bytes: number;
  md5: string;
  /** Width divided by height. */
  ratio: number;
}

export interface Species {
  id: string;
  /** The matching item in the field guide (data/wisdom.json), if there is one. */
  appId: string | null;
  kind: "animal" | "plant";
  name: string;
  otherName: string;
  scientific: string;
  habitats: Habitat[];
  /** Region ids, as in data/saudi-places.json. */
  regions: string[];
  danger: "high" | "medium" | "low";
  about: string;
  /** Empty when no health source gives one. Never fill it with a guess. */
  firstStep: string | null;
  note: string;
  sources: string[];
  firstStepSources: string[];
  photos: SpeciesPhoto[];
}

export interface PhotoCredit {
  file: string;
  species: string;
  author: string;
  licence: string;
  licenceUrl: string;
  page: string;
  from: string;
  changes: string[];
}

export const SPECIES = data.species as Species[];
export const PHOTO_CREDITS = creditRows as PhotoCredit[];

const SOURCES = data.sources as Record<string, { name: string; url: string }>;
const RANK = { high: 0, medium: 1, low: 2 };

export const findSpecies = (id: string | undefined): Species | null => SPECIES.find((s) => s.id === id) ?? null;

/** One guide item can be two real species: الحرمل is the name of two plants. */
export const speciesOfGuideItem = (guideId: string | undefined): Species[] =>
  guideId ? SPECIES.filter((s) => s.appId === guideId) : [];

export const creditOf = (file: string): PhotoCredit | undefined => PHOTO_CREDITS.find((c) => c.file === file);

export const sourcesOf = (ids: string[]) => ids.map((id) => SOURCES[id]);

/** What may be met in a kind of place in one region, the most dangerous first. */
export const speciesIn = (habitat: Habitat, region: string): Species[] =>
  SPECIES.filter((s) => s.habitats.includes(habitat) && s.regions.includes(region)).sort(
    (a, b) => RANK[a.danger] - RANK[b.danger],
  );

/** Sizes are always shown before a download: "٣٫٢ ميجا". */
export function sizeText(bytes: number): string {
  const mb = bytes / 1_000_000;
  return `${Math.max(0.1, mb).toLocaleString("ar-EG", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} ميجا`;
}
