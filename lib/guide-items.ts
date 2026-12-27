/** Finds one danger, animal or plant in the field guide and opens its page. */
import { router } from "expo-router";
import wisdomData from "@/data/wisdom.json";

export type GuideItem = (typeof wisdomData.categories.fieldGuide.sections)[number]["items"][number];

export function findGuideItem(id: string): GuideItem | null {
  for (const section of wisdomData.categories.fieldGuide.sections) {
    const item = section.items.find((i) => i.id === id);
    if (item) return item;
  }
  return null;
}

export function openGuideItem(id: string): void {
  const item = findGuideItem(id);
  if (!item) return;
  const { name, description, action, source, dangerLevel } = item;
  router.push({ pathname: "/guide-detail", params: { id, name, description, action, source, dangerLevel } });
}
