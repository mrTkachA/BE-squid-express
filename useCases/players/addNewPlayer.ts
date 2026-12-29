import { pool } from "../../postgress/db.ts";
import type { AddPlayerBody } from "../../types.ts";

export const addNewPlayer = async ({
  name,
  number,
  startSalary,
}: AddPlayerBody) => {
  if (!name || !name.trim()) {
    throw { status: 400, message: "Player name is required" };
  }
  if (!Number.isInteger(number) || number <= 0) {
    throw { status: 400, message: "Number must be a positive integer" };
  }
  if (startSalary < 0) {
    throw { status: 400, message: "startSalary must be a non-negative number" };
  }

  const result = await pool.query(
    `INSERT INTO players (name, number, start_salary) VALUES ($1, $2, $3) RETURNING *`,
    [name, number, startSalary],
  );

  return result.rows[0] || null;
};
