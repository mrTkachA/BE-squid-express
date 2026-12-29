import { gamesRepository } from "../../repositories/gamesRepository.ts";
import { playersRepository } from "../../repositories/playersRepository.ts";

export const markPlayerAsNotReady = async (id: number) => {
  const activeGame = await gamesRepository.findActiveGame();

  if (!activeGame) {
    throw {
      status: 400,
      message: "No active challenge. Please activate a game first.",
    };
  }

  const gameId = activeGame.id;

  const result = await playersRepository.updatePlayerAsNotReady(gameId, id);

  if (!result) {
    throw {
      status: 404,
      message: "Player not found or already marked as needing more expertise",
    };
  }

  return result;
};
