# GALLI · Butwal Dispatch

Ride from Traffic Chowk toward Milanchowk in a browser. Download and extract the repository. In that directory run `python -m http.server 8000 --bind 127.0.0.1` and open http://127.0.0.1:8000/ for 3D. A static web host works too. Three.js 0.160.0 loads from jsDelivr and requires WebGL. The 2D version works offline by opening index.html directly. Switch views during a ride without losing progress.

Hold W to ride, use A and D to steer, and S to brake. Cruise accelerates automatically. Cars slow you down when you ride behind them. Change lanes to pass. Select Deliver at each stop.

- C switches between the cockpit and chase camera.
- H sounds the horn. Enable the engine separately with the Engine button.
- P pauses the ride. Touch controls are also available.
- Run `node check.cjs` for the simulation checks.

This is an arcade prototype with a Three.js scene and Canvas fallback. The original motorcycle uses rotating wheels, a speed display and brake lights. Physics remain arcade-style. See [route details and data credits](PLAY.md).

## Garage

Choose one of three bike setups, time of day, weather, headlights and route. Street, Trail and Sport share a frame but differ in tuning and trim. Rain reduces braking grip. The 3D automatic light cycle lasts eight minutes of riding. Use the same browser and origin to resume. Local storage keeps separate delivery progress for each route and shared garage settings. No accounts or cloud sync.

The three rides cover 1.59 km, 6.35 km and 12.62 km respectively. Each has three deliveries. Highway rides follow mapped roads with invented roadside scenery. Detailed building footprints and Free Ride are available on the original Butwal route only.

## Free Ride

Choose Free ride in 3D. W accelerates, S brakes, and A/D turn the bike even while stopped. If the road-edge warning appears, turn toward the road and accelerate again. The local map has south at the top. Back to jobs restores your delivery location and balance. Changing to 2D also returns to jobs. Free Ride position is temporary. Delivery progress survives refresh if storage is available.

Traffic and delivery objectives run in the delivery mode. Free Ride is limited to mapped road widths within the imported area. Pedestrians, suspension movement and storefronts are illustrative. Pedestrians have no collision physics.

The 420 road segments in world.js are derived from © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Each lane entry stores two west/south endpoint pairs in the building coordinate system below, followed by estimated half-width in metres. Roads were clipped to the local scene. They do not encode access restrictions or directions of travel.

## Butwal buildings

butwal.json is derived from © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) and available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Overpass building ways in (27.6851,83.4637,27.7004,83.4673) were filtered to 524 nearby footprints and rounded to metres. Each entry contains the way ID, tagged floor count (zero if missing), and polygon vertices in metres west and south of 27.699877 N, 83.465880 E using 98,640 and 110,820 metres per degree respectively. All floor counts here are missing. The renderer estimates 2–5 floors. Windows, colours, signs, trees and traffic are illustrative. This is not a surveyed streetscape.
