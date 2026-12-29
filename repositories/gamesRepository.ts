import type { Pool, PoolClient } from "pg";
import { pool } from "../postgress/db.ts";

// db can be the whole pool or one client inside a transaction
export const createGamesRepository = (db: Pool | PoolClient) => ({
  findActiveGame: async () => {
    const result = await db.query(
      "SELECT * FROM games WHERE is_active = true LIMIT 1",
    );
    return result.rows[0] || null;
  },

  findById: async (id: number) => {
    const result = await db.query("SELECT * FROM games WHERE id = $1", [id]);
    return result.rows[0] || null;
  },

  findAll: async () => {
    const result = await db.query(`
      SELECT g.*,
      COUNT(p.id) as feedback_count
      FROM games g
      LEFT JOIN players p ON p.feedback_game_id = g.id
      GROUP BY g.id
      ORDER BY g.order_number
    `);
    return result.rows;
  },

  getMaxOrderNumber: async () => {
    // Рядок повертає найбільший order_number з таблиці games. Якщо таблиця порожня, повертає 0.
    const result = await db.query(`
      SELECT COALESCE(MAX(order_number), 0) as max FROM games
    `);
    // - SELECT — "дай мені".
    // - MAX — "найбільший".
    // - COALESCE(..., 0) — "а якщо порожньо, то 0".

    return parseInt(result.rows[0].max);
  },

  create: async (name: string, orderNumber: number) => {
    const result = await db.query(
      "INSERT INTO games (name, order_number) VALUES ($1, $2) RETURNING *",
      [name, orderNumber],
    );
    return result.rows[0];
  },

  getFirstGame: async () => {
    const firstGame = await db.query(
      "SELECT * FROM games ORDER BY order_number LIMIT 1",
    );
    return firstGame.rows[0];
  },

  getNextGame: async (activeGameOrderNumber: number) => {
    const nextGame = await db.query(
      "SELECT * FROM games WHERE order_number > $1 ORDER BY order_number LIMIT 1",
      [activeGameOrderNumber],
    );
    return nextGame.rows[0] || null;
  },

  deactivateAllGames: async () => {
    return await db.query("UPDATE games SET is_active = false");
  },

  activateSelectedGame: async (id: number) => {
    const result = await db.query(
      "UPDATE games SET is_active = true WHERE id = $1 RETURNING *",
      [id],
    );

    return result.rows[0];
  },

  getLastActivatedGame: async () => {
    const lastActivatedGame = await db.query(
      `SELECT * FROM games ORDER BY order_number DESC LIMIT 1`,
    );
    return lastActivatedGame.rows[0];
  },

  deactivateGameById: async (id: number) => {
    const result = await db.query(
      "UPDATE games SET is_active = false WHERE id = $1 RETURNING *",
      [id],
    );
    return result.rows[0] || null;
  },

  hasPlayerFeedback: async (id: number) => {
    const result = await db.query(
      "SELECT 1 FROM players WHERE feedback_game_id = $1 LIMIT 1",
      [id],
    );
    return result.rows.length > 0;
  },

  deleteById: async (id: number) => {
    const result = await db.query(
      "DELETE FROM games WHERE id = $1 RETURNING *",
      [id],
    );
    return result.rows[0] || null;
  },
});

export type GamesRepository = ReturnType<typeof createGamesRepository>;

// Default repository for code without a transaction
export const gamesRepository = createGamesRepository(pool);
