import express from "express";
import type { Request, Response, NextFunction } from "express";
import { pool } from "../postgress/db";

export const gamesRouter = express.Router();

gamesRouter.get("/", async (_, res: Response) => {
  try {
    const result = await pool.query(`
      SELECT * FROM games
      ORDER BY order_number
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

gamesRouter.put("/:id/activate", async (req: Request, res: Response) => {
  const { id } = req.params;

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // deactivating all games
    await client.query(
      "UPDATE games SET is_active = false WHERE is_active = true",
    );

    // activating selected game
    const result = await client.query(
      "UPDATE games SET is_active = true WHERE id = $1 RETURNING *",
      [id],
    );

    if (result.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: "Game not found by that id" });
    }

    await client.query("COMMIT");
    res.status(200).json(result.rows[0]);
  } catch (err) {
    await client.query("ROLLBACK");
    const message = err instanceof Error ? err.message : "Unknown error";
    res.status(500).json({ error: message });
  } finally {
    client.release();
  }
});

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
