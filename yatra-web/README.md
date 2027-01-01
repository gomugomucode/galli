# GALLI · Butwal Dispatch

The React site introduces GALLI, the Butwal delivery game in `public/ride/`. The public pages cover the project and the three routes. The game runs locally at `/ride/`; it has a Canvas fallback, while its optional Three.js scene loads Three.js from jsDelivr and needs WebGL.

## Run locally

Use a current Node.js release supported by Vite. From this directory:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. `npm run build` type-checks the app, builds the site and writes prerendered pages, sitemap and robots file to `dist/`. Run a production preview with `npm run preview`.

## Pages and game

- `/` is the GALLI landing page.
- `/routes/` describes the three mapped routes.
- `/about/` explains the game and its data.
- `/ride/` opens the bundled game. The route cards pass a `ride` query parameter to select a route.

The game files in `public/ride/` are copied from the adjacent project files. The local preview uses the 2D Canvas game if WebGL or optional 3D loader modules are unavailable. Static ride data is bundled locally. Three.js itself is fetched from jsDelivr for the optional 3D renderer.

Road and building data are derived from © OpenStreetMap contributors under ODbL 1.0. The game includes additional media credits in its interface and source. Street scenery, traffic, and estimated building heights are illustrative. See the repository-level `README.md` and `PLAY.md` for game details and data notes.

## Verify

```sh
npm run lint
npm test
npm run build
npm run e2e
```

The Playwright suite checks page navigation, game handoff, browser errors, and horizontal overflow across 320–1920 pixel widths. Screenshots from the responsive pass are saved in `audit/local/`.

## Deploy

Build from this folder and publish `dist/` at the site root. Set `SITE_ORIGIN` to the public site URL before building so canonical links and the sitemap use the right domain. This produces a local build only; publishing it to Vercel is a separate deployment action.
