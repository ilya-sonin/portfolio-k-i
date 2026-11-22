import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";
const projects = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/projects" }),
  schema: z.object({
    title: z.string(),
    category: z.enum(["Web", "AI", "Integration", "Legacy"]),
    subtitle: z.string(),
    task: z.string(),
    solution: z.string(),
    result: z.string(),
    stack: z.array(z.string()),
    image: z.string().optional(),
    gallery: z.array(z.string()).default([]),
    order: z.number(),
    concept: z.boolean().default(true),
    earlyScreenshots: z.boolean().default(false),
    url: z.url().optional(),
  }),
});
export const collections = { projects };
