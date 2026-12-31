// Runs after every build. Fails when dist/ holds an image or a sentence from a
// note that is not marked `publish: true`. Usage: bun scripts/check-private.mjs
import { readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { isPublished, walk } from "../src/lib/published.mjs";

const [dist = "dist", content = "src/content"] = process.argv.slice(2);
const stem = (file) => basename(file).split(".")[0];

const notes = ["log", "notes"].flatMap((name) => walk(join(content, name)).map((file) => join(content, name, file)));
if (!notes.length) throw new Error(`No vault under ${content}: run bun run setup:content`);
const text = new Map(notes.filter((file) => file.endsWith(".md")).map((file) => [file, readFileSync(file, "utf8")]));
const open = [...text.values()].filter(isPublished).join("\n");
const leaks = [];

const images = new Set(notes.filter((file) => !file.endsWith(".md")).map(stem));
const built = walk(dist);
for (const file of built.filter((file) => file.startsWith("_astro/")))
  if (images.has(stem(file)) && !open.includes(stem(file))) leaks.push(`${file}: image of a private note`);

const pages = built
  .filter((file) => /\.(html|xml|json|js|txt)$/.test(file))
  .map((file) => [file, readFileSync(join(dist, file), "utf8")]);
for (const [note, markdown] of text) {
  if (isPublished(markdown)) continue;
  // Plain sentences only: markup changes on its way into HTML.
  const sentences = markdown.split("\n").filter((line) => /^[\p{L}\d ,.:;()-]{50,}$/u.test(line) && !open.includes(line));
  for (const [file, html] of pages)
    if (sentences.some((sentence) => html.includes(sentence))) leaks.push(`${file}: text of ${note}`);
}

if (leaks.length) {
  console.error(`Private notes in the build:\n${leaks.join("\n")}`);
  process.exit(1);
}
console.log(`No private notes in ${built.length} built files (${text.size} notes checked).`);
