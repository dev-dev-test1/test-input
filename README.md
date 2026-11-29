# Hallbook

Internal dashboard for managers of our 40 event venues across Lagos. Managers use it to:

- browse and filter venues by area, slot type and capacity
- check a venue's availability for the next two weeks and switch quickly between halls
- book a morning, evening or full-day slot for a guest
- keep notes on bookings
- see the whole year for every venue on one calendar

Some venues keep their availability in an external calendar, which is synced each time their availability is requested. Those venues are marked "Synced calendar" in the venue list.

## Project layout

```
api/    Express + TypeScript API
web/    React + TypeScript dashboard (Vite)
docs/   Notes and reported issues
render.yaml   Render blueprint for both services
```

## Requirements

- Node.js 22 (see `.nvmrc`)
- npm

## Running locally

Start the API:

```
cd api
npm install
npm run dev
```

The API listens on http://localhost:4000.

In a second terminal, start the dashboard:

```
cd web
npm install
npm run dev
```

The dashboard runs on http://localhost:5173.

## Environment variables

| Service | Variable | Default | Purpose |
|---|---|---|---|
| api | `PORT` | `4000` | Port the API listens on |
| api | `WEB_ORIGIN` | `http://localhost:5173` | Origin allowed by CORS |
| web | `VITE_API_URL` | `http://localhost:4000` | Base URL of the API |

For the dashboard, copy `web/.env.example` to `web/.env` if you need to point it somewhere else.

## API overview

| Method | Path | Description |
|---|---|---|
| GET | `/health` | Health check |
| GET | `/venues` | All venues |
| GET | `/venues/:id` | One venue |
| GET | `/venues/:id/availability?from=YYYY-MM-DD&to=YYYY-MM-DD` | Slot status per day (max 93 days) |
| GET | `/calendar?year=2027` | Booked slots for every venue for the year |
| GET | `/bookings?venueId=` | Bookings, optionally for one venue |
| POST | `/bookings` | Create a booking; returns `409 SLOT_TAKEN` if the slot is already booked |
| PATCH | `/bookings/:id/notes` | Update a booking's notes |

A full-day booking blocks the morning and evening slots, and either half-day slot blocks a full-day booking.

## Data

The API keeps venues and bookings in memory. On start-up it loads a fixed demo data set (40 venues, bookings from December 2026 through 2027), so every restart begins from the same state and bookings made since the last restart are cleared. All guest and manager details in the demo data are placeholders.

## Building

```
cd api && npm run build    # compiles to api/dist
cd web && npm run build    # type-checks and bundles to web/dist
```

## Deployment

Both services are deployed on Render from `render.yaml`: the API as a web service and the dashboard as a static site. After the first deploy, set `VITE_API_URL` on the static site to the API's URL and `WEB_ORIGIN` on the API to the static site's URL, then redeploy both.
