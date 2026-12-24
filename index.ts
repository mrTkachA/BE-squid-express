import express from "express";
import type { Request, Response } from "express";
import cors from "cors";
import { initDB } from "./initDB.ts";
import { router } from "./routes";

const app = express();

// Middleware
app.use(cors()); // Allow cross-domain requests
app.use(express.json()); // parsing JSON in BODY of requests

app.use("/api", router);

// Start server
initDB()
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
