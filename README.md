# Squid Game API

[![CI](https://github.com/mrTkachA/BE-squid-express/actions/workflows/ci.yml/badge.svg)](https://github.com/mrTkachA/BE-squid-express/actions/workflows/ci.yml)

A REST API with a "Squid Game" theme, built as a pet project.
Players take part in a sequence of challenges (games). A player who does not
pass a challenge is marked as "needs more expertise" and can be coached back
to the "ready" state.

- Live API: https://be-squid-express.vercel.app
- Example: `GET https://be-squid-express.vercel.app/api/games`

## Tech stack

- Node.js 22 (ES modules) and TypeScript
- Express 5
- PostgreSQL via `pg` (Neon in production, Docker locally)
- Hosting: Vercel (Express runs as a single serverless function)
- CI: GitHub Actions (type check on every push and pull request)

## Getting started (local)

Requirements: Node.js 22, Docker.

1. Install dependencies:

   ```bash
   npm ci
   ```

2. Create a `.env` file in the project root (see "Environment variables").

3. Start PostgreSQL and Adminer:

   ```bash
   docker compose up -d
   ```

4. Run the API:

   ```bash
   npm run dev     # watch mode
   npm start       # no watch mode
   ```

The API runs on `http://localhost:3000` (or on `EXPRESS_PORT`).
Adminer (database UI) runs on `http://localhost:8080`.
Tables are created automatically on the first start and on the first request
after a cold start on Vercel.

## Environment variables

Local development (`.env`):

- `EXPRESS_PORT` - port of the Express server (default `3000`)
- `POSTGRES_HOST` - database host
- `POSTGRES_PORT` - database port, also read by Docker Compose as `PG_POOL_PORT`
- `POSTGRES_DATABASE` - database name
- `POSTGRES_USER` - database user
- `POSTGRES_PASSWORD` - database password
- `PG_POOL_PORT` - host port that Docker Compose maps to PostgreSQL
- `AUTH_USER` - Basic Auth user name
- `AUTH_PASS` - Basic Auth password

Production (Vercel):

- `DATABASE_URL` - connection string. It is added by the Neon integration.
  When it is set, the `POSTGRES_*` variables are ignored.
- `AUTH_USER` and `AUTH_PASS` - set them manually in the Vercel project settings.

## Frontend

The frontend was not written in this project. It already existed as a
separate web app: https://squid.it-incubator.io/

To connect it to this API:

1. Open the frontend and click the gear icon in the top right corner.
2. In "Backend API URL" enter the base URL of the API, with `/api` at the end:
   `https://be-squid-express.vercel.app/api/`
   (for local work: `http://localhost:3000/api/`).
3. Click "Save & Reload".
4. Log in with `AUTH_USER` and `AUTH_PASS` to use the admin actions.

CORS is open (`cors()`), so the frontend can call the API from another domain.

## Authentication

Endpoints marked with "auth" use HTTP Basic Auth. Send the header
`Authorization: Basic base64(AUTH_USER:AUTH_PASS)`.

```bash
curl -u "$AUTH_USER:$AUTH_PASS" -X PUT \
  https://be-squid-express.vercel.app/api/games/1/activate
```

## API

All routes except `/health` are under `/api`. All responses are JSON.
Errors look like `{ "error": "message" }`.

### Health

- `GET /health` - test endpoint to check the connection to the API. Returns
  `{ "status": "OK", "time": "..." }`. It is outside `/api` and does not use
  the database, so it works even if the database is down.

### Games

- `GET /api/games` - list all games
- `POST /api/games` - add a game. Body: `{ "name": "Red Light, Green Light" }`.
  The game gets the next order number. Not allowed while a game is active (400).
- `PUT /api/games/:id/activate` (auth) - activate a game. Only the first game
  can start the sequence. After that, only the next game in order can be activated.
  The previous game is deactivated.
- `PUT /api/games/:id/deactivate` (auth) - finish a game. Only the last
  activated game can be finished (409 otherwise).
- `DELETE /api/games/:id` (auth) - delete a game. Returns 409 if the game is
  active or players have feedback from it.

### Players

- `GET /api/players` - list players. Optional filter: `?ready=true` or `?ready=false`.
- `POST /api/players` (auth) - add a player. Body:
  `{ "name": "Player", "number": 456, "startSalary": 100000 }`.
  Returns 201. A duplicate `number` returns 409.
- `PUT /api/players/:id/not-ready` (auth) - mark a player as "needs more
  expertise" after the active game. Needs an active game (400 otherwise).
- `PUT /api/players/:id/coach` (auth) - return a player to the "ready" state.
  Returns 403 if the feedback came from another game than the active one.

### Stats

- `GET /api/stats` - totals and readiness rate (`total_players`, `ready`,
  `needs_expertise`, `readiness_rate`, `max_salary`, `min_salary`,
  `active_game`, `games`).

### Status codes

- `400` - invalid input or a rule of the game is broken
- `401` - missing or wrong Basic Auth credentials
- `403` - action is not allowed in the current game
- `404` - game or player not found
- `409` - conflict (duplicate number, deleting an active game, and similar)
- `500` - unexpected error (details are only in the server logs)

## Project structure

```
index.ts            Express app, lazy DB init, export for Vercel
routes/             HTTP layer: parse request, call a use case, map errors to status codes
useCases/           Business rules (games, players, stats)
repositories/       SQL queries, one factory per table
postgress/          Pool (db.ts), table creation (initDB.ts), withTransaction
middleware/         Basic Auth
utils/              Small helpers (parseId)
types.ts            Shared types and the isHttpError guard
```

How a request flows: route -> use case -> repository -> PostgreSQL.
Use cases throw plain objects `{ status, message }` for expected errors.
Routes catch them with `isHttpError` and answer with that status.
Actions that change several rows (activate, deactivate, delete) run inside
`withTransaction`, which does `BEGIN`, `COMMIT`, and `ROLLBACK` on error.

## Scripts

- `npm run dev` - start with `tsx` in watch mode
- `npm start` - start with `tsx`
- `npm run typecheck` - run `tsc --noEmit` (also runs in CI)

## Deployment

- Vercel detects Express from `index.ts` and uses the exported `app`.
  There is no build step. The framework preset is "Express".
- `app.listen` runs only outside Vercel (`process.env.VERCEL` is not set).
- The Node.js version comes from `engines` in `package.json` (`22.x`).
- Vercel compiles TypeScript with a temporary `tsconfig` in the system temp
  folder. That is why `tsconfig.json` sets `typeRoots` explicitly.
- Import paths end with `.ts` (`allowImportingTsExtensions`), because the code
  runs as native ES modules.
- Every push to `main` creates a new production deployment.
- Add or change environment variables, then use "Redeploy". An old deployment
  does not see new values.

## Known limitations

- Tables are created with `CREATE TABLE IF NOT EXISTS`, not with migrations.
- No automated tests yet. CI only runs the type check.
- `GET` endpoints and `POST /api/games` are public.
- Basic Auth uses one shared user and password.
