# FRAGMENT — Deployment

## Local

1. `npm install`
2. Copy `.env.example` to `.env`
3. Set `PORT` and `CLIENT_ORIGIN`
4. Run `npm run dev` (starts Express and Vite together)

## Render (one web service)

The root `render.yaml` defines one web service that builds the frontend and serves it
alongside the Express API. In Render, create a Blueprint from the GitHub repository
and apply the `fragment-game` service. Render supplies `PORT` and
`RENDER_EXTERNAL_URL`; the latter is used as the production client origin.
The build command installs development dependencies explicitly because Vite is
required to create the production frontend bundle.

The free plan may spin down after inactivity, so the first request after a quiet
period can take longer.

## Render (separate services)

Frontend:
- Build command: `npm run build`
- Publish directory: `dist`

API:
- Build command: `npm install`
- Start command: `npm start`
- Configure `PORT`, `CLIENT_ORIGIN`, Supabase server URL and server-only credentials

Do not place privileged Supabase credentials in Vite variables or source files.

## Supabase

Supabase configuration is pending. Database migrations and RLS must be reviewed and approved before applying them.

For separate Render services, set the frontend build variable `VITE_API_ORIGIN` to the public HTTPS origin of Express and set `CLIENT_ORIGIN` on Express to the exact origin of the frontend. Rebuild the frontend after changing this value.
