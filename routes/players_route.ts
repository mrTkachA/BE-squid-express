import express from "express";
import type { Request, Response, NextFunction } from "express";
import { pool } from "../postgress/db.ts";
import { DatabaseError } from "pg";
import { basicAuthMiddleWare } from "../middleware/auth.ts";

export const playersRouter = express.Router();

playersRouter.get(
  "/",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const ready = req.query.ready;
      let query = "SELECT * FROM players";
      const params = [];

      if (ready !== undefined) {
        query += " WHERE is_ready = 1$";
        params.push(ready === "true");
      }

      query += ` ORDER BY number`;

      const result = await pool.query(query, params);
      res.status(200).json(result.rows);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      res.status(500).json({ error: message });
    }
  },
);

playersRouter.post(
  "/",
  [basicAuthMiddleWare],
  async (req: Request, res: Response) => {
    const { name, number, startSalary } = req.body;
    const DB_UNIQUE_ERROR_CODE = "23505";
    console.log(req.body);

    try {
      const result = await pool.query(
        `INSERT INTO players (name, number, start_salary) VALUES ($1, $2, $3) RETURNING *`,
        [name, number, startSalary],
      );

      res.status(200).json(result.rows[0]);
    } catch (err) {
      if (err instanceof DatabaseError && err.code === DB_UNIQUE_ERROR_CODE) {
        return res.status(400).json({ error: "Player number already exists" });
      }
      const message =
        err instanceof Error ? err.message : "Unknown server error";
      res.status(400).json({ error: message });
    }
  },
);

playersRouter.put(
  "/:id/not-ready",
  [basicAuthMiddleWare],
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;
    try {
      // getting active game
      const activeGame = await pool.query(`
        SELECT * FROM games WHERE is_active = true LIMIT 1
      `);

      if (activeGame.rows.length === 0) {
        return res.status(400).json({
          error: "No active challenge. Please activate a game first.",
        });
      }

      const gameId = activeGame.rows[0].id;

      const result = await pool.query(
        `
        UPDATE players
        SET is_ready = false,
            feedback_at = CURRENT_TIMESTAMP,
            feedback_game_id = $1
        WHERE id = $2 AND is_ready = true
        RETURNING *
      `,
        [gameId, id],
      );
      // CURRENT_TIMESTAMP — це вбудована функція SQL,
      // яка повертає поточні дату й час за годинником сервера бази даних.
      // Дужок вона не потребує.

      if (result.rows.length === 0) {
        res.status(404).json({
          error: "Player not found or already marked as needing more expertise",
        });
      }
      res.status(200).json(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      res.status(500).json({ error: message });
    }
  },
);

playersRouter.put(
  "/:id/coach",
  [basicAuthMiddleWare],
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;

    try {
      const activeGame = await pool.query(`
        SELECT id FROM games WHERE is_active = true LIMIT 1
      `);
      const activeGameId = activeGame.rows[0]?.id || null;

      const player = await pool.query(`SELECT * FROM players WHERE id = $1`, [
        id,
      ]);

      console.log(player.rows[0]);

      // check if player exists
      if (player.rows.length === 0) {
        return res.status(404).json({ error: `Player not found` });
      }

      // check if player is not ready
      if (player.rows[0].is_ready) {
        return res
          .status(400)
          .json({ error: "Player already has already offer-ready" });
      }

      // player can be restored fpr the same game only
      if (
        activeGameId &&
        player.rows[0].feedback_game_id &&
        player.rows[0].feedback_game_id !== activeGameId
      ) {
        return res.status(403).json({
          error:
            "Cannot coach player: feedback came from another active challenge. Activate that game first.",
        });
      }
      const result = await pool.query(
        `
        UPDATE players
        SET is_ready = true,
            feedback_at = NULL,
            feedback_game_id = NULL
        WHERE id = $1
        RETURNING *
      `,
        [id],
      );
      res.status(200).json(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      res.status(500).json({ error: message });
    }
  },
);
