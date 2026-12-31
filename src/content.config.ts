import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { resourceSchema } from "./data/resourceSchema";

const resources = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/resources" }),
  schema: resourceSchema,
});

export const collections = { resources };
