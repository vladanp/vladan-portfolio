import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const pages = defineCollection({
  loader: glob({ base: "./src/content", pattern: "**/*.md" }),
  schema: z.object({
    date: z.string(),
    currentRoleLabel: z.string(),
    intro: z.string(),
    aiFocus: z.string(),
    stack: z.array(z.string()),
  }),
});

export const collections = { pages };
