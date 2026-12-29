import express from "express";
import type { Request, Response } from "express";
import { pool } from "../postgress/db";
import { basicAuthMiddleWare } from "../middleware/auth.ts";
import { addGame } from "../useCases/games/addGames.ts";
import { isHttpError } from "../types.ts";
import { getAllGames } from "../useCases/games/getAllGames.ts";
import { activateGameById } from "../useCases/games/activateGameById.ts";
import { deactivateGameById } from "../useCases/games/deactivateGameById.ts";

export const gamesRouter = express.Router();

gamesRouter.get("/", async (_, res: Response) => {
  try {
    const allGames = await getAllGames();
    res.status(200).json(allGames);
  } catch (err) {
    if (isHttpError(err)) {
      return res.status(err.status).json({ error: err.message });
    }
    res.status(500).json({ message: "Unknown error" });
  }
});

gamesRouter.post("/", async (req: Request, res: Response) => {
  const { name } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({
      error: "Game name is required!",
    });
  }

  try {
    const game = await addGame({ name: req.body.name }); // calling useCase
    res.status(201).json(game);
  } catch (err) {
    if (isHttpError(err)) {
      const status = err.status;
      const message = err.message;
      res.status(status).json({ error: message });
    }
    res.status(400).json({ error: "Unknown error" });
  }
});

gamesRouter.put(
  "/:id/activate",
  [basicAuthMiddleWare],
  async (req: Request<{ id: string }>, res: Response) => {
    const id = parseInt(req.params.id);
    const client = await pool.connect();

    try {
      const result = await activateGameById(id, client);
      res.status(200).json(result);
    } catch (err) {
      await client.query("ROLLBACK");
      if (isHttpError(err)) {
        const status = err.status;
        const message = err.message;
        return res.status(status).json({ error: message });
      }
      res.status(400).json({ error: "Unknown error" });
    } finally {
      client.release();
    }
  },
);

gamesRouter.put(
  "/:id/deactivate",
  [basicAuthMiddleWare],
  async (req: Request<{ id: string }>, res: Response) => {
    // const id = req.params.id);
    const id = parseInt(req.params.id);

    const client = await pool.connect();

    try {
      await client.query("BEGIN");
      const result = await deactivateGameById(id, client);

      await client.query("COMMIT");
      res.status(200).json(result);
    } catch (err) {
      if (isHttpError(err)) {
        const status = err.status;
        const message = err.message;
        return res.status(status).json({ error: message });
      }
      res.status(400).json({ error: "Unknown error" });
    } finally {
      client.release();
    }
  },
);
