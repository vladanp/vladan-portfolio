import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const pages = defineCollection({
  loader: glob({ base: "./src/content", pattern: "**/*.md" }),
  schema: z.object({
    date: z.string(),
    heroStatement: z.string(),
    profileLabel: z.string(),
    currentRoleLabel: z.string(),
    approachIntro: z.string(),
    approachSectionTitle: z.string(),
    approachLede: z.string(),
    approach: z.array(
      z.object({
        title: z.string(),
        summary: z.string(),
      }),
    ),
    aiTitle: z.string(),
    aiSummary: z.string(),
    aiLabel: z.string(),
    toolsets: z.array(
      z.object({
        label: z.string(),
        items: z.string(),
      }),
    ),
    aboutTitle: z.string(),
    aboutSummary: z.string(),
    contactSectionTitle: z.string(),
  }),
});

export const collections = { pages };
