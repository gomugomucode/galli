# GALLI · Butwal Dispatch

Open index.html locally in a browser. No packages, keys or server required. Run node check.cjs for logic tests.

Hold W to pick up and ride, A/D to steer, S to brake, P to pause. Arrow keys and touch buttons work too. Cruise accelerates automatically. Cones slow the bike. The bike follows bends and stops automatically. Select Deliver at each marker. A complete Butwal shift pays 380 fictional rupees. Highway shifts each pay 1,050. Delivery progress is saved separately on this device for each route. See README.md for 3D setup and garage controls.

## Map
The route is a southbound slice of [OSRM](https://project-osrm.org/) driving geometry between nearby Traffic Chowk and Milan Chowk landmarks (83.46565,27.70007 to 83.46524,27.68529). The opening U-turn and final access road are excluded. The game covers 1,588 m from 27.699877,83.465880 to 27.685616,83.465043. The diagram exaggerates east-west offsets. Scenery and intermediate stops are fictional.

Route data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The trace in index.html stores longitude and latitude offsets in millionths of a degree from 83.46 E, 27.68 N.
## Highway data

The two additional traces in index.html use the same offset format and ODbL attribution as the Butwal route. OSRM driving geometry from Milanchowk through Manigram toward Buddha Chowk, Bhairahawa was trimmed to remove a waypoint loop and the final access road. These are separate playable sections with illustrative scenery and fictional deliveries, not navigation directions.
