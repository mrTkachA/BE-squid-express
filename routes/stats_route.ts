import express from "express";
import type { Response } from "express";
import { isHttpError } from "../types.ts";
import { getAllStatsData } from "../useCases/stats/index.ts";

export const statsRouter = express.Router();

statsRouter.get("/", async (_, res: Response) => {
  try {
    const result = await getAllStatsData();
    res.json(result);
  } catch (err) {
    if (isHttpError(err)) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});
