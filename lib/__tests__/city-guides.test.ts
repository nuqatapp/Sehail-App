import { describe, expect, test } from "@jest/globals";
import wisdom from "../../data/wisdom.json";
import { CITY_GUIDES, recognise, townOf } from "../city-guides";

const dangers = wisdom.categories.fieldGuide.sections.flatMap((s) => s.items.map((i) => i.id));

describe("recognising a place", () => {
  test("north Jeddah is Jeddah, with its guide", () => {
    const answer = recognise({ lat: 21.75, lng: 39.12 });
    expect(answer.town.name).toBe("جدة");
    expect(answer.guide?.id).toBe("jeddah");
    expect(answer.km).toBeLessThan(30);
  });

  test("a rough place, 3 km off, still finds Jeddah", () => {
    expect(recognise({ lat: 21.57, lng: 39.19 }).guide?.id).toBe("jeddah");
  });

  test("Makkah is not called Jeddah, and Jeddah is offered as the closest guide", () => {
    const answer = recognise({ lat: 21.42, lng: 39.83 });
    expect(answer.town.name).toBe("مكة المكرمة");
    expect(answer.guide).toBeNull();
    expect(answer.closest?.guide.id).toBe("jeddah");
  });
});

describe.each(CITY_GUIDES)("the guide of $town", (guide) => {
  const lines = [...guide.safety, ...guide.activities.flatMap((a) => [...a.rules, ...a.places])];

  test("uses a town the app knows", () => expect(townOf(guide)).toBeDefined());

  test("every line has a source, and every source is used", () => {
    lines.forEach((line) => expect(guide.sources[line.source]?.url).toMatch(/^https:\/\//));
    expect([...new Set(lines.map((l) => l.source))].sort()).toEqual(Object.keys(guide.sources).sort());
  });

  test("every danger it points to exists", () => {
    guide.activities.flatMap((a) => a.watchOut).forEach((id) => expect(dangers).toContain(id));
  });
});

test("Riyadh is recognised with its own guide", () => {
  expect(recognise({ lat: 24.71, lng: 46.68 }).guide?.id).toBe("riyadh");
});
