import { pool } from "../postgress/db";

export const playersRepository = {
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
