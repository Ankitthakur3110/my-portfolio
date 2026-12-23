# Ankit Thakur portfolio

A dark, developer-style portfolio built with **Next.js 14** and TypeScript. The pages sit side by side: scrolling flies you from one to the next while a small rocket circles the key words and code types itself out. Projects share one stretch of the route, and scrolling there flies you *forward* from project to project.

It has no animation or UI libraries. The motion is one small engine drawing on two canvases.

## Run it

Needs Node.js 20 or later.

```bash
npm install
npm run dev
```

Open <http://localhost:3110/my-portfolio/>.

`npm run build` writes the static site to `out/`.

## Edit the content

Everything is in `src/data/portfolio.ts`. Wrap a phrase in `[square brackets]` to make it a key word that the rocket circles. Give each page and project at least one key word.

Each project also has `months`, which sets the size of its planet, and `tint`, which sets its colour.

## How it is organised

| File | What it does |
|---|---|
| `src/data/portfolio.ts` | All text, links and code samples |
| `src/components/PortfolioPages.tsx` | Lays out each page |
| `src/components/Flight.tsx` | Header, navigation and canvases |
| `src/lib/flight-engine.ts` | Paging, project fly-through, rocket, route and typing |
| `src/components/portfolio.module.css` | Styles; colours are in `src/app/globals.css` |

## Getting around

Scroll, swipe, use the left and right arrow keys, or use the bottom bar. Each page and project has its own link, such as `/my-portfolio/#skills` or `/my-portfolio/#blaze`. The pause button at the top right stops all movement, and motion starts off for visitors whose device asks for reduced motion.

## Deployment

`.github/workflows/nextjs.yml` builds and deploys to GitHub Pages on every push to `master`. If the repository is renamed, update `basePath` and `assetPrefix` in `next.config.js`.
