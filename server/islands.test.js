import test from "node:test";
import assert from "node:assert/strict";
import { islandEditions, evaluateIslands } from "./islands.js";
import { bridgeNetwork } from "../src/bridge-network.js";

test("all island editions have affordable networks and accept all affordable alternatives", () => {
  for (const [index, edition] of islandEditions.entries()) {
    const { tool } = edition;
    let solutions = 0;
    for (let n = 0; n < 2 ** tool.routes.length; n++) {
      const code = n.toString(2).padStart(tool.routes.length, "0");
      if (evaluateIslands(edition, code).correct) solutions++;
    }
    assert.equal(solutions, [1, 8, 5][index]);
    assert.deepEqual(evaluateIslands(edition, "1".repeat(tool.routes.length)), { correct: false });
    assert.deepEqual(evaluateIslands(edition, "0".repeat(tool.routes.length)), { correct: false });
  }
});

test("removing a bridge refunds its cost and clears connectivity beyond it", () => {
  const { tool } = islandEditions[0];
  const full = bridgeNetwork(tool, [0, 2, 4]);
  const incomplete = bridgeNetwork(tool, [0, 4]);
  assert.equal(full.complete, true);
  assert.equal(full.remaining, 0);
  assert.equal(incomplete.complete, false);
  assert.equal(incomplete.remaining, 1);
  assert.deepEqual([...incomplete.connected], [0, 1]);
});
