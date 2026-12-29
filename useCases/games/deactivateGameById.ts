import type { GamesRepository } from "../../repositories/gamesRepository.ts";

export const deactivateGameById = async (
  id: number,
  gamesRepository: GamesRepository,
) => {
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
      status: 409,
      message:
        "Only the last game in sequence can be finished. Complete all games in order first.",
    };
  }

  return await gamesRepository.deactivateGameById(id);
};
