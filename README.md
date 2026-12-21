# Personal portfolio

Static portfolio site for Hanif Aditya, built with Astro 7 and TypeScript. It has a home page, a case study page per project, and a 404 page. All content lives in `src/content`.

## Run it

```bash
npm install
npm run dev          # dev server
npm run build        # type check + static build into dist/
npm test             # unit tests (Vitest)
npm run test:e2e     # browser tests (Playwright)
```

## Add a project

1. Create `src/content/projects/<slug>.md` with frontmatter. The schema is in [`src/content/schemas.ts`](src/content/schemas.ts).
2. Put its images in `src/assets/projects/<slug>/`.
3. Optional: add `architecture`, `report` (put the file at `public/reports/<slug>.pdf`), and `artifact`. Use `artifact` only with a real sample; otherwise leave it out. Samples still missing are listed in `docs/superpowers/plans/2026-12-22-missing-samples.md`.
4. Run `npm run build`.

## Focus

The home page orders projects by track. `/` shows AI projects first. `/?focus=software` shows software projects first. Any other value falls back to AI.

## Deploy

Netlify builds with `npm run build` and publishes `dist/` (see `netlify.toml`) once this branch is merged to `main`.
