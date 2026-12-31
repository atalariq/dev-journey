import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { logSchema, notesSchema } from "./lib/content-schema";
import { publishedOnly } from "./lib/published.mjs";

const log = defineCollection({
  loader: glob({ pattern: publishedOnly("./src/content/log"), base: "./src/content/log" }),
  schema: logSchema,
});

const notes = defineCollection({
  loader: glob({ pattern: [...publishedOnly("./src/content/notes"), "!refs/**"], base: "./src/content/notes" }),
  schema: notesSchema,
});

export const collections = { log, notes };
