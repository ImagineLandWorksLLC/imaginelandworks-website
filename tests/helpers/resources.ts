/** Reads the article files directly, since `astro:content` only exists inside an Astro build. */
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parse } from "yaml";
import { resourceSchema, type Resource } from "../../src/data/resourceSchema";

const DIR = resolve(__dirname, "../../src/content/resources");

export const resources: (Resource & { body: string })[] = readdirSync(DIR)
  .filter((file) => file.endsWith(".md"))
  .map((file) => {
    const [, front = "", ...body] = readFileSync(resolve(DIR, file), "utf8").split(/^---$/m);
    return {
      slug: file.slice(0, -3),
      ...resourceSchema.parse(parse(front)),
      body: body.join("---"),
    };
  });
