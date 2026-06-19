# Journey (dev-journey) — Claude Code Context

Read **`AGENTS.md`** for the full contract; this is the short version.

- **Astro 6 + strict TS, Bun only** (`bun`/`bunx`, never npm/node).
- Public **code-only** repo. **Never commit content** — it lives in the private
  `~/Grimoire` vault, exposed via git-ignored symlinks (`src/content/{log,notes}`).
- Publishing is **opt-in** (`publish: true`). Schema is lenient-by-default with a
  Zod `superRefine` enforcing required fields only when published — so vault
  stubs are excluded, not rejected. Don't make schema fields required at top level.
- Build **locally** (symlinks resolve only where `~/Grimoire` exists); deploy via
  `bun run deploy` (CF Pages project `dev-journey`). Domain: `journey.atalariq.dev`.
- Editing `~/Grimoire` is a PKM write — **ask first**.
- TDD for `src/lib/` (vitest); Astro components verified by `bun run build` +
  `bunx astro check` (0 errors; ~25 benign Zod hints are fine).

Spec + plan: `docs/superpowers/`.

```bash
bun install && bun run setup:content
bun run dev | build | test ; bunx astro check ; bun run deploy
```
