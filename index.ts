import express from "express";
import cors from "cors";
import { initDB } from "./postgress/initDB.ts";
import { router } from "./routes/index.ts";

const app = express();

// Middleware
app.use(cors()); // Allow cross-domain requests
app.use(express.json()); // parsing JSON in BODY of requests

// Health check (does not need the database)
app.get("/health", (_req, res) => {
  res.json({ status: "OK", time: new Date().toISOString() });
});

// Creates the tables once per process.
// On Vercel a process is a function instance, so this runs once per cold start.
let dbReady: Promise<void> | null = null;
const ensureDB = () => {
  dbReady ??= initDB().catch((err) => {
    dbReady = null; // let the next request try again
    throw err;
  });
  return dbReady;
};

app.use(
  "/api",
  async (_req, _res, next) => {
    await ensureDB();
    next();
  },
  router,
);

// Vercel runs the exported app by itself, so listen only outside of Vercel
if (!process.env.VERCEL) {
  ensureDB()
    .then(() => {
      const PORT = process.env.EXPRESS_PORT || 3000;
      app.listen(PORT, () => {
        console.log(`🎮 Squid Game API running on http://localhost:${PORT}`);
        console.log(`📊 Database UI: http://localhost:8080`);
      });
    })
    .catch((err) => {
      console.log("Failed to start server:", err);
      process.exit(1);
      // - 🟢 process.exit(0) — завершення без помилки (успіх).
      // - 🔴 process.exit(1) (або будь-яке число більше за 0) — завершення з помилкою.
    });
}

export default app;
