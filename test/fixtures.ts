import type { apply } from "../src/domain";
type Action = Parameters<typeof apply>[1];
export const example: Action = {
  type: "save",
  pair: { fg: "#000000", bg: "#ffffff" },
};
export const rejected: Action = {
  type: "remove",
  pair: { fg: "#abcdef", bg: "#000000" },
};
