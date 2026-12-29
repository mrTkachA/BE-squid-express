import { pool } from "../../postgress/db";

export const getAllReadyPlayers = async (readyParam?: string) => {
  let query = "SELECT * FROM players";
  const params: boolean[] = [];

  if (readyParam !== undefined) {
    if (readyParam !== "true" && readyParam !== "false") {
      throw { status: 400, message: "ready must be 'true' or 'false'" };
    }

    query += " WHERE is_ready = $1";
    params.push(readyParam === "true");
  }

  query += ` ORDER BY number`;

  const result = await pool.query(query, params);
  return result.rows;
};
