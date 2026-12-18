import test from "node:test";
import assert from "node:assert/strict";
import { inspectAssembly, placeCells, rotatePiece } from "../src/shift-grid.js";
import { evaluateShift, shiftEditions } from "./shift.js";

const pose = (id, row, column, rotation = 0) => ({ id, row, column, rotation });
const solutions = [
  [pose("A", 0, 0), pose("B", 1, 1, 1)],
  [pose("A", 1, 0, 1), pose("B", 0, 1, 2), pose("C", 2, 1, 3)],
  [pose("A", 0, 0), pose("B", 0, 4), pose("C", 2, 1), pose("D", 3, 3)],
];

test("each silhouette has a valid complete assembly", () => {
  for (const [index, edition] of shiftEditions.entries()) {
    assert.equal(evaluateShift(edition, solutions[index]).correct, true);
    assert.equal(evaluateShift(edition, solutions[index].slice(1)).correct, false);
    assert.equal(evaluateShift(edition, null).correct, false);
    assert.equal(solutions[index].reduce((sum, piece) => sum + placeCells(edition.tool, piece).length, 0),
      (edition.tool.target.join("").match(/#/g) ?? []).length);
  }
});

test("equivalent IDs for identical pieces are accepted; overlap and duplicates are rejected", () => {
  const edition = shiftEditions[0];
  assert.equal(evaluateShift(edition, [pose("B", 0, 0), pose("A", 1, 1, 1)]).correct, true);
  assert.equal(inspectAssembly(edition.tool, [pose("A", 0, 0), pose("B", 0, 0)]), null);
  assert.equal(inspectAssembly(edition.tool, [pose("A", 0, 0), pose("A", 1, 1, 1)]), null);
  assert.equal(inspectAssembly(edition.tool, [pose("A", -1, 0)]), null);
  assert.equal(inspectAssembly(edition.tool, [pose("A", 0, 2)]), null);
  assert.equal(inspectAssembly(edition.tool, [pose("A", 0, 0, 5)]), null);
  assert.equal(inspectAssembly(edition.tool, [pose("invented", 0, 0)]), null);
});

test("four quarter-turns preserve the original footprint", () => {
  const piece = shiftEditions[2].tool.pieces[0].cells;
  assert.deepEqual(rotatePiece(piece, 4), piece);
});
