# Squid Game API

## About the project

This is a pet project. It is a REST API with a "Squid Game" theme.

**Current stage: setup.** The server starts and the database is ready to run. The game logic and routes are not written yet. This file will grow with the project.

## Tech stack

- Node.js with ES modules (`"type": "module"`)
- TypeScript
- Express `^5.3.0`
- `cors` – allows requests from other domains
- `pg` – PostgreSQL client (installed, not used in code yet)
- PostgreSQL 15 and Adminer (web UI for the database), run with Docker Compose

## Project structure

```
index.ts            # Entry point: Express app
docker-compose.yml  # postgres:15-alpine + adminer (port 8080)
.env                # Environment variables (not in Git)
tsconfig.json       # TypeScript settings
package.json        # Dependencies and scripts
.gitignore          # Ignored files (node_modules, .env, ...)
.claude/            # Claude instructions, skills, and settings
```

## What works now

- Middleware: `cors()` and `express.json()`
- One endpoint: `GET /health` returns `{ status: "OK", time }`
- Server port: `process.env.EXPRESS_PORT` or `3000`

## Environment variables (`.env`)

| Variable            | Used in                          | Meaning                         |
| ------------------- | -------------------------------- | ------------------------------- |
| `EXPRESS_PORT`      | `index.ts`                       | Port of the Express server      |
| `POSTGRES_HOST`     | (not used yet)                   | Database host                   |
| `POSTGRES_PORT`     | `docker-compose.yml`             | Database port                   |
| `POSTGRES_DATABASE` | `docker-compose.yml`             | Database name                   |
| `POSTGRES_USER`     | `docker-compose.yml`             | Database user                   |
| `POSTGRES_PASSWORD` | `docker-compose.yml`             | Database password               |

- `.env` is listed in `.gitignore`. Never commit it.
- Docker Compose reads `.env` by itself. Node.js does not (see "Known issues").
- All `process.env` values are strings. Change the port to a number when you use it: `Number(process.env.POSTGRES_PORT) || 5432`.

## Database

- Adminer: http://localhost:8080 (system: PostgreSQL, server: `postgres`)
- The credentials are for local development only.
- The app does not connect to the database yet. There is no `Pool` or `Client` from `pg`.

## Commands

```bash
docker compose up -d   # start PostgreSQL and Adminer
npm run dev            # run with watch mode (node --watch index.ts)
npm start              # run without watch mode
```

## Known issues and next steps

- `package.json`: the `start` script has a typo (`"node index.t s"`). It should be `node index.ts`.
- `package.json`: the scripts do not load `.env` yet. Add `--env-file=.env`, for example `node --env-file=.env --watch index.ts`. Without it, all `process.env` values are `undefined`.
- `docker-compose.yml` uses `${PG_POOL_PORT}`, but `.env` has `POSTGRES_PORT`. The names must be the same.
- `.gitignore`: the lines start with a space. Git does not ignore files with this pattern. Remove the space at the start of each line.
- Running `.ts` files with plain `node` needs Node.js 22.6+ (type stripping).
- Next steps: add database tables, add game routes, add error handling, add validation.

## Code style

- API responses are JSON.
- Keep code and comments in English.
- Keep the code simple and easy to read.
