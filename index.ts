import express from "express";
import type { Request, Response } from "express";
import cors from "cors";

const app = express();

// Middleware
app.use(cors()); // Allow cross-domain requests
app.use(express.json()); // parsing JSON in BODY of requests

// Health check endpoint
app.get("/health", (_req: Request, res: Response) => {
  res.json({ status: "OK", time: new Date() });
});

// Start server
const PORT = process.env.EXPRESS_PORT || 3000;
app.listen(PORT, () => {
  console.log(`🎮 Squid Game API running on http://localhost:${PORT}`);
  console.log(`📊 Database UI: http://localhost:8080`);
});
