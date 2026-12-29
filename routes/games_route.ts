import express from "express";
import type { Request, Response, NextFunction } from "express";
import { pool } from "../postgress/db";
import { basicAuthMiddleWare } from "../middleware/auth.ts";

export const gamesRouter = express.Router();

gamesRouter.get("/", async (_, res: Response) => {
  try {
    const result = await pool.query(`
      SELECT * FROM games ORDER BY order_number
    `);
    res.status(200).json(result.rows);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown Error";
    res.status(400).json({ message });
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
    // Рядок повертає найбільший order_number з таблиці games. Якщо таблиця порожня, повертає 0.
    const maxOrder = await pool.query(
      `SELECT COALESCE(MAX(order_number), 0) as max FROM games`,
    );
    // - SELECT — "дай мені".
    // - MAX — "найбільший".
    // - COALESCE(..., 0) — "а якщо порожньо, то 0".

    const nextOrder = parseInt(maxOrder.rows[0].max + 1);

    const result = await pool.query(
      `INSERT INTO games (name, order_number) VALUES ($1, $2) RETURNING *`,
      [name, nextOrder],
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    res.status(400).json({ error: message });
  }
});

gamesRouter.put(
  "/:id/activate",
  [basicAuthMiddleWare],
  async (req: Request<{ id: string }>, res: Response) => {
    const id = parseInt(req.params.id);

    // opens pool transaction
    const client = await pool.connect();

    try {
      // beginning transaction
      await client.query("BEGIN");

      // getting current active game (if is)
      const activeGame = await client.query(
        `SELECT * FROM games WHERE is_active = true LIMIT 1`,
      );

      // getting game which should be activated
      const targetGame = await client.query(
        "SELECT * FROM games WHERE id = $1",
        [id],
      );

      if (targetGame.rows.length === 0) {
        await client.query("ROLLBACK");
        res.status(404).json({ error: "Game not found" });
      }

      // if no active game - activate only the first
      if (activeGame.rows.length === 0) {
        const firstGame = await client.query(
          "SELECT * FROM games ORDER BY order_number LIMIT 1",
        );

        // if selected game is not the first from the list -> inform with 400
        if (firstGame.rows[0].id !== id) {
          console.log(typeof firstGame.rows[0].id, "row");
          console.log(typeof id, "id");

          await client.query("ROLLBACK");
          res.status(400).json({
            error:
              "No active game exists. Only the first game can be activated.",
          });
        }
      } else {
        // if active game exists - you can activate only the next in the list
        const nextGame = await client.query(
          "SELECT * FROM games WHERE order_number > $1 ORDER BY order_number LIMIT 1",
          [activeGame.rows[0].order_number],
        );

        if (nextGame.rows.length === 0) {
          await client.query("ROLLBACK");
          return res.status(400).json({
            error: "No next game available. Current game is the last",
          });
        }

        if (nextGame.rows[0].id !== id) {
          await client.query("ROLLBACK");
          return res
            .status(400)
            .json({ error: "Only the next game in order can be activated." });
        }
      }

      // deactivating all games
      await client.query("UPDATE games SET is_active = false");

      // activating selected game
      const result = await client.query(
        "UPDATE games SET is_active = true WHERE id = $1 RETURNING *",
        [id],
      );

      await client.query("COMMIT");
      res.status(200).json(result.rows[0]);
    } catch (err) {
      await client.query("ROLLBACK");

      const message = err instanceof Error ? err.message : "Unknown error";
      res.status(500).json({ error: message });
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
      // selecting the game which should be deactivated:
      const targetGame = await client.query(
        `SELECT * FROM games WHERE id = $1`,
        [id],
      );

      if (targetGame.rows.length === 0) {
        await client.query("ROLLBACK");
        res.status(400).json({ error: "Game not found" });
      }

      const isGameActive = targetGame.rows[0].is_active;

      // is clicked game active?
      if (!isGameActive) {
        await client.query("ROLLBACK");
        res.status(400).json({ error: "Game is inactive" });
      }

      // getting last game by order_number
      // const orderNumber =
      const lastActivatedGame = await client.query(
        `SELECT * FROM games ORDER BY order_number DESC LIMIT 1`,
      );

      // user can deactivate only the last game
      if (targetGame.rows[0].id !== lastActivatedGame.rows[0].id) {
        await client.query("ROLLBACK");
        res.status(400).json({
          error:
            "Only the last game in sequence can be finished. Complete all games in order first.",
        });
      }

      const result = await client.query(
        "UPDATE games SET is_active = false WHERE id = $1 RETURNING *",
        [id],
      );
      await client.query("COMMIT");
      res.status(200).json(result.rows[0]);
    } catch (err) {
      await client.query("ROLLBACK");
      const message = err instanceof Error ? err.message : "Unknown error";
      res.status(500).json({ error: message });
    } finally {
      client.release();
    }
  },
);

// Result {
//   command: 'UPDATE',
//   rowCount: 1,
//   oid: null,
//   rows: [
//     { id: 5, title: 'Chess', is_active: true, created_at: 2026-12-20T10:15:00.000Z }
//   ],
//   fields: [
//     Field { name: 'id', dataTypeID: 23, ... },
//     Field { name: 'title', dataTypeID: 25, ... },
//     Field { name: 'is_active', dataTypeID: 16, ... },
//     Field { name: 'created_at', dataTypeID: 1184, ... }
//   ],
//   _parsers: [...],
//   _types: ...,
//   RowCtor: null,
//   rowAsArray: false
// }
