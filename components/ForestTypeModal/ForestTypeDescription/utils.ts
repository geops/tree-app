import { medium, often, rare } from "./styles";

const forestTypeStyles: Partial<Record<string, string>> = {
  0: rare,
  1: often,
  2: medium,
};

export const getStyle = (
  data: (null | number | number[])[] | null = [],
  path = "",
) => {
  const [row, column] = path.split(".").map(Number);
  let value = path ? data?.[row] : undefined;
  if (column !== undefined) {
    value = Array.isArray(value) ? value?.[column] : undefined;
  }
  return forestTypeStyles[String(value === undefined ? 0 : value)];
};

const utils = null;

export default utils;
