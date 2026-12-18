import { test } from "node:test";
import assert from "node:assert/strict";
import { evaluateBoardProposal } from "./board-proposals.js";
import { runNumberProgram } from "../src/number-program.js";

function permutations(items) {
  if (items.length < 2) return [items];
  return items.flatMap(item => permutations(items.filter(other => other !== item)).map(order => [item, ...order]));
}

test("the program repair uses all three instructions and has only one solution", () => {
  const tool = { start: 2, target: 9 };
  const context = { tool, evaluate: value => ({ correct: value === "9" }) };
  const candidates = permutations(["double", "plusThree", "minusOne"]);
  const solved = candidates.filter(order => evaluateBoardProposal("compile-club", order, context).correct);
  assert.deepEqual(solved, [["plusThree", "double", "minusOne"]]);
  assert.deepEqual(runNumberProgram(tool, solved[0]), [2, 5, 10, 9]);
  for (const malformed of [null, [], ["double", "plusThree"], ["double", "double", "double"], ["double", [], "minusOne"], [...solved[0], "double"]]) {
    assert.equal(evaluateBoardProposal("compile-club", malformed, context).correct, false);
  }
  assert.equal(runNumberProgram({ start: 7_000 }, ["double"]), null);
});

test("each published museum route rejects a wrong order even with the correct second stop", () => {
  const routes = [["fossil", "telescope", "painting"], ["telescope", "painting", "fossil"], ["painting", "fossil", "telescope"]];
  for (const route of routes) {
    const context = { route, evaluate: value => ({ correct: value === route[1] }) };
    const solved = permutations(route).filter(order => evaluateBoardProposal("museum-route", order, context).correct);
    assert.deepEqual(solved, [route]);
    assert.equal(evaluateBoardProposal("museum-route", [route[0], route[1], route[1]], context).correct, false);
  }
});
