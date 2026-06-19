# TODO — dev-journey

Manual steps Atalariq will do himself. Nothing here blocks the codebase; the MVP
is built, reviewed, and pushed.

## 🚀 Deploy (do this to go live)

- [ ] `wrangler login` (interactive, one-time auth)
- [ ] `cd ~/Repos/dev-journey && bun run deploy`
      → builds locally, creates Cloudflare Pages project `dev-journey`, uploads `dist/`
      → note the printed `https://dev-journey.pages.dev` preview URL and check it
- [ ] Cloudflare dashboard → Pages → `dev-journey` → Custom domains → add
      `journey.atalariq.dev` (DNS auto-creates since the zone is on Cloudflare)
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
