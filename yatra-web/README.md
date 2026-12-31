# Yatra Kathmandu website

The React 19 frontend lives alongside the existing GALLI game. It includes the Kathmandu and Pokhara launchers, the places directory, twelve landmark articles, contact, street contributions, help, privacy, copyright, and credits. The route inventory and page metadata are in `src/routes.json`.

## Run locally

Use a current Node LTS release supported by Vite and Vitest. From this directory run:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. For a production preview run `npm run build` followed by `npm run preview`.

## Deploy

Build from this folder and publish the contents of `dist/` at the site root. The build generates HTML entries for every known route, including the original .html URLs. Configure the host to serve index.html inside directories. Set SITE_ORIGIN before building to generate canonical URLs, robots.txt, and the sitemap for the deployment domain. Set VITE_GAME_ORIGIN to the independent origin serving your original game. A deployment at yatrakathmandu.com itself needs a separate hosted game origin to prevent launcher redirects looping back to the website.

## Content and workflows

- Public text, fonts, editorial images, image captions, and license links are stored locally. React renders the content records through a shared component. The build prerenders the reading pages and interactive page shells. The contact, map, and launcher implementations load on their own routes.
- Kick-start hands off to the hosted game. Landmark links preserve its location fragments. Camera, rider, bike, and light choices are sent in the launch URL. Whether the hosted game applies each choice depends on its URL contract. No local game engine or server-side game state is included.
- The original launcher artwork returned HTTP 403 for direct asset requests. The recreation uses public editorial images and text rider choices. The background, portraits, and bike artwork differ from the live launcher. The eSewa QR and international support link point to their published destinations.
- Contact validates the message and opens Gmail or the default mail client. Sending takes place in the mail client. Street contributions are a local demonstration. Up to four photos can be previewed and removed. Saving records coordinates, street name, note, date, and file count in local storage. Photo bytes stay in memory. No production upload or email delivery occurs from the local frontend.
- The street map uses Leaflet and OpenStreetMap tiles. A small local place index supports offline suggestions. Any visible location can be chosen on the map. Map tiles require a connection.

## Verify

```sh
npm run lint
npm test
npm run build
npm run e2e
node scripts/measure.mjs
```

The Playwright suite uses installed Chrome. The measurement script accepts CHROME_PATH for a custom Chrome location. It compares the viewport screenshots under audit/reference and audit/local and records the percentage of pixels with a channel difference greater than 25. Screenshots are of the visible viewport. Lighthouse mobile lab measurements for five representative routes are in audit/lighthouse.json. These are local measurements and can vary between runs.

The production content includes third-party images with individual licenses credited on the corresponding pages. Those licenses continue to apply. The development server and static build do not require access to the reference site.
