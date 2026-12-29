import express from "express";
import type { Request, Response } from "express";
import { DatabaseError } from "pg";
import { basicAuthMiddleWare } from "../middleware/auth.ts";
import { isHttpError } from "../types.ts";
import { parseId } from "../utils/parseId.ts";
import {
  addNewPlayer,
  getAllReadyPlayers,
  markPlayerAsReady,
  markPlayerAsNotReady,
} from "../useCases/players/index.ts";

export const playersRouter = express.Router();

playersRouter.get("/", async (req: Request, res: Response) => {
  try {
    const readyParam =
      typeof req.query.ready === "string" ? req.query.ready : undefined;

    const result = await getAllReadyPlayers(readyParam);
    res.status(200).json(result);
  } catch (err) {
    if (isHttpError(err)) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

playersRouter.post(
  "/",
  [basicAuthMiddleWare],
  async (req: Request, res: Response) => {
    const DB_UNIQUE_ERROR_CODE = "23505";

    try {
      const result = await addNewPlayer(req.body);

      res.status(201).json(result);
    } catch (err) {
      if (isHttpError(err)) {
        return res.status(err.status).json({ error: err.message });
      }
      if (err instanceof DatabaseError && err.code === DB_UNIQUE_ERROR_CODE) {
        return res.status(409).json({ error: "Player number already exists" });
      }
      console.error(err);
      res.status(500).json({ error: "Internal server error" });
    }
  },
);

playersRouter.put(
  "/:id/not-ready",
  [basicAuthMiddleWare],
  async (req: Request<{ id: string }>, res: Response) => {
    try {
      const id = parseId(req.params.id);

      const result = await markPlayerAsNotReady(id);
      res.status(200).json(result);
    } catch (err) {
      if (isHttpError(err)) {
        return res.status(err.status).json({ error: err.message });
      }
      console.error(err);
      res.status(500).json({ error: "Internal server error" });
    }
  },
);

playersRouter.put(
  "/:id/coach",
  [basicAuthMiddleWare],
  async (req: Request<{ id: string }>, res: Response) => {
    try {
      const id = parseId(req.params.id);

      const result = await markPlayerAsReady(id);
      res.status(200).json(result);
    } catch (err) {
      if (isHttpError(err)) {
        return res.status(err.status).json({ error: err.message });
      }
      console.error(err);
      res.status(500).json({ error: "Internal server error" });
    }
  },
);
