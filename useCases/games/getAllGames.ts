import { gamesRepository } from "../../repositories/gamesRepository";

export const getAllGames = async () => {
  return await gamesRepository.findAll();
};
