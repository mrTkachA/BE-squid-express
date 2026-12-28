import { pool } from "./db.ts";

export const initDB = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS games (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        order_number INTEGER NOT NULL,
        is_active BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS players (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        number INTEGER UNIQUE NOT NULL,
        start_salary BIGINT NOT NULL,
        is_ready BOOLEAN DEFAULT TRUE,
        feedback_at TIMESTAMP,
        feedback_game_id INTEGER REFERENCES games(id)
      )
    `);

    await pool.query(
      `CREATE INDEX IF NOT EXISTS idx_games_order ON games(order_number)`,
    );

    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_players_ready ON players(is_ready)
    `);

    console.log("✅ Database initialized");
  } catch (err) {
    console.error("❌ Database init error:", err);
    throw err;
  }
};
