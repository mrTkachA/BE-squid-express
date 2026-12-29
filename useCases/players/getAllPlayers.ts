import { playersRepository } from "../../repositories/playersRepository.ts";

export const getAllReadyPlayers = async (readyParam?: string) => {
  if (readyParam === undefined) {
    return await playersRepository.findAll();
  }

  if (readyParam !== "true" && readyParam !== "false") {
    throw { status: 400, message: "ready must be 'true' or 'false'" };
  }

  return await playersRepository.findAll(readyParam === "true");
};
