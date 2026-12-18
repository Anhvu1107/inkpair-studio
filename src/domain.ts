import { z } from "zod";

const color = z.string().regex(/^#[0-9a-fA-F]{6}$/);
const pair = z.strictObject({ fg: color, bg: color });
export type Pair = z.infer<typeof pair>;
export type State = { library: Pair[] };
export const initial: State = {
  library: [
    { fg: "#56217c", bg: "#f2dfff" },
    { fg: "#ffe7b0", bg: "#193c33" },
    { fg: "#ae3624", bg: "#fff2d7" },
    { fg: "#bdc7ff", bg: "#162152" },
  ],
};
const channels = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
function luminance(hex: string) {
  const [r, g, b] = channels(hex)
    .map((x) => x / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function ratio({ fg, bg }: Pair) {
  const a = luminance(fg),
    b = luminance(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
export function suggest(p: Pair) {
  if (ratio(p) >= 4.5) return p.fg;
  const rgb = channels(p.fg);
  // Test both endpoints at each interpolation step. Check the quantized result, not a rounded ratio.
  for (let step = 1; step <= 255; step++)
    for (const target of [0, 255]) {
      const fg =
        "#" +
        rgb
          .map((v) =>
            Math.round(v + ((target - v) * step) / 255)
              .toString(16)
              .padStart(2, "0"),
          )
          .join("");
      if (ratio({ ...p, fg }) >= 4.5) return fg;
    }
  throw new RangeError("No suggestion found.");
}
export const schema = z.strictObject({
  type: z.enum(["save", "remove"]),
  pair,
});
export function apply(
  s: State,
  a: z.infer<typeof schema>,
  _revision: number,
): State {
  const p = { fg: a.pair.fg.toLowerCase(), bg: a.pair.bg.toLowerCase() };
  const rest = s.library.filter((x) => x.fg !== p.fg || x.bg !== p.bg);
  if (a.type === "save") {
    if (rest.length !== s.library.length)
      throw new RangeError("This pair is already saved.");
    if (s.library.length >= 30)
      throw new RangeError("Remove a pair before adding another.");
    return { library: [p, ...s.library] };
  }
  if (rest.length === s.library.length)
    throw new RangeError("Unknown color pair.");
  return { library: rest };
}
export const report = (s: State) =>
  s.library.map((p) => ({ ...p, ratio: ratio(p), normalAA: ratio(p) >= 4.5 }));

// Validate persisted data before it reaches a view.
export const savedState = z.object({ library: z.array(pair).max(30) });

export function normalizeHex(input: string) {
  const raw = input.trim().replace(/^#/, "").toLowerCase();
  if (!/^(?:[a-f0-9]{3}|[a-f0-9]{6})$/.test(raw)) return null;
  return "#" + (raw.length === 3 ? [...raw].map((c) => c + c).join("") : raw);
}
export function fromHash(hash: string): Pair | null {
  const parts = hash.replace(/^#/, "").split("-");
  if (parts.length !== 2) return null;
  const [fg, bg] = parts.map(normalizeHex);
  return fg && bg ? { fg, bg } : null;
}
