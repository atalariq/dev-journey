# Agent Contract — Journey (dev-journey)

Context for any agent (Claude Code, Codex, Hermes, etc.) continuing work on
this repo. Read this first, then `README.md` for the user-facing overview and
`docs/superpowers/` for the full design rationale.

## Identity & status

- **Repo:** `atalariq/dev-journey` (public, code-only) · **dir:** `~/Repos/atalariq/dev-journey`
- **Site brand:** "Journey" · **domain:** `journey.atalariq.dev` · **CF Pages project:** `dev-journey`
- The three names diverge on purpose: brand = Journey, domain = journey.atalariq.dev,
  repo/project identity = dev-journey. Don't "fix" them to match.
- **Status:** MVP complete and reviewed. Live deploy is the user's manual step
  (`wrangler login` + `bun run deploy` + attach domain in CF dashboard).
- Predecessor `atalariq/digital-garden-quartz` (Quartz fork) is archived/read-only.

## Hard rules

- **Bun only** (`bun`, `bunx`) — never npm/node/pnpm.
- **Never commit content.** Content lives in the private `~/Grimoire` vault and
  reaches the build via git-ignored symlinks (`src/content/log`,
  `src/content/notes`). If you see content under `src/content/` tracked by git,
  something is wrong.
- **Editing `~/Grimoire` is a PKM write — ask the user first.** Grimoire is not
  a code repo: no SPEC/PLAN files, no git workflow there.
- Build runs **locally** (symlinks only resolve where `~/Grimoire` exists).
  Don't wire Cloudflare git-integration cloud builds — they can't resolve the
  symlinks. Deploy via `bun run deploy`.

## Architecture & key decisions

- **Astro 6 + strict TS, Bun.** (The design spec says "Astro 5"; `@latest`
  resolved to 6.x and was accepted — the Content Layer API is stable across 5→6.)
- **Content decoupled from framework:** Grimoire = single source of truth, this
  repo = code only, symlink = the link (no copy/sync step).
- **Publishing is opt-in** via `publish: true`. The schemas in
  `src/lib/content-schema.ts` discard draft metadata before field validation.
  Published entries require nonblank text and valid dates. `onlyPublished`
  narrows the data type for pages. Display dates use `Asia/Jakarta`.
- The build checks both vault directories (`~/Grimoire/logs/weekly` and
  `~/Grimoire/notes`) and requires a published detail page in each collection.
- **Design tokens** are plain CSS custom properties from the **Wana** palette
  ("Dune Dark" / "Sietch Light", canonical source `~/Repos/atalariq/wana/palette/`). Dark mode
  = `data-theme` + `localStorage` + a no-flash inline bootstrap in
  `BaseLayout.astro`. See **Design Tokens** below.

## Conventions

- **TDD for pure logic:** anything in `src/lib/` gets a vitest test
  (`*.test.ts`), red→green. Helpers stay free of `astro:content` imports so they
  test without the Astro runtime.
- **Astro components** are verified by `bun run build` + `bunx astro check`
  (build is the meaningful gate for static rendering), not unit tests.
- Require zero errors, warnings and hints from `bunx astro check`.
- Follow existing file structure; keep files focused and single-responsibility.
- Conventional commits.

## Design Tokens

Tokens come from the **Wana** palette ("Dune Dark" / "Sietch Light"), whose
canonical source lives in `~/Repos/atalariq/wana/palette/` (`wana-dark.json`,
`wana-light.json`). The old `--color-*` vocabulary is fully migrated away — do
not reintroduce it.

- **`src/styles/tokens-base.css`** — Wana base tokens (Sietch Light default,
  Dune Dark for dark mode), derived from `~/Repos/atalariq/wana/palette/wana-{light,dark}.json`.
  It declares `:root` **unlayered** (so base tokens beat `@layer tokens` —
  intended: base always wins).
- **`src/styles/tokens.css`** — imports `tokens-base.css`, then under
  `@layer tokens` defines only **`--accent-fg`** (text color for use _on top of_
  the `--accent` background; the one Journey-specific token not in Wana base),
  re-lit per mode.
- **Vocabulary** (use only these): `--bg`, `--surface`, `--overlay`, `--muted`,
  `--text`, `--accent`, `--accent-fg`, `--success`, `--warning`, `--error`,
  `--info`; `--font-sans`, `--font-serif`, `--font-mono`; `--step--1..--step-3`,
  `--measure`; `--space-2xs..--space-2xl`; `--radius` (0.25rem); `--shadow`,
  `--ring`; `--duration-fast`, `--duration-base`, `--easing`.
- **DO NOT** add `--color-*`-prefixed vars — the migration is complete and the
  old names are gone.
- **CSS layer order** (declared in `src/styles/global.css`): `reset < tokens <
base < components < utilities < unlayered`. The unlayered `tokens-base.css`
  outranks all `@layer`s by design.

## Commands

```bash
bun install && bun run setup:content   # fresh clone setup (creates symlinks)
bun run dev | build | preview | test
bunx astro check
bun run deploy                         # build + wrangler pages deploy (CF project: dev-journey)
```

## Content schema (authoritative: src/lib/content-schema.ts)

- `log` (published requires): `title`, `date`, `summary`; optional `week`, `tags`.
- `notes` (published requires): `title`, `description`, `date`, `topic`;
  optional `updated`, `tags`, `status` = `scaffold | seedling | budding | evergreen`.
- Slugs = `entry.id` (file path); nested note folders route via `[...slug]`.

## What's done / what's next

- **Done (MVP):** scaffold; design system + dark mode; both collections +
  publish-gated schema + helpers; `/log` + `/notes` + home pages; RSS + sitemap;
  deploy script. Seed content lives in Grimoire (2 weekly logs + 1 note).
- **Next:** Phase 2 = tag/topic landing pages, richer notes. Phase 3 (on
  demand) = interactive MDX components. Deferred: search, graph, backlinks,
  comments, OG images.

## Where things live

- Design spec: `docs/superpowers/specs/2026-06-19-journey-digital-garden-design.md`
- Implementation plan: `docs/superpowers/plans/2026-06-19-journey-mvp.md`
- Publishing flow is also documented in `~/Grimoire/AGENTS.md` / `HOME.md`.
