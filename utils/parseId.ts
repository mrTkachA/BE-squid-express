// Route params are always strings: convert to a positive integer or throw 400
export const parseId = (value: string): number => {
  const id = Number(value);

  if (!Number.isInteger(id) || id <= 0) {
    throw { status: 400, message: "Invalid id" };
  }

  return id;
};
