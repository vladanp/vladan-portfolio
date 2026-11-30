import { type CollectionEntry, getEntry } from "astro:content";

export type HomepageData = CollectionEntry<"pages">["data"];

export async function getHomepageData(): Promise<HomepageData> {
  const entry = await getEntry("pages", "homepage");
  if (!entry) {
    throw new Error("Missing required pages/homepage content entry.");
  }
  return entry.data;
}
