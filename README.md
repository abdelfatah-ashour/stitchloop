# Stitchloop

Stitchloop is a fictional service that turns a written idea into custom apparel: you describe a garment, get a drawing, approve a sewn sample, then receive a finished run. This repository is a concept demo of its landing page.

![Stitchloop desktop preview](preview.png)

## What the page does

- **Garment brief**: type an idea and the page echoes it back. Empty input shows a validation message. No AI request or order is sent.
- **Sample switcher**: swaps the preview between three hand-drawn SVG garments (tee and hoodie silhouettes with different prints and colourways).
- **Size guide**: a native `<dialog>` that closes with its button, Escape, or a backdrop click.
- **How it works**: five steps (Write, Draft, Sample, Sew, Ship) along a stitched thread.
- **Recent runs, Hoodie Week launch banner, comparison and FAQ**: all copy and graphics are made up for this demo.

Everything runs in the browser. The page makes no third-party requests and stores nothing. The reminder form only shows a local status message.

## Structure

| File | Purpose |
| --- | --- |
| `index.html` | Markup and the inline SVG garment sprite |
| `tokens.css` | Design tokens: colours (including state colours), type scale, spacing, radii, borders and shadows, motion, focus ring and interaction states |
| `styles.css` | Page styles, built only from the tokens |
| `app.js` | ES module with small named functions per behaviour |
| `tests/site.spec.ts` | Playwright page-level flow |

There is no build step and no runtime dependency.

## Run

```sh
npm run dev   # static server on http://127.0.0.1:3304
```

## Test

```sh
npm ci
npx playwright test   # desktop 1440x1000 and mobile 390x844, installed Chrome
```

The tests cover the brief form (echo and empty-input validation), the sample switcher, the size-guide dialog, process and comparison switching, the launch reminder form, the mobile menu, and checks for overflow, broken images, page errors and external requests.

## Deploy

Every push to `main` runs `.github/workflows/pages.yml`, which publishes only the site files (not tests, docs or tooling) to GitHub Pages at https://abdelfatah-ashour.github.io/stitchloop/. All asset paths are relative, so the site works under that sub-path.
