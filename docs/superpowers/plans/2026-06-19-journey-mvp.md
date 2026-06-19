# Journey Digital Garden — MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Stand up a from-scratch Astro site (`journey.atalariq.dev`) that publishes weekly journal entries (and a minimal notes section) sourced via symlink from the private `~/Grimoire` vault, deployed manually to Cloudflare Pages.

**Architecture:** A code-only public repo `~/Repos/dev-journey`. Content lives in `~/Grimoire` and is exposed to Astro through two symlinks under `src/content/`. Astro 5 content collections (`glob()` loader) read the symlinked dirs; publishing is opt-in via `publish: true` frontmatter, enforced at the schema layer. The site is statically built **locally** (where symlinks resolve) and deployed with `wrangler pages deploy dist`. A plain-CSS design-token system (`@layer` + custom properties) provides a typography-first reading experience with a no-flash dark-mode toggle.

**Tech Stack:** Bun 1.3.x (runtime + package manager), Astro 5 + TypeScript, `@astrojs/sitemap`, `@astrojs/rss`, Vitest (pure-logic tests), Wrangler (deploy).

## Global Constraints

- **Runtime/PM:** Bun (`bun`, `bunx`) — NOT node/npm. Bun 1.3.14 confirmed installed.
- **Framework:** Astro 5, strict TypeScript.
- **Site URL (verbatim):** `https://journey.atalariq.dev`
- **CF Pages project name (verbatim):** `dev-journey`
- **Publishing is opt-in:** an entry is built only if frontmatter `publish: true`. Absent/`false` ⇒ not built. Default is `false`.
- **Only `~/Grimoire/Logs/Weekly` and `~/Grimoire/Notes` are exposed** (via symlink). Nothing else in Grimoire may be reachable by the build.
- **Repo is public and code-only:** no content committed. Symlinks and build artifacts are git-ignored; content is reproduced on a fresh clone via `scripts/setup-content.sh`.
- **Build runs locally only** (symlinks don't resolve in CF cloud build). Deploy = `bun run deploy`.
- **Design tokens are plain CSS custom properties** in `src/styles/tokens.css`, organized with `@layer reset, tokens, base, components, utilities`. Typography-first: ~65ch measure.
- **Grimoire is not a code repo:** never write SPEC/PLAN files into it. Only the §9 context-file edits and seed content are allowed there, and only with the user's confirmation.

---

## File Structure

```
~/Repos/dev-journey/
├── package.json                 # scripts: dev, build, preview, deploy, test; deps
├── astro.config.mjs             # site URL, sitemap integration
├── tsconfig.json                # extends astro/tsconfigs/strict
├── vitest.config.ts             # pure-logic unit tests
├── .gitignore                   # node_modules, dist, .astro, content symlinks
├── README.md                    # setup + publish workflow
├── scripts/
│   └── setup-content.sh         # (re)create the two content symlinks idempotently
├── docs/superpowers/
│   ├── specs/2026-06-19-journey-digital-garden-design.md   # carried over
│   └── plans/2026-06-19-journey-mvp.md                     # this file, carried over
└── src/
    ├── content.config.ts        # log + notes collections (glob loader + zod schema)
    ├── content/
    │   ├── log   -> ~/Grimoire/Logs/Weekly   (symlink, git-ignored)
    │   └── notes -> ~/Grimoire/Notes         (symlink, git-ignored)
    ├── lib/
    │   ├── collections.ts        # pure helpers: onlyPublished, sortByDateDesc, groupByTopic
    │   └── collections.test.ts   # vitest unit tests for the helpers
    ├── styles/
    │   ├── reset.css
    │   ├── tokens.css            # single source of truth for design tokens
    │   └── global.css            # base typography, @layer wiring
    ├── layouts/
    │   ├── BaseLayout.astro      # <html>, head, header/footer, theme bootstrap
    │   └── ProseLayout.astro     # BaseLayout + centered ~65ch article column
    ├── components/
    │   ├── Header.astro
    │   ├── Footer.astro
    │   └── ThemeToggle.astro     # data-theme toggle + localStorage
    └── pages/
        ├── index.astro           # home: intro + latest log + featured notes
        ├── log/
        │   ├── index.astro       # weekly list (newest first)
        │   └── [...slug].astro   # single weekly entry
        ├── notes/
        │   ├── index.astro       # notes index grouped by topic
        │   └── [...slug].astro   # single note
        └── rss.xml.ts            # RSS feed of published logs
```

---

## Task 1: Project scaffold (Bun + Astro + git)

**Files:**

- Create: `~/Repos/dev-journey/` (Astro project), `.gitignore`, `README.md`
- Create: `~/Repos/dev-journey/docs/superpowers/specs/2026-06-19-journey-digital-garden-design.md` (carried over)
- Create: `~/Repos/dev-journey/docs/superpowers/plans/2026-06-19-journey-mvp.md` (carried over)
- Modify: `astro.config.mjs`, `package.json`

**Interfaces:**

- Produces: a buildable Astro project at `~/Repos/dev-journey` with `site: 'https://journey.atalariq.dev'`; scripts `dev`, `build`, `preview` available via `bun run`.

- [ ] **Step 1: Scaffold the Astro project with Bun**

```bash
cd ~/Repos
bun create astro@latest journey -- --template minimal --no-install --no-git --typescript strict --yes
cd ~/Repos/dev-journey
bun install
```

Expected: project created at `~/Repos/dev-journey`, `bun install` completes, `node_modules/` present.

- [ ] **Step 2: Initialize git**

```bash
cd ~/Repos/dev-journey
git init
git branch -m main
```

Expected: empty repo on `main`.

- [ ] **Step 3: Write `.gitignore`**

Replace the generated `.gitignore` contents with:

```gitignore
# build output
dist/
.astro/

# deps
node_modules/

# content symlinks (point into private ~/Grimoire — never commit content)
src/content/log
src/content/notes

# env / local
.env
.env.production
.dev.vars
.wrangler/

# os / editor
.DS_Store
```

- [ ] **Step 4: Set the site URL in `astro.config.mjs`**

Replace `astro.config.mjs` with:

```js
// @ts-check
import { defineConfig } from "astro/config"

export default defineConfig({
  site: "https://journey.atalariq.dev",
})
```

- [ ] **Step 5: Carry over the spec and this plan**

```bash
cd ~/Repos/dev-journey
mkdir -p docs/superpowers/specs docs/superpowers/plans
cp ~/Repos/digital-garden/docs/superpowers/specs/2026-06-19-journey-digital-garden-design.md docs/superpowers/specs/
cp ~/Repos/digital-garden/docs/superpowers/plans/2026-06-19-journey-mvp.md docs/superpowers/plans/
```

- [ ] **Step 6: Write `README.md`**

````markdown
# Journey

Personal digital garden — weekly journal + notes — built with Astro.
Live at https://journey.atalariq.dev

Content is **not** stored in this repo. It lives in the private `~/Grimoire`
vault and is exposed to the build via two symlinks under `src/content/`.

## Setup (fresh clone)

```bash
bun install
bun run setup:content   # creates src/content/{log,notes} symlinks into ~/Grimoire
```
````

## Develop

```bash
bun run dev
```

## Publish

1. In `~/Grimoire`, add `publish: true` to a note in `Notes/` or `Logs/Weekly/`.
2. From this repo: `bun run deploy` (builds locally, then `wrangler pages deploy dist`).

Only `publish: true` entries are built. The build runs locally because the
symlinks only resolve where `~/Grimoire` is present.

````

- [ ] **Step 7: Verify the scaffold builds and commit**

```bash
cd ~/Repos/dev-journey
bun run build
````

Expected: `astro build` completes, `dist/` produced (a default page is fine at this stage).

```bash
git add -A
git commit -m "chore: scaffold astro project with bun"
```

---

## Task 2: Design system (tokens, reset, base typography, BaseLayout)

**Files:**

- Create: `src/styles/reset.css`, `src/styles/tokens.css`, `src/styles/global.css`
- Create: `src/layouts/BaseLayout.astro`, `src/components/Header.astro`, `src/components/Footer.astro`

**Interfaces:**

- Produces: `BaseLayout.astro` with props `{ title: string; description?: string }`, a named default `<slot />`, and global styles applied. Later tasks render pages by wrapping content in `BaseLayout` or `ProseLayout`.

- [ ] **Step 1: Write `src/styles/reset.css`**

```css
@layer reset {
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }
  * {
    margin: 0;
  }
  html {
    -webkit-text-size-adjust: 100%;
  }
  body {
    min-height: 100vh;
    line-height: 1.6;
    -webkit-font-smoothing: antialiased;
  }
  img,
  picture,
  svg,
  video {
    display: block;
    max-width: 100%;
  }
  input,
  button,
  textarea,
  select {
    font: inherit;
  }
  p,
  h1,
  h2,
  h3,
  h4,
  h5,
  h6 {
    overflow-wrap: break-word;
  }
  a {
    color: inherit;
  }
}
```

- [ ] **Step 2: Write `src/styles/tokens.css` (single source of truth)**

```css
@layer tokens {
  :root {
    /* type scale (1.25 minor third) */
    --font-sans: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    --font-serif: ui-serif, Georgia, Cambria, "Times New Roman", serif;
    --font-mono: ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace;
    --step--1: clamp(0.83rem, 0.8rem + 0.15vw, 0.9rem);
    --step-0: clamp(1rem, 0.95rem + 0.25vw, 1.125rem);
    --step-1: clamp(1.25rem, 1.15rem + 0.5vw, 1.5rem);
    --step-2: clamp(1.56rem, 1.4rem + 0.8vw, 2rem);
    --step-3: clamp(1.95rem, 1.7rem + 1.25vw, 2.75rem);

    /* spacing scale */
    --space-2xs: 0.25rem;
    --space-xs: 0.5rem;
    --space-s: 0.75rem;
    --space-m: 1rem;
    --space-l: 1.5rem;
    --space-xl: 2.5rem;
    --space-2xl: 4rem;

    /* measure / radii / shadow */
    --measure: 65ch;
    --radius: 0.5rem;
    --shadow: 0 1px 3px rgb(0 0 0 / 0.12), 0 1px 2px rgb(0 0 0 / 0.06);

    /* light palette */
    --color-bg: hsl(40 30% 98%);
    --color-surface: hsl(40 25% 95%);
    --color-text: hsl(220 20% 18%);
    --color-muted: hsl(220 12% 42%);
    --color-border: hsl(220 14% 86%);
    --color-accent: hsl(255 70% 55%);
    --color-accent-fg: hsl(0 0% 100%);
  }

  :root[data-theme="dark"] {
    --color-bg: hsl(225 18% 11%);
    --color-surface: hsl(225 16% 15%);
    --color-text: hsl(220 18% 90%);
    --color-muted: hsl(220 10% 64%);
    --color-border: hsl(225 12% 26%);
    --color-accent: hsl(255 80% 72%);
    --color-accent-fg: hsl(225 18% 11%);
    --shadow: 0 1px 3px rgb(0 0 0 / 0.5);
  }
}
```

- [ ] **Step 3: Write `src/styles/global.css`**

```css
@layer reset, tokens, base, components, utilities;

@import "./reset.css";
@import "./tokens.css";

@layer base {
  html {
    color-scheme: light dark;
  }
  body {
    background: var(--color-bg);
    color: var(--color-text);
    font-family: var(--font-sans);
    font-size: var(--step-0);
  }
  h1 {
    font-size: var(--step-3);
    line-height: 1.1;
    letter-spacing: -0.02em;
  }
  h2 {
    font-size: var(--step-2);
    line-height: 1.2;
    margin-top: var(--space-xl);
  }
  h3 {
    font-size: var(--step-1);
    line-height: 1.3;
    margin-top: var(--space-l);
  }
  p,
  ul,
  ol,
  blockquote,
  pre {
    margin-block: var(--space-m);
  }
  a {
    color: var(--color-accent);
    text-underline-offset: 0.15em;
  }
  code {
    font-family: var(--font-mono);
    font-size: 0.9em;
  }
  pre {
    background: var(--color-surface);
    padding: var(--space-m);
    border-radius: var(--radius);
    overflow-x: auto;
  }
  blockquote {
    border-left: 3px solid var(--color-accent);
    padding-left: var(--space-m);
    color: var(--color-muted);
  }
}

@layer utilities {
  .measure {
    max-width: var(--measure);
  }
  .muted {
    color: var(--color-muted);
  }
  .stack > * + * {
    margin-block-start: var(--space-m);
  }
}
```

- [ ] **Step 4: Write `src/components/Header.astro`**

```astro
---
import ThemeToggle from './ThemeToggle.astro';
---
<header class="site-header">
  <a href="/" class="brand">journey</a>
  <nav>
    <a href="/log">log</a>
    <a href="/notes">notes</a>
    <ThemeToggle />
  </nav>
</header>

<style>
  .site-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: var(--space-m) var(--space-l);
    border-bottom: 1px solid var(--color-border);
  }
  .brand { font-weight: 700; text-decoration: none; }
  nav { display: flex; gap: var(--space-m); align-items: center; }
</style>
```

> Note: `ThemeToggle.astro` is created in Task 3. This component will not build until then; build verification for this task happens in Task 3 Step 5.

- [ ] **Step 5: Write `src/components/Footer.astro`**

```astro
---
const year = new Date().getFullYear();
---
<footer class="site-footer muted">
  <p>© {year} Atalariq · <a href="/rss.xml">RSS</a></p>
</footer>

<style>
  .site-footer {
    padding: var(--space-l);
    border-top: 1px solid var(--color-border);
    font-size: var(--step--1);
    text-align: center;
  }
</style>
```

- [ ] **Step 6: Write `src/layouts/BaseLayout.astro`**

```astro
---
import '../styles/global.css';
import Header from '../components/Header.astro';
import Footer from '../components/Footer.astro';

interface Props {
  title: string;
  description?: string;
}
const { title, description } = Astro.props;
---
<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{title}</title>
    {description && <meta name="description" content={description} />}
    <link rel="alternate" type="application/rss+xml" title="Journey" href="/rss.xml" />
    {/* no-flash theme bootstrap: runs before paint */}
    <script is:inline>
      const stored = localStorage.getItem('theme');
      const theme = stored ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
      document.documentElement.dataset.theme = theme;
    </script>
  </head>
  <body>
    <Header />
    <main><slot /></main>
    <Footer />
  </body>
</html>
```

(Build verification deferred to Task 3 Step 5, since `Header` depends on `ThemeToggle`. No commit yet — committed in Task 3.)

---

## Task 3: Dark-mode toggle (data-theme + localStorage)

**Files:**

- Create: `src/components/ThemeToggle.astro`

**Interfaces:**

- Consumes: the `data-theme` attribute set by `BaseLayout`'s inline bootstrap script (Task 2).
- Produces: a `<button>` that flips `document.documentElement.dataset.theme` and persists to `localStorage`.

- [ ] **Step 1: Write `src/components/ThemeToggle.astro`**

```astro
<button id="theme-toggle" type="button" aria-label="Toggle color theme">
  <span aria-hidden="true" class="icon-light">☀</span>
  <span aria-hidden="true" class="icon-dark">☾</span>
</button>

<style>
  #theme-toggle {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    padding: var(--space-2xs) var(--space-xs);
    cursor: pointer;
    line-height: 1;
  }
  :root[data-theme="dark"] .icon-light,
  :root[data-theme="light"] .icon-dark { display: none; }
</style>

<script>
  const btn = document.getElementById('theme-toggle');
  btn?.addEventListener('click', () => {
    const root = document.documentElement;
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    localStorage.setItem('theme', next);
  });
</script>
```

- [ ] **Step 2: Add a temporary smoke page to verify the layout renders**

Replace `src/pages/index.astro` (the generated one) with a temporary check:

```astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
---
<BaseLayout title="Journey" description="Learning journey">
  <div class="measure stack" style="margin-inline:auto; padding:var(--space-xl) var(--space-l)">
    <h1>Journey</h1>
    <p>Design system smoke test. Toggle the theme in the header.</p>
  </div>
</BaseLayout>
```

(This page is replaced by the real home in Task 7.)

- [ ] **Step 3: Run dev server and visually confirm (manual)**

```bash
bun run dev
```

Expected: page loads at `http://localhost:4321`, theme toggle flips light/dark, refreshing keeps the chosen theme (localStorage). Stop the server with Ctrl-C.

- [ ] **Step 4: Type-check**

```bash
bunx astro check
```

Expected: 0 errors.

- [ ] **Step 5: Build and commit (Tasks 2 + 3 together)**

```bash
bun run build
```

Expected: `astro build` completes with no errors; `dist/index.html` exists.

```bash
git add -A
git commit -m "feat: design tokens, base layout, and dark-mode toggle"
```

---

## Task 4: Content collections + pure helpers + content symlinks + seed

**Files:**

- Create: `src/content.config.ts`
- Create: `src/lib/collections.ts`, `src/lib/collections.test.ts`
- Create: `scripts/setup-content.sh`
- Create: `vitest.config.ts`
- Modify: `package.json` (add `test` and `setup:content` scripts)
- Create (in Grimoire, with user confirmation): seed weekly logs + mark one note `publish: true`

**Interfaces:**

- Produces:
  - Collections `log` and `notes` (queryable via `getCollection('log')` / `getCollection('notes')`).
  - `onlyPublished<T extends { data: { publish: boolean } }>(entries: T[]): T[]`
  - `sortByDateDesc<T extends { data: { date: Date } }>(entries: T[]): T[]`
  - `groupByTopic<T extends { data: { topic: string } }>(entries: T[]): Map<string, T[]>`
  - `log` entry `data`: `{ title, date, week?, summary, tags?, publish }`
  - `notes` entry `data`: `{ title, description, date, updated?, topic, tags?, status?, publish }`
  - For published entries the required fields are guaranteed present (enforced by schema `superRefine`).

- [ ] **Step 1: Write `src/content.config.ts`**

The schema is **lenient by default** (Grimoire stubs have no frontmatter) but **strict when `publish: true`**, so half-baked notes are silently excluded while a published-but-malformed entry fails the build loudly.

```ts
import { defineCollection, z } from "astro:content"
import { glob } from "astro/loaders"

const REQUIRED_WHEN_PUBLISHED = {
  log: ["title", "date", "summary"] as const,
  notes: ["title", "description", "date", "topic"] as const,
}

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
      if (!data.publish) return
      for (const field of REQUIRED_WHEN_PUBLISHED.log) {
        if (data[field] === undefined) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [field],
            message: `published log requires '${field}'`,
          })
        }
      }
    }),
})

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
      status: z.enum(["seedling", "budding", "evergreen"]).optional(),
      publish: z.boolean().default(false),
    })
    .superRefine((data, ctx) => {
      if (!data.publish) return
      for (const field of REQUIRED_WHEN_PUBLISHED.notes) {
        if (data[field] === undefined) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [field],
            message: `published note requires '${field}'`,
          })
        }
      }
    }),
})

export const collections = { log, notes }
```

- [ ] **Step 2: Write the failing helper tests `src/lib/collections.test.ts`**

```ts
import { describe, it, expect } from "vitest"
import { onlyPublished, sortByDateDesc, groupByTopic } from "./collections"

const d = (s: string) => new Date(s)

describe("onlyPublished", () => {
  it("keeps only entries with publish === true", () => {
    const entries = [{ data: { publish: true } }, { data: { publish: false } }]
    expect(onlyPublished(entries)).toHaveLength(1)
    expect(onlyPublished(entries)[0].data.publish).toBe(true)
  })
})

describe("sortByDateDesc", () => {
  it("sorts newest first and does not mutate input", () => {
    const input = [
      { data: { date: d("2026-01-01") } },
      { data: { date: d("2026-03-01") } },
      { data: { date: d("2026-02-01") } },
    ]
    const out = sortByDateDesc(input)
    expect(out.map((e) => e.data.date.getMonth())).toEqual([2, 1, 0])
    expect(input[0].data.date.getMonth()).toBe(0) // unchanged
  })
})

describe("groupByTopic", () => {
  it("buckets entries by topic preserving order", () => {
    const input = [
      { data: { topic: "webdev" } },
      { data: { topic: "math" } },
      { data: { topic: "webdev" } },
    ]
    const map = groupByTopic(input)
    expect(map.get("webdev")).toHaveLength(2)
    expect(map.get("math")).toHaveLength(1)
  })
})
```

- [ ] **Step 3: Add vitest config and scripts, run tests to confirm they FAIL**

Create `vitest.config.ts`:

```ts
import { defineConfig } from "vitest/config"

export default defineConfig({
  test: { include: ["src/**/*.test.ts"] },
})
```

Add to `package.json` `scripts` (keep existing `dev`/`build`/`preview`):

```json
"test": "vitest run",
"setup:content": "bash scripts/setup-content.sh"
```

Install vitest:

```bash
bun add -d vitest
```

Run:

```bash
bun run test
```

Expected: FAIL — `Failed to resolve import "./collections"` / functions not defined.

- [ ] **Step 4: Implement `src/lib/collections.ts`**

Helpers are generic over a minimal structural shape so they unit-test without the Astro runtime.

```ts
/** Keep only opt-in published entries. */
export function onlyPublished<T extends { data: { publish: boolean } }>(entries: T[]): T[] {
  return entries.filter((e) => e.data.publish === true)
}

/** Newest first. Non-mutating. */
export function sortByDateDesc<T extends { data: { date: Date } }>(entries: T[]): T[] {
  return [...entries].sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf())
}

/** Bucket entries by their `topic`, preserving first-seen order. */
export function groupByTopic<T extends { data: { topic: string } }>(
  entries: T[],
): Map<string, T[]> {
  const map = new Map<string, T[]>()
  for (const entry of entries) {
    const bucket = map.get(entry.data.topic)
    if (bucket) bucket.push(entry)
    else map.set(entry.data.topic, [entry])
  }
  return map
}
```

- [ ] **Step 5: Run tests to confirm they PASS**

```bash
bun run test
```

Expected: 3 passing tests.

- [ ] **Step 6: Write `scripts/setup-content.sh` (idempotent symlinks)**

```bash
#!/usr/bin/env bash
# Create the content symlinks from the private Grimoire vault into src/content.
# Idempotent: removes an existing link/dir at the target before relinking.
set -euo pipefail

GRIMOIRE="${GRIMOIRE:-$HOME/Grimoire}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

link() {
  local src="$1" dest="$2"
  if [[ ! -d "$src" ]]; then
    echo "ERROR: source not found: $src" >&2
    exit 1
  fi
  rm -rf "$dest"
  ln -s "$src" "$dest"
  echo "linked $dest -> $src"
}

mkdir -p "$ROOT/src/content"
link "$GRIMOIRE/Logs/Weekly" "$ROOT/src/content/log"
link "$GRIMOIRE/Notes"       "$ROOT/src/content/notes"
```

- [ ] **Step 7: Create the symlinks**

```bash
cd ~/Repos/dev-journey
bun run setup:content
ls -l src/content
```

Expected: `log -> /home/atalariq/Grimoire/Logs/Weekly` and `notes -> /home/atalariq/Grimoire/Notes`.

- [ ] **Step 8: Seed content in Grimoire (REQUIRES USER CONFIRMATION — writes to PKM)**

> This is the only write into `~/Grimoire`. Confirm with the user before running. The two weekly files are new (the dir is empty); the note edit adds frontmatter to one existing note — the user may pick a different note.

Create `~/Grimoire/Logs/Weekly/2026-W24.md`:

```markdown
---
title: "Minggu 24 — Mulai membangun Journey"
date: 2026-06-15
week: 24
summary: "Memutuskan migrasi dari Quartz ke Astro dan menata ulang alur publikasi dari Grimoire."
tags: [meta, astro]
publish: true
---

Minggu ini fokus pada keputusan arsitektur: memisahkan konten (Grimoire) dari
framework publikasi (Astro). Symlink jadi kunci — satu sumber kebenaran, tanpa
langkah sinkronisasi.
```

Create `~/Grimoire/Logs/Weekly/2026-W23.md`:

```markdown
---
title: "Minggu 23 — Riset opsi migrasi"
date: 2026-06-08
week: 23
summary: "Membandingkan tetap di Quartz vs pindah ke Astro from-scratch."
tags: [meta]
publish: true
---

Menimbang beban maintenance fork Quartz versus kebebasan desain Astro.
Kesimpulan sementara: Astro menang untuk kontrol jangka panjang.
```

Mark one existing note as published — add this frontmatter block to the TOP of `~/Grimoire/Notes/frontend-tools-map.md` (user may choose another note):

```markdown
---
title: "Peta Tooling Frontend"
description: "Peta ringkas ekosistem tooling frontend dan kapan memakai masing-masing."
date: 2026-05-29
topic: webdev
tags: [frontend, tools]
status: budding
publish: true
---
```

- [ ] **Step 9: Verify the build picks up exactly the published entries**

```bash
cd ~/Repos/dev-journey
bunx astro sync
bun run build
```

Expected: build completes; no schema errors despite frontmatter-less stubs in `Notes/` (they default to `publish: false` and are excluded).

- [ ] **Step 10: Commit (code only — content stays in Grimoire)**

```bash
git add src/content.config.ts src/lib/ scripts/ vitest.config.ts package.json bun.lock
git commit -m "feat: content collections, publish-gated schema, and content helpers"
```

---

## Task 5: Weekly log pages (`/log` index + `/log/[...slug]`)

**Files:**

- Create: `src/pages/log/index.astro`
- Create: `src/pages/log/[...slug].astro`
- Create: `src/layouts/ProseLayout.astro`

**Interfaces:**

- Consumes: `getCollection('log')`, `onlyPublished`, `sortByDateDesc`, `render` from `astro:content`.
- Produces: `ProseLayout.astro` with props `{ title: string; description?: string }` rendering a centered ~65ch article column inside `BaseLayout`.

- [ ] **Step 1: Write `src/layouts/ProseLayout.astro`**

```astro
---
import BaseLayout from './BaseLayout.astro';

interface Props {
  title: string;
  description?: string;
}
const { title, description } = Astro.props;
---
<BaseLayout title={title} description={description}>
  <article class="prose measure stack">
    <slot />
  </article>
</BaseLayout>

<style>
  .prose {
    margin-inline: auto;
    padding: var(--space-xl) var(--space-l);
  }
</style>
```

- [ ] **Step 2: Write `src/pages/log/index.astro`**

```astro
---
import { getCollection } from 'astro:content';
import { onlyPublished, sortByDateDesc } from '../../lib/collections';
import ProseLayout from '../../layouts/ProseLayout.astro';

const logs = sortByDateDesc(onlyPublished(await getCollection('log')));
---
<ProseLayout title="Log — Journey" description="Jurnal mingguan perjalanan belajar.">
  <h1>Log Mingguan</h1>
  <ul class="log-list">
    {logs.map((entry) => (
      <li>
        <a href={`/log/${entry.id}/`}>{entry.data.title}</a>
        <p class="muted">
          <time datetime={entry.data.date!.toISOString()}>
            {entry.data.date!.toLocaleDateString('id-ID', { dateStyle: 'long' })}
          </time>
          {entry.data.summary && <> · {entry.data.summary}</>}
        </p>
      </li>
    ))}
  </ul>
</ProseLayout>

<style>
  .log-list { list-style: none; padding: 0; }
  .log-list li { margin-block: var(--space-l); }
  .log-list a { font-size: var(--step-1); font-weight: 600; text-decoration: none; }
</style>
```

- [ ] **Step 3: Write `src/pages/log/[...slug].astro`**

```astro
---
import { getCollection, render } from 'astro:content';
import { onlyPublished } from '../../lib/collections';
import ProseLayout from '../../layouts/ProseLayout.astro';

export async function getStaticPaths() {
  const logs = onlyPublished(await getCollection('log'));
  return logs.map((entry) => ({ params: { slug: entry.id }, props: { entry } }));
}

const { entry } = Astro.props;
const { Content } = await render(entry);
---
<ProseLayout title={entry.data.title!} description={entry.data.summary}>
  <p class="muted">
    <time datetime={entry.data.date!.toISOString()}>
      {entry.data.date!.toLocaleDateString('id-ID', { dateStyle: 'long' })}
    </time>
    {entry.data.week && <> · Minggu {entry.data.week}</>}
  </p>
  <h1>{entry.data.title}</h1>
  <Content />
</ProseLayout>
```

- [ ] **Step 4: Build and verify the log routes exist**

```bash
cd ~/Repos/dev-journey
bun run build
ls dist/log dist/log/2026-w24 2>/dev/null || ls dist/log
```

Expected: `dist/log/index.html` and a directory per published weekly entry (e.g. `dist/log/2026-w24/index.html`). Build has 0 errors.

- [ ] **Step 5: Type-check and commit**

```bash
bunx astro check
git add src/layouts/ProseLayout.astro src/pages/log/
git commit -m "feat: weekly log index and entry pages"
```

---

## Task 6: Notes pages (`/notes` index grouped by topic + `/notes/[...slug]`)

**Files:**

- Create: `src/pages/notes/index.astro`
- Create: `src/pages/notes/[...slug].astro`

**Interfaces:**

- Consumes: `getCollection('notes')`, `onlyPublished`, `groupByTopic`, `sortByDateDesc`, `render`.

- [ ] **Step 1: Write `src/pages/notes/index.astro`**

```astro
---
import { getCollection } from 'astro:content';
import { onlyPublished, groupByTopic, sortByDateDesc } from '../../lib/collections';
import ProseLayout from '../../layouts/ProseLayout.astro';

const notes = sortByDateDesc(onlyPublished(await getCollection('notes')));
const byTopic = groupByTopic(notes);
const topics = [...byTopic.keys()].sort();
---
<ProseLayout title="Notes — Journey" description="Catatan praktis, dikelompokkan per topik.">
  <h1>Notes</h1>
  {topics.length === 0 && <p class="muted">Belum ada catatan yang dipublikasikan.</p>}
  {topics.map((topic) => (
    <section>
      <h2>{topic}</h2>
      <ul class="note-list">
        {byTopic.get(topic)!.map((entry) => (
          <li>
            <a href={`/notes/${entry.id}/`}>{entry.data.title}</a>
            {entry.data.status && <span class="badge">{entry.data.status}</span>}
            {entry.data.description && <p class="muted">{entry.data.description}</p>}
          </li>
        ))}
      </ul>
    </section>
  ))}
</ProseLayout>

<style>
  .note-list { list-style: none; padding: 0; }
  .note-list li { margin-block: var(--space-m); }
  .note-list a { font-size: var(--step-1); font-weight: 600; text-decoration: none; }
  .badge {
    font-size: var(--step--1);
    color: var(--color-muted);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    padding: 0 var(--space-2xs);
    margin-left: var(--space-xs);
  }
</style>
```

- [ ] **Step 2: Write `src/pages/notes/[...slug].astro`**

```astro
---
import { getCollection, render } from 'astro:content';
import { onlyPublished } from '../../lib/collections';
import ProseLayout from '../../layouts/ProseLayout.astro';

export async function getStaticPaths() {
  const notes = onlyPublished(await getCollection('notes'));
  return notes.map((entry) => ({ params: { slug: entry.id }, props: { entry } }));
}

const { entry } = Astro.props;
const { Content } = await render(entry);
---
<ProseLayout title={entry.data.title!} description={entry.data.description}>
  <p class="muted">
    {entry.data.topic}
    {entry.data.updated
      ? <> · diperbarui {entry.data.updated.toLocaleDateString('id-ID', { dateStyle: 'long' })}</>
      : <> · {entry.data.date!.toLocaleDateString('id-ID', { dateStyle: 'long' })}</>}
  </p>
  <h1>{entry.data.title}</h1>
  <Content />
</ProseLayout>
```

- [ ] **Step 3: Build, verify, type-check, commit**

```bash
cd ~/Repos/dev-journey
bun run build
bunx astro check
```

Expected: `dist/notes/index.html` plus one dir per published note (e.g. `dist/notes/frontend-tools-map/index.html`); 0 type errors.

```bash
git add src/pages/notes/
git commit -m "feat: notes index grouped by topic and note entry pages"
```

---

## Task 7: Home page

**Files:**

- Modify: `src/pages/index.astro` (replace the Task 3 smoke page)

**Interfaces:**

- Consumes: `getCollection`, `onlyPublished`, `sortByDateDesc` for both collections.

- [ ] **Step 1: Replace `src/pages/index.astro`**

```astro
---
import { getCollection } from 'astro:content';
import { onlyPublished, sortByDateDesc } from '../lib/collections';
import BaseLayout from '../layouts/BaseLayout.astro';

const logs = sortByDateDesc(onlyPublished(await getCollection('log')));
const notes = sortByDateDesc(onlyPublished(await getCollection('notes')));
const latestLog = logs[0];
const featured = notes.slice(0, 3);
---
<BaseLayout title="Journey — Atalariq" description="Jurnal mingguan dan catatan dari perjalanan belajar.">
  <div class="home measure stack">
    <section class="intro stack">
      <h1>Journey</h1>
      <p>
        Jurnal mingguan dan catatan praktis dari perjalanan belajar dan karier.
        Ditulis pelan-pelan, ditata seperti taman.
      </p>
    </section>

    {latestLog && (
      <section class="stack">
        <h2>Log terbaru</h2>
        <a class="card-link" href={`/log/${latestLog.id}/`}>
          <strong>{latestLog.data.title}</strong>
          <span class="muted">{latestLog.data.summary}</span>
        </a>
        <a href="/log" class="muted">semua log →</a>
      </section>
    )}

    {featured.length > 0 && (
      <section class="stack">
        <h2>Catatan pilihan</h2>
        <ul class="note-list">
          {featured.map((note) => (
            <li>
              <a href={`/notes/${note.id}/`}>{note.data.title}</a>
              {note.data.description && <p class="muted">{note.data.description}</p>}
            </li>
          ))}
        </ul>
        <a href="/notes" class="muted">semua catatan →</a>
      </section>
    )}
  </div>
</BaseLayout>

<style>
  .home { margin-inline: auto; padding: var(--space-2xl) var(--space-l); }
  .home section + section { margin-block-start: var(--space-2xl); }
  .card-link {
    display: block;
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    padding: var(--space-m);
    text-decoration: none;
    background: var(--color-surface);
  }
  .card-link strong { display: block; font-size: var(--step-1); }
  .note-list { list-style: none; padding: 0; }
  .note-list li { margin-block: var(--space-m); }
  .note-list a { font-weight: 600; text-decoration: none; }
</style>
```

- [ ] **Step 2: Build, verify, commit**

```bash
cd ~/Repos/dev-journey
bun run build
bunx astro check
```

Expected: `dist/index.html` shows latest log + featured notes; 0 errors.

```bash
git add src/pages/index.astro
git commit -m "feat: home page with latest log and featured notes"
```

---

## Task 8: RSS feed + sitemap

**Files:**

- Create: `src/pages/rss.xml.ts`
- Modify: `astro.config.mjs` (add sitemap integration)
- Modify: `package.json` (deps via `bun add`)

**Interfaces:**

- Consumes: `@astrojs/rss`, `@astrojs/sitemap`, `getCollection('log')`, `onlyPublished`, `sortByDateDesc`.
- Produces: `/rss.xml` (published logs) and `/sitemap-index.xml` (+ `/sitemap-0.xml`).

- [ ] **Step 1: Install integrations**

```bash
cd ~/Repos/dev-journey
bun add @astrojs/rss
bunx astro add sitemap --yes
```

Expected: `@astrojs/rss` and `@astrojs/sitemap` added; `astro add` wires `sitemap()` into `astro.config.mjs`.

- [ ] **Step 2: Confirm `astro.config.mjs` integration**

Ensure `astro.config.mjs` reads:

```js
// @ts-check
import { defineConfig } from "astro/config"
import sitemap from "@astrojs/sitemap"

export default defineConfig({
  site: "https://journey.atalariq.dev",
  integrations: [sitemap()],
})
```

- [ ] **Step 3: Write `src/pages/rss.xml.ts`**

```ts
import rss from "@astrojs/rss"
import type { APIContext } from "astro"
import { getCollection } from "astro:content"
import { onlyPublished, sortByDateDesc } from "../lib/collections"

export async function GET(context: APIContext) {
  const logs = sortByDateDesc(onlyPublished(await getCollection("log")))
  return rss({
    title: "Journey — Atalariq",
    description: "Jurnal mingguan dan catatan dari perjalanan belajar.",
    site: context.site!,
    items: logs.map((entry) => ({
      title: entry.data.title!,
      pubDate: entry.data.date!,
      description: entry.data.summary ?? "",
      link: `/log/${entry.id}/`,
    })),
  })
}
```

- [ ] **Step 4: Build and verify feed + sitemap**

```bash
cd ~/Repos/dev-journey
bun run build
ls dist/rss.xml dist/sitemap-index.xml
```

Expected: both files exist; `dist/rss.xml` lists the published weekly entries.

- [ ] **Step 5: Type-check and commit**

```bash
bunx astro check
git add astro.config.mjs src/pages/rss.xml.ts package.json bun.lock
git commit -m "feat: RSS feed and sitemap"
```

---

## Task 9: Deploy pipeline (Wrangler → Cloudflare Pages)

**Files:**

- Modify: `package.json` (add `deploy` script, wrangler devDependency)

**Interfaces:**

- Produces: `bun run deploy` = local build + `wrangler pages deploy dist` to the `dev-journey` project.

> **Outward-facing.** Steps 3–6 publish to the public internet and need an interactive Cloudflare login. Confirm with the user before running them. The user runs `wrangler login` and the domain step themselves.

- [ ] **Step 1: Add wrangler and the deploy script**

```bash
cd ~/Repos/dev-journey
bun add -d wrangler
```

Add to `package.json` `scripts`:

```json
"deploy": "astro build && wrangler pages deploy dist --project-name=dev-journey"
```

- [ ] **Step 2: Commit the pipeline (no publish yet)**

```bash
git add package.json bun.lock
git commit -m "chore: add wrangler deploy script"
```

- [ ] **Step 3: Authenticate Wrangler (user runs interactively)**

Ask the user to run, in this session:

```
! wrangler login
```

Expected: browser opens, user authorizes, "Successfully logged in."

- [ ] **Step 4: Create the Pages project (first deploy auto-creates it)**

```bash
cd ~/Repos/dev-journey
bun run deploy
```

Expected: build succeeds, `wrangler` uploads `dist/`, prints a `*.pages.dev` preview URL. If prompted to create the `dev-journey` project, accept production branch `main`.

- [ ] **Step 5: Verify the deployed preview (manual)**

Open the printed `https://dev-journey.pages.dev` URL. Expected: home, `/log`, `/notes`, `/rss.xml` all load; theme toggle works.

- [ ] **Step 6: Attach the custom domain (user, via Cloudflare dashboard)**

In Cloudflare dashboard → Pages → `dev-journey` → Custom domains → add `journey.atalariq.dev`. DNS is auto-created since the zone is on Cloudflare. Expected: `https://journey.atalariq.dev` serves the site after propagation.

---

## Task 10: Grimoire context-file updates (spec §9)

**Files (in `~/Grimoire`, REQUIRES USER CONFIRMATION — PKM edits):**

- Modify: `~/Grimoire/CLAUDE.md`
- Modify: `~/Grimoire/HOME.md`
- Modify: `~/Grimoire/AGENTS.md` (only if it references the old repo path)

> No SPEC/PLAN files may be written into Grimoire (its contract forbids them). These are content/context edits only. Read each file first, then make the targeted edits below.

- [ ] **Step 1: Read the three context files**

```bash
cd ~/Grimoire
cat CLAUDE.md HOME.md AGENTS.md 2>/dev/null
```

Note the exact current wording of each "Publishing Outlets" / "Flow" section before editing.

- [ ] **Step 2: Update `~/Grimoire/CLAUDE.md` "Publishing Outlets"**

Replace references to `~/Repos/digital-garden` with `~/Repos/dev-journey` (`journey.atalariq.dev`). Change the flow from "copy/adapt to digital-garden" to:

```markdown
- `Logs/Weekly` and `Notes` are symlinked directly into ~/Repos/dev-journey
  (journey.atalariq.dev). There is no copy step.
- Publish a piece by setting `publish: true` in its frontmatter, then run
  `bun run deploy` from ~/Repos/dev-journey.
- Keep the `published_url` / `published_at` frontmatter convention.
```

- [ ] **Step 3: Update `~/Grimoire/HOME.md` "Publishing Outlets" + "Flow"**

Apply the same outlet change, and document the flow:

```markdown
Publishing = drop a polished note in `Notes/` (or a weekly entry in
`Logs/Weekly/`), set `publish: true`, then run `bun run deploy` from
~/Repos/dev-journey. Only `Logs/Weekly` and `Notes` are publicly visible
(they are the symlinked folders).
```

- [ ] **Step 4: Update `~/Grimoire/AGENTS.md` (conditional)**

If it references the old repo path, update to `~/Repos/dev-journey` and add a note: "`Logs/Weekly` and `Notes` are the publicly-visible (symlinked) folders; everything else in Grimoire is private." If it has no such reference, leave it unchanged and record that in the task notes.

- [ ] **Step 5: Confirm with the user**

Show the diffs of the three files for review. These are PKM edits, not a git commit in `dev-journey` — confirm the user is satisfied. (Grimoire is not yet `git init`'d per the spec, so there is nothing to commit there.)

---

## Self-Review

**Spec coverage:**

- §2 phasing (MVP only) → Tasks 1–10 cover MVP; MDX/search/graph/tags explicitly deferred (not built). ✓
- §3 topology (symlinks, only Weekly+Notes) → Task 4 Steps 6–7 + `.gitignore` (Task 1). ✓
- §3 local build + wrangler deploy → Tasks 8–9. ✓
- §3 domain `journey.atalariq.dev` → astro.config `site` (Task 1) + Task 9 Step 6. ✓
- §4 content model (both collections, opt-in publish, schemas) → Task 4 Step 1. ✓
- §5 design system (tokens.css, @layer, dark mode, ~65ch) → Tasks 2–3. ✓
- §6 routing (home, /log, /log/slug, /notes, /notes/slug, rss, sitemap) → Tasks 5–8. ✓
- §7 MVP definition incl. seed + RSS + sitemap → Tasks 4 (seed), 8. ✓
- §8 repo strategy (new public code-only repo, fresh history) → Task 1. ✓
- §9 Grimoire context-file updates → Task 10. ✓
- §10 out of scope (no MDX/search/graph/tags/old-content migration/OG) → none built. ✓

**Placeholder scan:** No TBD/TODO; every code step has complete code; no "add error handling" hand-waves (the `superRefine` and `setup-content.sh` errors are explicit). ✓

**Type consistency:** Helper names `onlyPublished`/`sortByDateDesc`/`groupByTopic` used identically in Tasks 4–8. `entry.id` used for slugs across all dynamic routes. `data.date`/`data.summary`/`data.description`/`data.topic`/`data.status` match the schema fields in Task 4. Published-only pages use `!` on date/title, justified by the schema's `superRefine` guarantee. ✓

**Note on TDD adaptation:** Astro components are verified via `bun run build` + `bunx astro check` (build is the meaningful gate for static rendering); genuine pure logic (`src/lib/collections.ts`) follows full red→green TDD in Task 4. This fits the user's "verification that fits the task" rule.

```

```
