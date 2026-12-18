import { test } from "node:test";
import assert from "node:assert/strict";
import * as d from "../src/domain";

test("reference ratios", () => {
  assert.equal(d.ratio({ fg: "#ffffff", bg: "#000000" }), 21);
  assert.equal(d.ratio({ fg: "#999999", bg: "#999999" }), 1);
});
test("every gray background has a qualifying text suggestion", () => {
  for (let n = 0; n < 256; n++) {
    const bg = "#" + n.toString(16).padStart(2, "0").repeat(3);
    const fg = d.suggest({ fg: bg, bg });
    assert.ok(d.ratio({ fg, bg }) >= 4.5);
  }
});
test("case changes do not bypass duplicate detection", () =>
  assert.throws(() =>
    d.apply(
      d.initial,
      { type: "save", pair: { fg: "#56217C", bg: "#F2DFFF" } },
      1,
    ),
  ));

test("stored snapshots reject malformed state", () => {
  assert.ok(d.savedState.safeParse(d.initial).success);
  assert.equal(d.savedState.safeParse({}).success, false);
});

test("short hex and share links normalize strictly", () => {
  assert.equal(d.normalizeHex("#0Be"), "#00bbee");
  assert.deepEqual(d.fromHash("#123-a00000"), { fg: "#112233", bg: "#a00000" });
  for (const hash of ["#red-blue", "#abc", "#000-fff-aaa", "#f00f-fff"])
    assert.equal(d.fromHash(hash), null);
});
