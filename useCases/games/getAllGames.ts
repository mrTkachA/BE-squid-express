import { gamesRepository } from "../../repositories/gamesRepository.ts";

export const getAllGames = async () => {
  return await gamesRepository.findAll();
};
