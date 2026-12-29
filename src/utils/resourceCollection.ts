import { getCollection } from "astro:content";
import type { Resource } from "@data/resourceSchema";

/** Every article, drafts included: pass to the helpers in resources.ts, which leave drafts out. */
export async function getResources(): Promise<Resource[]> {
  const entries = await getCollection("resources");
  return entries.map((entry) => ({ slug: entry.id, ...entry.data }));
}
