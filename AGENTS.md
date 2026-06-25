# Agent Contract — Journey (dev-journey)

Context for any agent (Claude Code, Codex, Hermes, etc.) continuing work on
this repo. Read this first, then `README.md` for the user-facing overview and
`docs/superpowers/` for the full design rationale.

## Identity & status

- **Repo:** `atalariq/dev-journey` (public, code-only) · **dir:** `~/Repos/dev-journey`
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
- **Publishing is opt-in** via `publish: true`. The collection schema
  (`src/content.config.ts`) is **lenient by default** (all display fields
  optional, `publish` defaults `false`) with a Zod `superRefine` that enforces
  required fields **only when published**. This is deliberate: the vault has
  many frontmatter-less stubs that must be _excluded, not rejected_ — do not
  make fields required at the top level or the build will crash on stubs.
- Because schema fields are optional, the pure helpers in
  `src/lib/collections.ts` are generic over **optional** shapes
  (`date?`, `topic?`); `groupByTopic` buckets a missing topic under `'untagged'`.
  Published entries always have these fields (guaranteed by `superRefine`), so
  pages use `entry.data.title!` etc.
- **Design tokens** are plain CSS custom properties from the **Forest** design
  system (the `wana` repo). Dark mode = `data-theme` + `localStorage` + a
  no-flash inline bootstrap in `BaseLayout.astro`. See **Design Tokens** below.

## Conventions

- **TDD for pure logic:** anything in `src/lib/` gets a vitest test
  (`*.test.ts`), red→green. Helpers stay free of `astro:content` imports so they
  test without the Astro runtime.
- **Astro components** are verified by `bun run build` + `bunx astro check`
  (build is the meaningful gate for static rendering), not unit tests.
- `bunx astro check` reports ~25 **benign** Zod deprecation _hints_ — 0 errors
  is the bar.
- Follow existing file structure; keep files focused and single-responsibility.
- Conventional commits.

## Design Tokens

Tokens come from the **Forest** design system, which lives in the **`wana`**
repo (`~/Repos/wana`). The old `--color-*` vocabulary is fully migrated away —
do not reintroduce it.

- **`src/styles/tokens-base.css`** — Forest base, **read-only**. It is a verbatim
  copy of `~/Repos/wana/tokens/base.css`. To update, re-copy that file; never
  hand-edit it here. It declares `:root` **unlayered** (so base tokens beat
  `@layer tokens` — intended: base always wins).
- **`src/styles/tokens.css`** — imports `tokens-base.css`, then under
  `@layer tokens` defines only **`--accent-fg`** (text color for use _on top of_
  the `--accent` background; the one Journey-specific token not in Forest base),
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

## Content schema (authoritative: src/content.config.ts)

- `log` (published requires): `title`, `date`, `summary`; optional `week`, `tags`.
- `notes` (published requires): `title`, `description`, `date`, `topic`;
  optional `updated`, `tags`, `status` = `seedling | budding | evergreen`.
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
- Publishing flow is also documented in `~/Grimoire/CLAUDE.md` / `HOME.md`.
