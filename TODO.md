# TODO — dev-journey

Manual steps Atalariq will do himself. Nothing here blocks the codebase; the MVP
is built, reviewed, and pushed.

## Sync to My Design System

@../wana

Prompt:

```text
Update the context files for the dev-journey Astro site at `/home/atalariq/Repos/dev-journey`
to reflect the Forest design system token migration.

What changed:
- `src/styles/tokens-base.css` — new file, verbatim copy of Forest tokens (do not edit;
  update by copying from ~/Repos/design-system/tokens/base.css)
- `src/styles/tokens.css` — rewritten: imports tokens-base.css, adds only --accent-fg locally
  (text color for use ON TOP of --accent background; not in Forest base)
- All --color-* token usages renamed across 7 files:
    --color-bg       → --bg
    --color-surface  → --surface
    --color-text     → --text
    --color-muted    → --muted
    --color-accent   → --accent
    --color-border   → --overlay
    --color-accent-fg → --accent-fg  (defined locally in tokens.css)

The @layer tokens structure is preserved. tokens-base.css injects into the unlayered cascade
(higher priority than @layer tokens — correct behavior, base tokens always win).

Find or create an AGENTS.md in this repo and add/update a "Design Tokens" section documenting:
1. tokens-base.css is Forest base (read-only; copy from ~/Repos/design-system/tokens/base.css to update)
2. tokens.css only defines --accent-fg (the one Journey-specific token not in Forest base)
3. Token vocabulary: --bg, --surface, --overlay, --muted, --text, --accent, --accent-fg,
   --success, --warning, --error, --info, --font-sans, --font-mono, --step-*, --space-*,
   --radius (0.25rem), --shadow, --ring, --duration-fast, --duration-base, --easing
4. DO NOT add --color-* prefixed vars — the migration is complete and the old names are gone
5. CSS layer order: reset < tokens < base < components < utilities < unlayered

Commit with: git commit -m "docs: document design system token migration"
```

## 🚀 Deploy (do this to go live)

- [x] `wrangler login` — already authenticated (OAuth, atalariq.dev@outlook.com)
- [x] `bun run deploy` — Pages project `dev-journey` created + `dist/` uploaded.
      Live at **https://dev-journey-6iq.pages.dev** (home, /log, /notes,
      /rss.xml, /sitemap-index.xml all 200). Note: assigned subdomain is
      `dev-journey-6iq`, not `dev-journey` (slug was taken/randomized).
- [x] Custom domain `journey.atalariq.dev` attached to the Pages project via API
      (status `pending` — waiting on the DNS record below).
- [ ] **DNS record (manual — wrangler's OAuth token lacks dns_records edit):**
      Cloudflare dashboard → atalariq.dev zone → DNS → add record:
      **CNAME · name `journey` · target `dev-journey-6iq.pages.dev` · Proxied (orange)**.
      Once it exists, Pages HTTP-validation completes and the cert provisions
      automatically (a few min).
- [ ] Verify `https://journey.atalariq.dev` serves home, /log, /notes, /rss.xml; theme toggle works

## ✍️ Content (whenever)

- [ ] Add real weekly entries to `~/Grimoire/Logs/Weekly/` with `publish: true`
- [ ] Publish more notes: set `publish: true` + required frontmatter
      (`title`, `description`, `date`, `topic`) in `~/Grimoire/Notes/*`
- [ ] Re-run `bun run deploy` to push updates (weekly cadence)

## 🌱 Roadmap (later phases — each gets its own spec → plan → build)

- [ ] Phase 2: tag/topic landing pages (`/tags/<tag>`), richer notes index
- [ ] Phase 3 (on demand): interactive MDX components for the occasional note
- [ ] Deferred niceties: search, graph view, backlinks, comments, OG images

## 🧹 Optional polish (cosmetic, non-blocking)

- [ ] Quiet the ~25 Zod deprecation hints from `bunx astro check` (Zod 4 API in `content.config.ts`)
- [ ] Decide whether to drop `.vscode/` from the repo or keep it

See `AGENTS.md` for how the project works and the rules before touching it.
