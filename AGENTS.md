# AGENTS.md

Single-page portfolio for Ebrar Dushullovci, built as static HTML with no framework.

## Layout

- `data.js`: all site content; edit content here.
- `site.js` + `lib/html.js`: renders `index.html` ("Journal" design) from `data.js`.
- `designs/canvas/`: Canvas mode at `/canvas/` (noindex), rendered from the same `data.js`.
- `styles.css`, `app.js`: shared styles and progressive-enhancement interactions.
- `scripts/build-static.mjs`: builds `index.html`, designs, and tracked `dist/` (content-hashes referenced images under root-absolute `/assets/...`).
- `scripts/make-og.mjs` / `scripts/check-site.mjs`: regenerates `assets/og.png` / verifies `dist/` links and checks for leaked private files.

## Commands

```bash
npm run build     # index.html + dist/
npm run check     # sanity checks on dist/
npm run dev       # build, then serve dist/ on http://127.0.0.1:4173
```

## Rules

- **Privacy & tone:** Public contact details only (`ebrar.dushullovci@gmail.com`, GitHub, LinkedIn) — never phone, address, or date of birth. Keep `assets/references/` gitignored. Factual, calm, hire-safe copy (no invented metrics or client screenshots without permission).
- **Resume PDF:** `assets/resume/Ebrar-Dushullovci-Resume.pdf` is reviewed separately; never regenerate or overwrite it from website edits (the old `npm run resume` script is retired).
- **Deploy:** Netlify (site id `9a8530fb-b300-4108-8f05-71cb47ef07c9`) builds and publishes `main` on push (`npm run build`, publish `dist`). Production deploys must come from reviewed changes merged and pushed to `origin/main` (only with Ebrar's go-ahead); draft previews use a clean checkout of a pushed review branch.
- **Verification & accessibility:** Verify UI changes visually at desktop (1440) and mobile (390) widths. Respect `prefers-reduced-motion` and keep content usable without JavaScript.
- **Worktrees:** Before merging, fetch latest `main` and preserve concurrent agents' uncommitted work.
