---
name: express-review
description: Review the Express.js code in this project and report problems and ideas in chat, without changing any file.
---

# Express review

Read-only review of the project code (start with `index.ts`).

Check:

- Middleware order (`cors`, `express.json`, routes, error handler last)
- Routes: HTTP methods, status codes, JSON responses
- Input validation and error handling
- Database use with `pg` (use a `Pool`, use parameterized queries)
- Config from `.env` (`PORT`, database settings)
- TypeScript types (`import type` for types)

Report in chat as a short list: problem, file and line, and a code snippet for the fix.
Do not edit files. The owner applies the changes.
