import assert from "node:assert/strict";
import test from "node:test";
import { connectionEditions, evaluateConnection } from "./connection.js";
import { circuitPorts, traceCircuit } from "../src/circuit.js";

test("ports rotate clockwise and connect only when adjacent ports face each other", () => {
  assert.deepEqual([0, 1, 2, 3].map(turn => circuitPorts(3, turn)), [3, 6, 12, 9]);
  const wrap = { width: 2, tiles: [null, { mask: 2, role: "source" }, { mask: 8, role: "receiver" }, null] };
  assert.equal(traceCircuit(wrap, [0, 0, 0, 0]).complete, false);
});

test("the circuit traversal terminates on a loop and leaves blocked receivers offline", () => {
  const board = { width: 3, tiles: [
    { mask: 6, role: "source" }, { mask: 12 }, null,
    { mask: 3 }, { mask: 9 }, { mask: 8, role: "receiver" },
  ] };
  const state = traceCircuit(board, [0, 0, 0, 0, 0, 0]);
  assert.deepEqual([...state.active].sort(), [0, 1, 3, 4]);
  assert.equal(state.complete, false);
});

test("each cable layout starts unsolved and all supported routes are accepted", () => {
  for (const [index, edition] of connectionEditions.entries()) {
    const tiles = edition.tool.tiles;
    const solutions = [];
    function enumerate(answer) {
      if (answer.length === tiles.length) {
        if (evaluateConnection(edition, answer).correct) solutions.push(answer);
        return;
      }
      const tile = tiles[answer.length];
      const possibilities = tile && !tile.role ? [0, 1, 2, 3] : [0];
      for (const rotation of possibilities) enumerate(answer + rotation);
    }
    enumerate("");
    assert.equal(solutions.length, [2, 2, 32][index]);
    assert.deepEqual(evaluateConnection(edition, tiles.map(tile => tile?.turns ?? 0).join("")), { correct: false });
    assert.deepEqual(evaluateConnection(edition, "X" + solutions[0].slice(1)), { correct: false });
  }
});
