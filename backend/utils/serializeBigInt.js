export const serializeBigInt = (data) => {
  if (data === undefined) return data;
  return JSON.parse(
    JSON.stringify(
      data,
      (_, value) =>
        typeof value === "bigint" ? value.toString() : value
    )
  );
};
