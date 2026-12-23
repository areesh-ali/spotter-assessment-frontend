# Truck route weather: frontend

React app for comparing truck routes by weather risk, load weight and travel time. The user enters an origin, destination, departure time and load weight, and gets up to three routes on a map with a recommendation.

- Live app: https://spotter-assessment-frontend.vercel.app
- Backend repository: https://github.com/areesh-ali/spotter-assessment-backend

Built with Vite, React, TypeScript and MapLibre GL (through react-map-gl). The basemap is OpenFreeMap Positron. Routing, geocoding and weather all come from the backend API.

## Run

Node 22 or newer.

```sh
npm install
cp .env.example .env
npm run dev
```

The backend must be running at `VITE_API_URL`.

| Variable | Purpose | Default |
|---|---|---|
| `VITE_API_URL` | Backend origin, without `/api` | `http://localhost:8000` |

`VITE_API_URL` is read at build time. The build output in `dist` is static and can be hosted on Vercel. The backend must allow the frontend's origin through CORS.

## Checks

```sh
npm test
npm run typecheck
npm run build
```

## How it works

- Routes: the backend returns up to three, already ranked. The first is the recommendation and the reason is shown above the list.
- ETA: continuous driving from the departure time. All times are shown in the origin's time zone.
- Risk levels: Low, Moderate, High, Severe, No Travel, from wind gusts, rain and snow, with the load weight rules applied.
- Ranking: fewest No Travel miles, then Severe miles, High miles, average risk and travel time.
- Dots show the risk when the truck arrives at each checkpoint.
- The glow shows the forecast along all routes at the slider time (0 to 48 hours from departure). The ring marks where the truck on the selected route is at that time.
- The forecast for all 49 hours arrives with the plan, so moving the slider makes no requests.

## Data sources

- Weather: [Open-Meteo](https://open-meteo.com/), CC BY 4.0.
- Basemap: [OpenFreeMap](https://openfreemap.org/), with data from [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.
- Routing (OSRM) and place search (Photon) use OpenStreetMap data.

## Limits

- Routes use a car routing profile from a public server, not truck restrictions.
- Hours-of-service rest stops are not modelled.
- Departures are limited to the weather forecast horizon, about two weeks ahead.
- The slider covers the first 48 hours, including on longer trips.
