import { strict as assert } from "node:assert";
import { test } from "node:test";
import { opticalCell, traceOptics } from "../shared/optics.js";
import { evaluatePrism, prismEditions } from "./prism.js";

test("the reference mirrors redirect right to up and up to right", () => {
  const { tool } = prismEditions[0];
  const hit = traceOptics(tool, [1, 1]);
  assert.deepEqual(hit.paths[0].points.map(opticalCell), ["0,2", "1,2", "2,2", "2,1", "2,0", "3,0", "4,0"]);
  assert.equal(hit.paths[0].end, "target");
  assert.deepEqual([...hit.lit], ["4,0"]);
  const miss = traceOptics(tool, [0, 1]);
  assert.deepEqual(miss.paths[0].points.map(opticalCell), ["0,2", "1,2", "2,2", "2,3", "2,4"]);
  assert.equal(miss.paths[0].end, "boundary");
  assert.equal(miss.lit.size, 0);
});

test("shutters stop beams and a closed cycle terminates", () => {
  const { tool } = prismEditions[1];
  const blocked = traceOptics(tool, tool.initial);
  assert.equal(blocked.paths[0].end, "obstacle");
  assert.equal(opticalCell(blocked.paths[0].points.at(-1)), "2,5");
  assert.equal(blocked.lit.size, 0);

  const loop = traceOptics({
    width: 3, height: 3,
    sources: [{ x: 1, y: 0, direction: "e" }],
    mirrors: [{ x: 2, y: 0 }, { x: 2, y: 2 }, { x: 0, y: 2 }, { x: 0, y: 0 }],
    targets: [], obstacles: [],
  }, [0, 1, 0, 1]);
  assert.equal(loop.paths[0].end, "loop");
  assert.equal(loop.paths[0].points.length, 9);
});

test("each Prism layout is solvable and every equivalent mirror setting is accepted", () => {
  const expected = [["11"], ["10010", "10011"], ["0000"]];
  for (const [index, edition] of prismEditions.entries()) {
    assert.deepEqual(evaluatePrism(edition, edition.tool.initial.join("")), { correct: false });
    const count = edition.tool.mirrors.length;
    const accepted = Array.from({ length: 2 ** count }, (_, n) => n.toString(2).padStart(count, "0"))
      .filter(answer => evaluatePrism(edition, answer).correct);
    assert.deepEqual(accepted, expected[index]);
    for (const locale of ["en", "fr", "ja"]) {
      assert.ok(edition.clues[locale].length);
      for (const answer of accepted) assert.ok(evaluatePrism(edition, answer).explanations[locale]);
    }
  }
  const third = prismEditions[2];
  assert.equal(traceOptics(third.tool, [0, 0, 0, 0]).lit.size, 2);
  assert.equal(traceOptics(third.tool, [0, 0, 0, 1]).lit.size, 1);
  for (const answer of ["", "000", "00000", "000x", "00 00"]) {
    assert.deepEqual(evaluatePrism(third, answer), { correct: false });
  }
});
