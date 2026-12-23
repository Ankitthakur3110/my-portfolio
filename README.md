# Ankit Thakur portfolio: Core sample

A dark portfolio that shows a career as a drilled core of rock, built with **Next.js 14** and TypeScript. The newest layer is on top, and each layer is as thick as the time it took. Pick a slab to pull it out, or scroll down through the layers.

It has no animation or UI libraries. Everything that moves plays once or follows the scroll, and it all stays still for visitors whose device asks for reduced motion.

## Run it

Needs Node.js 20 or later.

```bash
npm install
npm run dev
```

Open <http://localhost:3110/my-portfolio/>.

`npm run build` writes the static site to `out/`. It downloads the fonts from Google while building, so it needs an internet connection.

## Edit the content

All text is in `src/data/portfolio.ts`. Each chapter's `months` sets how thick its slab is.

| File | What it does |
|---|---|
| `src/data/portfolio.ts` | All text and links |
| `src/app/page.tsx` | The page, top to bottom |
| `src/components/strata.ts` | Layer colours and sizes |
| `src/components/CoreSample.tsx` | The core you can pull apart |
| `src/components/DepthGauge.tsx` | The small depth gauge on wide screens |
| `src/components/core.module.css` | Styles and motion |

## Deployment

`.github/workflows/nextjs.yml` builds and deploys to GitHub Pages on every push to `master`. If the repository is renamed, update `basePath` and `assetPrefix` in `next.config.js`.
