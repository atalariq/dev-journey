import { z } from "astro/zod";

// Strip arbitrary draft metadata before checking any published fields.
const draft = z.object({ publish: z.literal(false).default(false) });
const text = z.string().trim().min(1);
const date = z.union([
  z.date(),
  z.iso.date().pipe(z.coerce.date()),
  z.iso.datetime({ offset: true }).pipe(z.coerce.date()),
]);

const published = z.object({
  publish: z.literal(true),
  title: text,
  date,
  tags: z.array(text).optional(),
});

export const logSchema = z.union([
  draft,
  published.extend({
    summary: text,
    week: z.union([z.number(), text]).optional(),
  }),
]);

export const notesSchema = z.union([
  draft,
  published.extend({
    description: text,
    topic: text,
    updated: date.optional(),
    status: z.enum(["scaffold", "seedling", "budding", "evergreen"]).optional(),
  }),
]);
