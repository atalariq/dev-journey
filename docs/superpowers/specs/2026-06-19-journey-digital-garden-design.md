# Journey — Digital Garden Migration Design

**Date:** 2026-06-19
**Status:** Approved (design phase)
**Author:** Atalariq (with Claude)

Migrate from a forked Quartz v4 site to a from-scratch Astro site, decoupling
content (private PKM) from the publishing framework and eliminating upstream
merge maintenance.

---

## 1. Motivation

The current site (`~/Repos/digital-garden`) is a **fork** of Quartz v4. Two pains:

1. **Maintenance overhead** — every upstream bugfix/feature requires a manual
   merge (`Merge branch 'v4' of jackyzha0/quartz`). Forking a framework ≠ using
   a library.
2. **No customization headroom** — Quartz can't do a personal design system or
   occasional interactive (Josh W. Comeau-style) content.

Goal: a site Atalariq fully owns, low-maintenance, that serves two content types
sourced from his private PKM vault (`~/Grimoire`, IWE-managed).

---

## 2. Scope & Phasing

Built in phases; each phase gets its own spec → plan → build cycle. **This spec
covers the MVP**, with the foundation designed so later phases attach without
rework.

| Phase                             | Deliverable                                                              |
| --------------------------------- | ------------------------------------------------------------------------ |
| **MVP**                           | Astro foundation + **weekly journaling** live at `journey.atalariq.dev`  |
| **Phase 2**                       | Structured notes (practical, text-first, Odin-Project-style)             |
| **Phase 3 (optional, on-demand)** | Interactive MDX components, only when a note needs one (e.g. a CSS demo) |

Interactivity is **optional and rare** — most content is plain practical text.
MDX is wired as latent optionality, not a core requirement.

---

## 3. Topology & Hosting

### Source of truth: `~/Grimoire` (separate private repo)

`~/Grimoire` is the single source of truth (IWE-managed PKM, will become its own
**private** git repo — not yet `git init`'d). The Astro site repo holds **only
code**; content never leaves Grimoire.

```
~/Grimoire/                 # private repo (PKM)
├── Logs/
│   ├── Weekly/             # ← published (weekly journal)
│   └── (daily/other)       # private, never symlinked
├── Notes/                  # ← published (structured notes)
├── Learning/ Playground/ Inbox/ Meta/   # private, never symlinked
└── ...

~/Repos/dev-journey/            # public repo — Astro code only, NO content committed
└── src/content/
    ├── log    -> symlink -> ~/Grimoire/Logs/Weekly
    └── notes  -> symlink -> ~/Grimoire/Notes
```

**Only `Logs/Weekly` and `Notes` are symlinked.** The symlink boundary itself
enforces privacy — everything else in Grimoire is physically unreachable by the
build. Within the published folders, publishing is **opt-in** via `publish:
true` frontmatter (see §4) — absent/false stays unbuilt. The symlink boundary
handles folder-level privacy; `publish` handles per-file readiness.

### Build & deploy: local build + Wrangler (NOT CF git integration)

Cloudflare cloud-build checks out only the `dev-journey` repo, where the symlinks
**don't resolve** (Grimoire absent). Therefore:

- `astro build` runs **locally**, where symlinks resolve to real Grimoire files.
  Only `publish: true` entries are built.
- Deploy with `wrangler pages deploy dist` (wrapped as `npm run deploy`).

Consequences (all desirable here):

- Content stays inside the private Grimoire repo; nothing is committed to `dev-journey`.
- The `dev-journey` repo can be **public** (code-only, portfolio-friendly) while
  content stays private.
- **Zero sync step** — symlink is the single source.
- Deploy is a deliberate act, matching the weekly publish cadence and the
  terminal-first workflow.

Trade-off: no auto-deploy on push. For a weekly personal site this is a feature.

### Domain

`journey.atalariq.dev` (Cloudflare Pages; domain already on Cloudflare).
Framing: a lifelong learning/career journey, not just semesters 1–8.

---

## 4. Content Model

Astro 5 content collections via `glob()` loader pointing at the symlinked dirs.

**Publishing is opt-in.** Because `~/Grimoire/Notes` contains many stubs and
WIP notes, an entry is built **only if `publish: true`**. Absent or `false` =
not published. A collection `filter` drops everything else at build time. This
prevents accidental publication of half-baked notes from the live symlinked
vault. (Opt-in `publish` replaces the earlier opt-out `draft` default.)

### `log` — weekly journal

Source: `src/content/log` → `~/Grimoire/Logs/Weekly`

| Field     | Type                        | Notes                                     |
| --------- | --------------------------- | ----------------------------------------- |
| `title`   | string                      | e.g. "Minggu 12 — Concurrency mulai klik" |
| `date`    | date                        | week-ending / publish date                |
| `week`    | number \| string (optional) | week/semester marker                      |
| `summary` | string                      | 1–2 sentence reflection (list + RSS)      |
| `tags`    | string[] (optional)         |                                           |
| `publish` | boolean (default false)     | opt-in; only `true` is built              |

### `notes` — structured practical tutorials

Source: `src/content/notes` → `~/Grimoire/Notes`

| Field         | Type                                               | Notes                          |
| ------------- | -------------------------------------------------- | ------------------------------ |
| `title`       | string                                             |                                |
| `description` | string                                             | SEO / RSS / preview            |
| `date`        | date                                               | created                        |
| `updated`     | date (optional)                                    | "tended"                       |
| `topic`       | string                                             | e.g. "webdev", "math", "tools" |
| `tags`        | string[]                                           |                                |
| `status`      | enum `seedling \| budding \| evergreen` (optional) | garden growth metaphor         |
| `publish`     | boolean (default false)                            | opt-in; only `true` is built   |

**Note body convention** (NOT enforced by schema): Question → Goals → Why
important → What → How → Hands-on → Summary → References. Provide an
IWE/Neovim snippet/template so structure stays consistent without schema
coercion.

---

## 5. Design System (CSS tokens, from scratch)

- `src/styles/tokens.css` = **single source of truth** for design tokens as
  plain CSS custom properties: color (light/dark), spacing scale, type scale,
  radii, shadow. Framework-agnostic so it can later be lifted into a
  cross-project design system (web, social, YouTube).
- Cascade control via `@layer reset, tokens, base, components, utilities`.
- Dark mode: `prefers-color-scheme` + manual toggle (`data-theme` attribute),
  preference persisted in `localStorage`.
- **Typography-first**: ~65ch measure, comfortable line-height, clear type
  scale. This is the "pleasant to read" foundation (JWC-grade) without needing
  interactivity.
- Tokens being plain CSS variables means adding Tailwind v4 later (it reads CSS
  variables via `@theme`) would be a non-destructive layer, not a rewrite.

---

## 6. Routing & URLs

```
/                  home — short intro + latest weekly + featured notes
/log               weekly log list (newest first)
/log/<slug>        single weekly entry
/notes             notes index (grouped by topic)
/notes/<slug>      single note
/rss.xml           feed (Astro built-in)
/sitemap-*.xml     @astrojs/sitemap
```

Tag/topic pages (`/tags/<tag>`) = Phase 2. Search / graph / backlinks /
comments / OG images = later, only if needed.

---

## 7. MVP Definition

**Included:**

- Astro + TypeScript scaffold
- Both collections wired (`notes` may be near-empty)
- `tokens.css` + base layout + typography
- Pages: home, `/log` index + entry, minimal `/notes` index + entry
- Dark mode toggle
- RSS + sitemap
- Deploy via `wrangler` to CF Pages at `journey.atalariq.dev`
- Seed: 1–2 weekly logs + 1 sample note
- **Grimoire context-file updates** (see §9)

**Deferred:** interactive MDX components, search, graph, backlinks, comments,
OG images, tag pages.

---

## 8. Repo Strategy

New repo `dev-journey` (public, code-only). The old `~/Repos/digital-garden` (Quartz)
is archived as a Quartz-era keepsake. Fresh git history.

The spec lives in the `dev-journey` repo's `docs/` once scaffolded (carried over from
its temporary home in `digital-garden/docs/`).

---

## 9. Grimoire Context-File Updates (deliverable)

Grimoire's context files currently reference `~/Repos/digital-garden` and a
**copy/adapt** publishing flow. Update them to the new symlink model:

- **`~/Grimoire/CLAUDE.md`** — "Publishing Outlets": replace `~/Repos/digital-garden`
  with `~/Repos/dev-journey` (`journey.atalariq.dev`); change the flow from
  "copy/adapt to digital-garden" to "**`Logs/Weekly` + `Notes` are symlinked
  directly into the journey repo — no copy step**". Keep `published_url` /
  `published_at` frontmatter convention.
- **`~/Grimoire/HOME.md`** — same "Publishing Outlets" + "Flow" updates; document
  that publishing = drop a polished note in `Notes/` (or `Logs/Weekly`) and run
  `npm run deploy` from `~/Repos/dev-journey`.
- **`~/Grimoire/AGENTS.md`** — if it references the old repo path, update; note
  that `Logs/Weekly` and `Notes` are the publicly-visible (symlinked) folders.

Do not write SPEC/PLAN files into Grimoire — its contract forbids them (it is not
a code repo).

---

## 10. Out of Scope (this spec)

- Interactive MDX components (Phase 3)
- Search, graph view, backlinks, comments
- Tag/topic landing pages
- Content migration from old Quartz repo (fresh start; old content is archived)
- OG image generation
