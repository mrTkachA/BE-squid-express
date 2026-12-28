import express from "express";
import type { NextFunction, Response, Request } from "express";
import { pool } from "../postgress/db.ts";

export const statsRouter = express.Router();

statsRouter.get(
  "/",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const [players, notReady, activeGame, gameStats, salaryStats] =
        await Promise.all([
          pool.query(`SELECT COUNT(*) as total FROM players`),
          pool.query(
            `SELECT COUNT(*) as count FROM players WHERE is_ready = false`,
          ),
          pool.query(`SELECT * FROM games WHERE is_active = true`),
          pool.query(`
          SELECT g.name, COUNT(p.id) as feedback_count
          FROM games g
          LEFT JOIN players p ON p.feedback_game_id = g.id
          GROUP BY g.id
          ORDER BY g.order_number 
        `),
          pool.query(`
          SELECT
            MAX(start_salary) as max_salary,
            MIN(start_salary) as min_salary
          FROM players
          WHERE is_ready = true
        `),
        ]);

      const totalPlayers = parseInt(players.rows[0].total);
      const notReadyCount = parseInt(notReady.rows[0].count);
      const readyCount = totalPlayers - notReadyCount;

      res.json({
        total_players: totalPlayers,
        ready: readyCount,
        needs_expertise: notReadyCount,
        readiness_rate:
          totalPlayers > 0
            ? ((readyCount / totalPlayers) * 100).toFixed(1) + "%"
            : "0%",
        max_salary: salaryStats.rows[0].max_salary || 0,
        min_salary: salaryStats.rows[0].min_salary || 0,
        active_game: activeGame.rows[0] || null,
        games: gameStats.rows,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      res.status(500).json({ error: message });
    }
  },
);
