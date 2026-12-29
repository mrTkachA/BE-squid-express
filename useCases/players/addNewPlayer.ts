import { playersRepository } from "../../repositories/playersRepository.ts";

export const addNewPlayer = async (body: unknown) => {
  if (typeof body !== "object" || body === null) {
    throw { status: 400, message: "Request body is required" };
  }

  const { name, number, startSalary } = body as Record<string, unknown>;

  if (typeof name !== "string" || !name.trim()) {
    throw { status: 400, message: "Player name is required" };
  }
  if (typeof number !== "number" || !Number.isInteger(number) || number <= 0) {
    throw { status: 400, message: "Number must be a positive integer" };
  }
  if (
    typeof startSalary !== "number" ||
    !Number.isFinite(startSalary) ||
    startSalary < 0
  ) {
    throw { status: 400, message: "startSalary must be a non-negative number" };
  }

  return await playersRepository.create(name.trim(), number, startSalary);
};
