# Ankit Thakur portfolio: Marble machine

A dark, fully animated portfolio built with **Next.js 14** and TypeScript. Marbles rain onto the big letters and light them up, and every chapter has its own working marble machine. Click the letters to drop more marbles, or push them around with the mouse. Scrolling winds the machines up.

It has no animation, physics or UI libraries.

## Run it

Needs Node.js 20 or later.

```bash
npm install
npm run dev
```

Open <http://localhost:3110/my-portfolio/>.

`npm run build` writes the static site to `out/`. It downloads the fonts from Google while building, so it needs an internet connection.

## Edit the content

All text is in `src/data/portfolio.ts`.

| File | What it does |
|---|---|
| `src/data/portfolio.ts` | All text and links |
| `src/app/page.tsx` | The page, top to bottom, and chapter colours |
| `src/components/Machines.tsx` | The five machine drawings |
| `src/lib/machine-engine.ts` | Moves the machines |
| `src/lib/marble-physics.ts` | Marbles that bounce off letters |
| `src/components/marble.module.css` | Styles |

"Pause motion" stops everything, and motion starts off for visitors whose device asks for reduced motion.

## Deployment

`.github/workflows/nextjs.yml` builds and deploys to GitHub Pages on every push to `master`. If the repository is renamed, update `basePath` and `assetPrefix` in `next.config.js`.
