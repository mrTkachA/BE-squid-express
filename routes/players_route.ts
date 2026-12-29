import express from "express";
import type { Request, Response, NextFunction } from "express";
import { DatabaseError } from "pg";
import { basicAuthMiddleWare } from "../middleware/auth";
import { type AddPlayerBody, isHttpError } from "../types";
import {
  addNewPlayer,
  getAllReadyPlayers,
  markPlayerAsReady,
  markPlayerAsNotReady,
} from "../useCases/players";

export const playersRouter = express.Router();

playersRouter.get(
  "/",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const readyParam =
        typeof req.query.ready === "string" ? req.query.ready : undefined;

      const result = await getAllReadyPlayers(readyParam);
      res.status(200).json(result);
    } catch (err) {
      console.error(err);
      if (isHttpError(err)) {
        return res.status(err.status).json({ error: err.message });
      }
      res.status(500).json({ error: "Unknown error" });
    }
  },
);

playersRouter.post(
  "/",
  [basicAuthMiddleWare],
  async (req: Request<{}, {}, AddPlayerBody>, res: Response) => {
    const { name, number, startSalary } = req.body;
    const DB_UNIQUE_ERROR_CODE = "23505";

    try {
      const result = await addNewPlayer({ name, number, startSalary });

      res.status(200).json(result);
    } catch (err) {
      if (isHttpError(err)) {
        return res.status(err.status).json({ error: err.message });
      }
      if (err instanceof DatabaseError && err.code === DB_UNIQUE_ERROR_CODE) {
        return res.status(400).json({ error: "Player number already exists" });
      }
      console.error(err);
      res.status(500).json({ error: "Internal server error" });
    }
  },
);

playersRouter.put(
  "/:id/not-ready",
  [basicAuthMiddleWare],
  async (req: Request<{ id: string }>, res: Response, next: NextFunction) => {
    const id = Number(req.params.id);

    try {
      const result = await markPlayerAsNotReady(id);
      res.status(200).json(result);
    } catch (err) {
      if (isHttpError(err)) {
        return res.status(err.status).json({ error: err.message });
      }
      res.status(500).json({ error: "Unknown error" });
    }
  },
);

playersRouter.put(
  "/:id/coach",
  [basicAuthMiddleWare],
  async (req: Request<{ id: string }>, res: Response, next: NextFunction) => {
    const id = Number(req.params.id);

    try {
      const result = await markPlayerAsReady(id);
      res.status(200).json(result);
    } catch (err) {
      if (isHttpError(err)) {
        return res.status(err.status).json({ error: err.message });
      }
      res.status(500).json({ error: "Unknown error" });
    }
  },
);
