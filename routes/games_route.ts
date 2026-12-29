import express from "express";
import type { Request, Response } from "express";
import { DatabaseError } from "pg";
import { withTransaction } from "../postgress/transaction.ts";
import { basicAuthMiddleWare } from "../middleware/auth.ts";
import { isHttpError } from "../types.ts";
import { parseId } from "../utils/parseId.ts";
import { createGamesRepository } from "../repositories/gamesRepository.ts";
import {
  addGame,
  getAllGames,
  activateGameById,
  deactivateGameById,
  deleteGameById,
} from "../useCases/games/index.ts";

export const gamesRouter = express.Router();

gamesRouter.get("/", async (_, res: Response) => {
  try {
    const allGames = await getAllGames();
    res.status(200).json(allGames);
  } catch (err) {
    if (isHttpError(err)) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

gamesRouter.post("/", async (req: Request, res: Response) => {
  try {
    const game = await addGame({ name: req.body?.name });
    res.status(201).json(game);
  } catch (err) {
    if (isHttpError(err)) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

gamesRouter.put(
  "/:id/activate",
  [basicAuthMiddleWare],
  async (req: Request<{ id: string }>, res: Response) => {
    try {
      const id = parseId(req.params.id);

      const game = await withTransaction((client) =>
        activateGameById(id, createGamesRepository(client)),
      );
      res.status(200).json(game);
    } catch (err) {
      if (isHttpError(err)) {
        return res.status(err.status).json({ error: err.message });
      }
      console.error(err);
      res.status(500).json({ error: "Internal server error" });
    }
  },
);

gamesRouter.put(
  "/:id/deactivate",
  [basicAuthMiddleWare],
  async (req: Request<{ id: string }>, res: Response) => {
    try {
      const id = parseId(req.params.id);

      const game = await withTransaction((client) =>
        deactivateGameById(id, createGamesRepository(client)),
      );
      res.status(200).json(game);
    } catch (err) {
      if (isHttpError(err)) {
        return res.status(err.status).json({ error: err.message });
      }
      console.error(err);
      res.status(500).json({ error: "Internal server error" });
    }
  },
);

gamesRouter.delete(
  "/:id",
  [basicAuthMiddleWare],
  async (req: Request<{ id: string }>, res: Response) => {
    const DB_FOREIGN_KEY_ERROR_CODE = "23503";

    try {
      const id = parseId(req.params.id);

      const game = await withTransaction((client) =>
        deleteGameById(id, createGamesRepository(client)),
      );
      res.status(200).json(game);
    } catch (err) {
      if (isHttpError(err)) {
        return res.status(err.status).json({ error: err.message });
      }
      if (err instanceof DatabaseError && err.code === DB_FOREIGN_KEY_ERROR_CODE) {
        return res
          .status(409)
          .json({ error: "Cannot delete a game that players refer to." });
      }
      console.error(err);
      res.status(500).json({ error: "Internal server error" });
    }
  },
);
