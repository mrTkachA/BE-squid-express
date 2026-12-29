import { pool } from "../postgress/db.ts";

export const playersRepository = {
  findAll: async (ready?: boolean) => {
    const result =
      ready === undefined
        ? await pool.query("SELECT * FROM players ORDER BY number")
        : await pool.query(
            "SELECT * FROM players WHERE is_ready = $1 ORDER BY number",
            [ready],
          );
    return result.rows;
  },

  create: async (name: string, number: number, startSalary: number) => {
    const result = await pool.query(
      `INSERT INTO players (name, number, start_salary) VALUES ($1, $2, $3) RETURNING *`,
      [name, number, startSalary],
    );
    return result.rows[0] || null;
  },

  updatePlayerAsNotReady: async (gameId: number, id: number) => {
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
    return result.rows[0];
  },

  getPlayerById: async (id: number) => {
    const result = await pool.query(
      `
      SELECT * FROM players WHERE id = $1
      `,
      [id],
    );
    return result.rows[0];
  },
  updatePlayerAsReady: async (id: number) => {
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
    return result.rows[0];
  },
};
