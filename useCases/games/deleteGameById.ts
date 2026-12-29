import type { GamesRepository } from "../../repositories/gamesRepository.ts";

export const deleteGameById = async (
  id: number,
  gamesRepository: GamesRepository,
) => {
  const targetGame = await gamesRepository.findById(id);

  if (!targetGame) {
    throw { status: 404, message: "Game not found" };
  }

  if (targetGame.is_active) {
    throw {
      status: 409,
      message: "Cannot delete an active game. Deactivate it first.",
    };
  }

  const hasFeedback = await gamesRepository.hasPlayerFeedback(id);

  if (hasFeedback) {
    throw {
      status: 409,
      message: "Cannot delete a game that players have feedback from.",
    };
  }

  return await gamesRepository.deleteById(id);
};
