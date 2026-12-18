import assert from "node:assert/strict";
import test from "node:test";
import { createCoopPuzzle } from "./coop-puzzle.js";

test("co-op clues each leave multiple candidates, and together identify one code in all languages", () => {
  const codes = Array.from({ length: 1000 }, (_, index) => String(index).padStart(3, "0"));
  const editions = new Set();
  for (let draw = 0; draw < 36; draw++) {
    const puzzle = createCoopPuzzle();
    editions.add(puzzle.variantId);
    assert.match(puzzle.variantId, /^lab-lock-coop-/);
    for (const clues of Object.values(puzzle.clues)) {
      const [middle, factor, sum] = clues.map(clue => Number(clue.match(/(\d+)(?!.*\d)/)[1]));
      const centre = codes.filter(code => Number(code[1]) === middle);
      const outer = codes.filter(code => {
        const [left, middle, right] = Array.from(code, Number);
        return left === factor * right && left + middle + right === sum;
      });
      assert.ok(centre.length > 1 && outer.length > 1);
      assert.deepEqual(centre.filter(code => outer.includes(code)), [puzzle.answer]);
    }
  }
  assert.equal(editions.size, 36);
});
