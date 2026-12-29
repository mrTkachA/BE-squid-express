import { gamesRepository } from "../../repositories/gamesRepository.ts";
import type { PoolClient } from "pg";

export const activateGameById = async (id: number, client: PoolClient) => {
  await client.query("BEGIN");

  const activeGame = await gamesRepository.findActiveGame();

  const targetGame = await gamesRepository.findById(id);

  if (!targetGame) {
    throw { status: 404, message: "Game not found" };
  }

  if (!activeGame) {
    const firstGame = await gamesRepository.getFirstGame();

    if (firstGame.id !== id) {
      throw {
        status: 400,
        message: "No active game exists. Only the first game can be activated.",
      };
    }
  } else {
    const nextGame = await gamesRepository.getNextGame(activeGame.order_number);

    if (!nextGame) {
      throw {
        status: 400,
        message: "No next game available. Current game is the last",
      };
    }

    if (nextGame.id !== id) {
      throw {
        status: 400,
        message: "Only the next game in order can be activated.",
      };
    }
  }

  await gamesRepository.deactivateAllGames();

  const result = await gamesRepository.activateSelectedGame(id);

  await client.query("COMMIT");
  return result;
};
