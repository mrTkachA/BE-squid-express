import { type PoolClient } from "pg";
import { gamesRepository } from "../../repositories/gamesRepository";

export const deactivateGameById = async (id: number, client: PoolClient) => {
  await client.query("BEGIN");

  const targetGame = await gamesRepository.findById(id);

  if (!targetGame) {
    throw { status: 404, message: "Game not found" };
  }

  const isGameActive = targetGame.is_active;

  if (!isGameActive) {
    throw { status: 400, message: "Game is inactive" };
  }

  const lastActivatedGame = await gamesRepository.getLastActivatedGame();

  // user can deactivate only the last game
  if (targetGame.id !== lastActivatedGame.id) {
    throw {
      status: 404,
      message:
        "Only the last game in sequence can be finished. Complete all games in order first.",
    };
  }

  return await gamesRepository.deactivateGameById(id);
};
