# FRAGMENT

FRAGMENT is a browser-based asymmetric puzzle game. Different players receive different clues and combine them to solve a shared mission.

## Stack

- HTML5, CSS3 and vanilla JavaScript
- Vite
- Node.js and Express
- Supabase Auth, PostgreSQL, Realtime and RLS
- Render

## Approved MVP

The approved requirements are defined in [SPECIFICATION.md](./SPECIFICATION.md). The existing implementation includes the public mission catalog and Guest/Solo mission flow. Authentication, multiplayer rooms, database persistence and the private Mission Builder are not yet implemented.

## Development

```bash
npm install
npm run dev
npm run check
```

`npm run dev` starts both services. Vite serves the frontend at `http://localhost:5173`; the Express API listens on `http://localhost:3000`. Press Ctrl+C to stop both.

If you prefer separate terminals, use `npm run dev:web` and `npm run dev:api`. The catalog requires both services; the web server alone cannot serve mission data.

## Environment

Copy `.env.example` to `.env` for local overrides. Supabase secrets must only be configured in server environment variables. Never expose a service-role key or private access token to Vite.

## Verification

```bash
npm test
npm run build
```

## Playing Guest Solo

Browse the illustrated library, filter by game family or search in English, French or Japanese. Use the controls on each board to reconstruct a timeline, reconnect a circuit or solve another mission. A correct submission unlocks a localized explanation and the next edition. The Lab Lock briefing is available from Play on the home screen.

Choose Cinematic Dark, Neutral Friendly or System in appearance settings. Language and appearance changes preserve the board. Refreshing restores the active mission in the same tab. From Home, use Resume to reopen it. Return to missions closes the current working copy. Solo guest progress carries no persistent XP.

[Mission catalogue](./MISSION_CATALOG.md) · [Solo engine and mission authoring](./GAME_ENGINE.md) · [Verification and screenshots](./TEST_REPORT.md) · [Student playtest and product audit](./PRODUCT_QUALITY_AUDIT.md) · [Deployment](./DEPLOYMENT.md)
