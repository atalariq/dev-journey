import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const REQUIRED_WHEN_PUBLISHED = {
  log: ["title", "date", "summary"] as const,
  notes: ["title", "description", "date", "topic"] as const,
};

const log = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/log" }),
  schema: z
    .object({
      title: z.string().optional(),
      date: z.coerce.date().optional(),
      week: z.union([z.number(), z.string()]).optional(),
      summary: z.string().optional(),
      tags: z.array(z.string()).optional(),
      publish: z.boolean().default(false),
    })
    .superRefine((data, ctx) => {
      if (!data.publish) return;
      for (const field of REQUIRED_WHEN_PUBLISHED.log) {
        if (data[field] === undefined) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [field],
            message: `published log requires '${field}'`,
          });
        }
      }
    }),
});

const notes = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/notes" }),
  schema: z
    .object({
      title: z.string().optional(),
      description: z.string().optional(),
      date: z.coerce.date().optional(),
      updated: z.coerce.date().optional(),
      topic: z.string().optional(),
      tags: z.array(z.string()).optional(),
      status: z
        .enum(["scaffold", "seedling", "budding", "evergreen"])
        .optional(),
      publish: z.boolean().default(false),
    })
    .superRefine((data, ctx) => {
      if (!data.publish) return;
      for (const field of REQUIRED_WHEN_PUBLISHED.notes) {
        if (data[field] === undefined) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [field],
            message: `published note requires '${field}'`,
          });
        }
      }
    }),
});

export const collections = { log, notes };
