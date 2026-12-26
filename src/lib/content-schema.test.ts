import { describe, expect, it } from "vitest";
import { logSchema, notesSchema } from "./content-schema";

const common = { publish: true, title: "  Title ", date: "2026-01-01" };
const log = { ...common, summary: "Summary" };
const note = { ...common, description: "Description", topic: " Web " };

for (const [name, schema, entry] of [
  ["log", logSchema, log],
  ["notes", notesSchema, note],
] as const) {
  describe(name, () => {
    it("discards draft metadata before validating fields", () => {
      expect(schema.parse({})).toEqual({ publish: false });
      expect(schema.parse({ publish: false, tags: "stub", date: null }))
        .toEqual({ publish: false });
      expect(schema.safeParse({ ...entry, publish: "true" }).success).toBe(false);
    });

    it("normalizes published fields and accepts YAML dates", () => {
      const date = new Date("2026-01-01");
      expect(schema.parse(entry)).toMatchObject({ title: "Title", date });
      expect(schema.parse({ ...entry, date })).toMatchObject({ date });
    });

    it("requires every published field and rejects blank text", () => {
      for (const key of Object.keys(entry).filter((key) => key !== "publish")) {
        for (const value of [undefined, "  "]) {
          expect(schema.safeParse({ ...entry, [key]: value }).success).toBe(false);
        }
      }
    });

    it("rejects invalid dates and malformed published tags", () => {
      for (const date of [null, false, 0, "invalid", "2026-02-30", new Date(NaN)]) {
        expect(schema.safeParse({ ...entry, date }).success).toBe(false);
      }
      expect(schema.safeParse({ ...entry, tags: "stub" }).success).toBe(false);
      expect(schema.safeParse({ ...entry, tags: [" "] }).success).toBe(false);
    });
  });
}

it("accepts scaffold notes and validates explicit update dates", () => {
  expect(notesSchema.parse({ ...note, status: "scaffold" })).toMatchObject({
    topic: "Web", status: "scaffold",
  });
  expect(notesSchema.safeParse({ ...note, updated: null }).success).toBe(false);
});
