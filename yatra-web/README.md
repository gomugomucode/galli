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

Photo credits for the 3D ride (WebP conversions and in-game texture crops retain the linked licenses):

- [Kanti School, Nirmal Raj Joshi](https://commons.wikimedia.org/wiki/File:Kanti_School_-_panoramio.jpg), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). School elevation and courtyard, projected on the mapped footprint. The four-storey treatment reflects the photograph.
- [Butwal Municipality1](https://commons.wikimedia.org/wiki/File:Butwal_Municipality1.jpg) and [Butwal Municipality4](https://commons.wikimedia.org/wiki/File:Butwal_Municipality4.jpg), Bhupendra Shrestha, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Ridge, window bays, asphalt and road edge. The same bays appear on multiple buildings. Median and street furniture placements are estimates.

### Central Butwal free ride

Use Explore in 3D or the map to select Tinau Bridge (Mahendra Highway), Tinau Bridge North, Jitgadhi Fort or Siddhababa Temple. The extended city data contains 884 road segments and 1,988 additional outlines from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. The bridges follow ways 27032646 and 631636329. Siddhababa uses node 9796811406. The fort is placed near the published location of the fort photograph. Heights, materials, spans of water, surrounding terrain and structures are approximate.

These photographs were converted to WebP and sampled for the game. Adapted textures retain the respective licenses.

- [Butwal city by Pravin.sharma.758](https://commons.wikimedia.org/wiki/File:Butwal_city.jpg), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Shop and balcony samples repeat across buildings.
- [Jitgadi Fort by SNOW 977](https://commons.wikimedia.org/wiki/File:Jitgadi_Fort.png) and [Siddha Baba Temple by Vedasamrata](https://commons.wikimedia.org/wiki/File:IMG._Siddha_Baba_Temple.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Masonry, earth, roof and cliff samples.

The [central corridor dataset](/ride/city.json) adds 4,353 building outlines grouped into 100 m cells, 1,127 road segment records before deduplication, and five bilingual map points. Derived from [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) via the OSM map API, licensed under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Coverage was sampled between 27.684–27.707 N and 83.462–83.468 E. Geometry uses the same west/south origin as blocks.json. Junctions in free ride use mapped points. Legacy delivery missions retain their original endpoints and distances.

Use M to search destinations, highlight a road route or jump to the selected stop. The map estimates routes for gameplay with undirected edges and rounded junction coordinates. It ignores legal access, one-way restrictions and grade separation. Traffic and vendors are illustrative. There is no collision simulation for ambient free-ride traffic. The temple models, skyline, trees, curb placement and signs are artistic approximations.

Use W to accelerate, R while moving for a wheelie, and X with A or D for a drift on motorcycles in Free Ride. Touch buttons offer the same controls. The Garage stores a rider colour choice on this device. The HD model uses a whole-model tint.

On the Butwal route, wait for WebGL to load, choose a place under Explore in 3D and select Start free ride. The map offers the same destinations. Use Back to jobs to resume deliveries.

The [building outlines](/ride/blocks.json) and [road and river data](/ride/lanes17.json) are derived from [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The four focus areas cover Kalika Cinema Hall, Aasish Church, the Survey Office and Shree Kanti Secondary School. Coordinates are metres west and south of 27.699877 N, 83.465880 E. Building records contain the way ID, levels (0 if unknown), outline and a null façade slot. Road records contain two endpoints and estimated half-width. Surrounding scenery outside mapped coverage, façades, missing heights and river widths are illustrative.

```sh
npm run lint
npm test
npm run build
npm run e2e
```

The Playwright suite checks page navigation, game handoff, browser errors, and horizontal overflow across 320–1920 pixel widths. Screenshots from the responsive pass are saved in `audit/local/`.

## Deploy

Build from this folder and publish `dist/` at the site root. Set `SITE_ORIGIN` to the public site URL before building so canonical links and the sitemap use the right domain. This produces a local build only; publishing it to Vercel is a separate deployment action.
