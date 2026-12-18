# Journey

Personal digital garden — a weekly journal + structured notes — built from
scratch with Astro. Live at **https://journey.atalariq.dev**.

> GitHub repo: `atalariq/dev-journey` · local dir: `~/Repos/atalariq-fn/dev-journey` ·
> CF Pages project: `dev-journey` · public domain: `journey.atalariq.dev`.
> (The site brand is "Journey"; the repo/project identity is "dev-journey".)

## What this is

A code-only, public repo. **No content is committed here.** All content lives
in a separate private PKM vault (`~/Grimoire`) and is exposed to the build
through two git-ignored symlinks under `src/content/`:

| Symlink             | Points to                | Collection |
| ------------------- | ------------------------ | ---------- |
| `src/content/log`   | `~/Grimoire/logs/weekly` | `log`      |
| `src/content/notes` | `~/Grimoire/notes`        | `notes`    |

The symlink boundary is the privacy boundary: everything else in Grimoire is
physically unreachable by the build. Within those two folders, publishing is
**opt-in** — an entry is built only if its frontmatter has `publish: true`.

## Why it's built this way

- **From-scratch Astro, not a Quartz fork.** The previous site
  (`atalariq/digital-garden-quartz`, now archived) was a fork of Quartz that
  required manual upstream merges and resisted customization. This repo owns
  its entire stack.
- **Content decoupled from framework.** Grimoire is the single source of
  truth; this repo is only code. No copy/sync step — the symlink _is_ the link.
- **Local build + manual deploy.** Symlinks only resolve where `~/Grimoire`
  exists (i.e. locally), so the site is built locally and deployed with
  Wrangler. Cloudflare's git-integration cloud build would not resolve the
  symlinks — that's intentional. Deploy is a deliberate weekly act.

## Tech stack

- **Astro 6** + strict TypeScript, **Bun** as runtime + package manager
- Astro Content Layer (`glob()` loader, Zod schema, `render()`)
- Plain-CSS design tokens with `@layer`; no-flash dark mode (`data-theme` +
  `localStorage`)
- `@astrojs/rss`, `@astrojs/sitemap`
- Vitest for pure-logic unit tests
- Wrangler → Cloudflare Pages

## Project structure

```
src/
├── content.config.ts        # log + notes collections (glob loader + Zod schema)
├── content/{log,notes}       # symlinks into ~/Grimoire (git-ignored)
├── lib/collections.ts        # pure helpers: onlyPublished, sortByDateDesc, groupByTopic
├── lib/collections.test.ts   # vitest unit tests
├── styles/{reset,tokens,global}.css   # tokens.css = single source of design truth
├── layouts/{BaseLayout,ProseLayout}.astro
├── components/{Header,Footer,ThemeToggle}.astro
└── pages/
    ├── index.astro           # home: intro + latest log + featured notes
    ├── log/{index,[...slug]}.astro
    ├── notes/{index,[...slug]}.astro
    └── rss.xml.ts
scripts/setup-content.sh       # (re)creates the two content symlinks (idempotent)
docs/superpowers/              # design spec + implementation plan (history)
```

## Setup (fresh clone)

```bash
mise install            # pasang bun sesuai mise.toml
bun install
bun run setup:content   # creates src/content/{log,notes} symlinks into ~/Grimoire
```

`setup:content` requires `~/Grimoire/logs/weekly` and `~/Grimoire/notes` to
exist (override the vault location with `GRIMOIRE=/path bun run setup:content`).

## Develop

```bash
bun run dev        # dev server at http://localhost:4321
bun run build      # static build into dist/
bun run preview    # serve the built dist/
bun run test       # vitest (pure helpers)
bunx astro check   # type-check (expect 0 errors; ~25 benign Zod hints)
```

## Content model

Both collections use a **lenient-by-default schema** so the many
frontmatter-less stub notes in the vault are _excluded, not rejected_. A Zod
`superRefine` enforces required fields **only when `publish: true`**:

- `log` (when published): `title`, `date`, `summary` required; `week`, `tags`
  optional.
- `notes` (when published): `title`, `description`, `date`, `topic` required;
  `updated`, `tags`, `status` (`scaffold | seedling | budding | evergreen`) optional.

Entry slugs come from the file path (`entry.id`), so nested folders in
`~/Grimoire/Notes` route via `[...slug]`.

## Publish & deploy

1. In `~/Grimoire`, add `publish: true` (and the required frontmatter) to a
   note in `notes/` or a weekly entry in `logs/weekly/`.
2. From this repo:

   ```bash
   bun run deploy   # astro build && wrangler pages deploy dist --project-name=dev-journey
   ```

First deploy needs `wrangler login`; the custom domain `journey.atalariq.dev`
is attached once in the Cloudflare dashboard (Pages → dev-journey → Custom
domains).

## Roadmap

- **MVP (done):** foundation + weekly journaling + minimal notes, RSS, sitemap,
  dark mode.
- **Phase 2:** tag/topic landing pages, richer notes.
- **Phase 3 (on demand):** interactive MDX components for the occasional note
  that needs one.

See `docs/superpowers/` for the full design spec and implementation plan.

```

```
