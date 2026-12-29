import { pool } from "../postgress/db.ts";

export const statsRepository = {
  getAllStats: async () => {
    return await Promise.all([
      pool.query(`SELECT COUNT(*) as total FROM players`),
      pool.query(
        `SELECT COUNT(*) as count FROM players WHERE is_ready = false`,
      ),
      pool.query(`SELECT * FROM games WHERE is_active = true`),
      pool.query(`
          SELECT g.name, COUNT(p.id)::int AS feedback_count
          FROM games g
          LEFT JOIN players p ON p.feedback_game_id = g.id
          GROUP BY g.id
          ORDER BY g.order_number 
        `),
      pool.query(`
          SELECT
          COALESCE(MAX(start_salary), 0)::float AS max_salary,
          COALESCE(MIN(start_salary), 0)::float AS min_salary
          FROM players
          WHERE is_ready = true
        `),
    ]);
  },
};
