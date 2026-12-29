import { gamesRepository } from "../../repositories/gamesRepository.ts";
import { playersRepository } from "../../repositories/playersRepository.ts";

export const markPlayerAsReady = async (id: number) => {
  const activeGame = await gamesRepository.findActiveGame();

  const activeGameId = activeGame?.id;

  const player = await playersRepository.getPlayerById(id);

  // check if player exists
  if (!player) {
    throw { status: 404, message: "Player not found" };
  }

  // check if player is not ready
  if (player.is_ready) {
    throw { status: 400, message: "Player already has already offer-ready" };
  }

  // player can be restored for the same game only
  if (
    activeGameId &&
    player.feedback_game_id &&
    player.feedback_game_id !== activeGameId
  ) {
    throw {
      status: 403,
      message:
        "Cannot coach player: feedback came from another active challenge. Activate that game first.",
    };
  }
  return await playersRepository.updatePlayerAsReady(id);
};
