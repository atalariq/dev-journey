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

## Develop

```bash
bun run dev
```

## Publish

1. In `~/Grimoire`, add `publish: true` to a note in `Notes/` or `Logs/Weekly/`.
2. From this repo: `bun run deploy` (builds locally, then `wrangler pages deploy dist`).

Only `publish: true` entries are built. The build runs locally because the
symlinks only resolve where `~/Grimoire` is present.
