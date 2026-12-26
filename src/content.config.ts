import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { logSchema, notesSchema } from "./lib/content-schema";

const log = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/log" }),
  schema: logSchema,
});

const notes = defineCollection({
  loader: glob({ pattern: ["**/*.md", "!refs/**"], base: "./src/content/notes" }),
  schema: notesSchema,
});

export const collections = { log, notes };
