# Squid Game API

## About the project

This is a pet project. It is a REST API with a "Squid Game" theme.
Players go through a sequence of games. A player can be marked as "needs more
expertise" and later coached back to "ready".

**Current stage: deployed.** The API is live on Vercel with a Neon database.

- Live URL: https://be-squid-express.vercel.app
- Repository: https://github.com/mrTkachA/BE-squid-express
- See `README.md` for the endpoint list and setup steps.
- Frontend (not written by the owner, already existed): https://squid.it-incubator.io/
  To connect it, click the gear icon and set "Backend API URL" to
  `https://be-squid-express.vercel.app/api/` (with `/api/` at the end).
  Do not change response shapes or field names without checking the frontend.
- `GET /health` is a test endpoint to check the connection. It is outside `/api` and does not use the database.

## Tech stack

- Node.js 22 with ES modules (`"type": "module"`)
- TypeScript 7 (`tsc --noEmit` only; code runs with `tsx`)
- Express `^5.3.0` (async handlers forward errors by themselves)
- `cors`
- `pg` - PostgreSQL client (`Pool`)
- Local database: PostgreSQL 15 and Adminer, run with Docker Compose
- Production: Neon (Postgres) through the Vercel integration
- Hosting: Vercel. CI: GitHub Actions (`.github/workflows/ci.yml`)

## Project structure

```
index.ts            # Express app, GET /health, lazy initDB, `export default app` for Vercel
routes/             # HTTP layer (games_route, players_route, stats_route)
useCases/           # Business rules (games, players, stats)
repositories/       # SQL queries (createGamesRepository(db), players, stats)
postgress/          # db.ts (Pool), initDB.ts (tables), transaction.ts
middleware/auth.ts  # Basic Auth
utils/parseId.ts    # Checks that :id is a positive integer
types.ts            # isHttpError guard and shared types
docker-compose.yml  # postgres:15-alpine + adminer (port 8080)
.github/workflows/  # CI: npm ci + npm run typecheck
.nvmrc              # Node version for CI (22)
.env                # Local variables (not in Git)
.claude/            # Claude instructions, skills, and settings
```

## Architecture rules

- Request flow: route -> use case -> repository -> database.
- Routes parse the request and map errors to HTTP codes. No SQL in routes.
- Use cases hold the rules. Expected errors are thrown as plain objects:
  `throw { status: 404, message: "Game not found" }`.
- Routes catch with `isHttpError(err)`. Unknown errors return 500
  `{ error: "Internal server error" }` and are logged with `console.error`.
- PostgreSQL errors: `23505` (unique) and `23503` (foreign key) become 409.
- A repository is a factory: `createGamesRepository(db)`. `db` is a `Pool` or a
  `PoolClient`. Inside a transaction pass the `client`, not the pool.
- Use `withTransaction(fn)` for actions that change several rows.
- Check `req.body` as `unknown`. Use `parseId` for `:id`.
- Error body format is `{ "error": "message" }`.

## Environment variables

Local `.env`:

- `EXPRESS_PORT` - server port (default `3000`)
- `POSTGRES_HOST`, `POSTGRES_PORT`, `POSTGRES_DATABASE`, `POSTGRES_USER`, `POSTGRES_PASSWORD` - local Docker database
- `PG_POOL_PORT` - host port in `docker-compose.yml`
- `AUTH_USER`, `AUTH_PASS` - Basic Auth for protected endpoints

Vercel:

- `DATABASE_URL` - from the Neon integration. If it is set, `postgress/db.ts` uses it and ignores `POSTGRES_*`.
- `AUTH_USER`, `AUTH_PASS` - set by hand.

Rules:

- `.env` is in `.gitignore`. Never commit it. There is no `.env.example` on purpose.
- Node.js does not read `.env` by itself. The scripts use `tsx --env-file=.env`.
- All `process.env` values are strings. Convert numbers with `Number(...)`.
- Old passwords are in the Git history. Treat them as public.

## Commands

```bash
docker compose up -d   # start PostgreSQL and Adminer
npm run dev            # watch mode (tsx)
npm start              # run without watch mode
npm run typecheck      # tsc --noEmit (also runs in CI)
```

## Deployment notes (Vercel)

- Vercel runs the exported `app` as one function. `app.listen` runs only when `process.env.VERCEL` is not set.
- Tables are created on the first `/api` request per process (`ensureDB` in `index.ts`).
- Vercel compiles TS with a temporary tsconfig in the OS temp folder. Because of that, `tsconfig.json` needs `typeRoots: ["./node_modules/@types"]`. Do not remove it.
- Relative imports must end with `.ts` (for example `./games_route.ts`, `./index.ts`).
- Node version is set by `engines` in `package.json`. The Vercel dashboard shows 26.x, so check that the build log says Node 22.
- New environment variables need a Redeploy.

## Code style

- API responses are JSON.
- Keep code and comments in English.
- Keep the code simple and easy to read.
- Use `.ts` extensions in relative imports.

## Known issues and next steps

- No migrations. Tables use `CREATE TABLE IF NOT EXISTS`.
- No tests. CI only runs the type check.
- `GET` endpoints and `POST /api/games` are not protected.
- `players.start_salary` is `BIGINT`, so `pg` returns it as a string.
- Possible next steps: tests, migrations, rate limiting, request logging.
