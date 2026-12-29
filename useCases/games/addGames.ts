import { gamesRepository } from "../../repositories/gamesRepository.ts";

export const addGame = async (command: { name: string }) => {
  const { name } = command;
  if (!name || !name.trim()) {
    throw { status: 400, message: "Game name is required" };
  }
  const activeGame = await gamesRepository.findActiveGame();

  if (activeGame) {
    throw {
      status: 400,
      message:
        "Cannot add new game while a game is active. Please finish the active game first.",
    };
  }
  const maxOrder = await gamesRepository.getMaxOrderNumber();
  const nextOrder = maxOrder + 1;

  return await gamesRepository.create(name, nextOrder);
};
