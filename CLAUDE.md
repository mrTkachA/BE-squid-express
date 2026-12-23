# Squid Game API

## About the project

This is a pet project. It is a REST API with a "Squid Game" theme.

**Current stage: setup.** The server starts and the database is ready to run. The game logic, routes, and database code are not written yet. This file will grow with the project.

## Tech stack

- Node.js with ES modules (`"type": "module"`)
- TypeScript (`index.ts`)
- Express `^5.3.0`
- `cors` – allows requests from other domains
- `pg` – PostgreSQL client (installed, not used in code yet)
- PostgreSQL 15 and Adminer (web UI for the database), run with Docker Compose

## Project structure

```
index.ts            # Entry point: Express app
docker-compose.yml  # postgres:15-alpine (port 5432) + adminer (port 8080)
.env                # Environment variables (only PORT for now)
package.json        # Dependencies and scripts
```

## What works now

- Middleware: `cors()` and `express.json()`
- One endpoint: `GET /health` returns `{ status: "OK", time }`
- Port: `process.env.PORT` or `3000`

## Database

- PostgreSQL user: `squid_admin`, database: `squid_game`, port: `5432`
- Adminer: http://localhost:8080 (default server: `postgres`)
- The credentials are for local development only.
- The app does not connect to the database yet. There is no `Pool` or `Client` from `pg`.

## Commands

```bash
docker compose up -d   # start PostgreSQL and Adminer
npm run dev            # run with watch mode (node --watch index.ts)
npm start              # run without watch mode
```

## Known issues and next steps

- The `start` script in `package.json` has a typo: `"node index.t s"`. It should be `node index.ts`.
- The `.env` file is not loaded yet. The app needs `dotenv` or `node --env-file=.env`.
- Running `.ts` files with plain `node` needs Node.js 22.6+ (type stripping). `tsconfig.json` is set for this (`esModuleInterop`, `nodenext`, `noEmit`).
- Next steps: connect to PostgreSQL, add database tables, add game routes, add error handling, add validation.
- When the project goes to Git, add `.env` to `.gitignore`.

## Code style

- API responses are JSON.
- Keep code and comments in English.
- Keep the code simple and easy to read.
