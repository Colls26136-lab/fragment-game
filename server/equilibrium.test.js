import { strict as assert } from "node:assert";
import { test } from "node:test";
import { simulateCity } from "../shared/city.js";
import { equilibriumEditions, evaluateEquilibrium } from "./equilibrium.js";

test("all five introductory buildings meet their targets with the exact fixture budget", () => {
  const { tool } = equilibriumEditions[0];
  assert.deepEqual(simulateCity(tool, [1, 1, 1, 1, 1]), {
    values: { water: 3, energy: 3, education: 2, mobility: 2, environment: 2 },
    spent: 12, balance: 0, ready: 5, succeeds: true,
  });
  assert.equal(simulateCity(tool, [1, 1, 1, 0, 1]).ready, 4);
});

test("all acceptable plans are within budget and alternative plans are accepted", () => {
  const expected = [["11111"], ["00110110", "01100101", "10100011"], ["011001100", "101101001"]];
  for (const [index, edition] of equilibriumEditions.entries()) {
    const size = edition.tool.projects.length;
    assert.deepEqual(evaluateEquilibrium(edition, "0".repeat(size)), { correct: false });
    const accepted = Array.from({ length: 2 ** size }, (_, n) => n.toString(2).padStart(size, "0"))
      .filter(answer => evaluateEquilibrium(edition, answer).correct);
    assert.deepEqual(accepted, expected[index]);
    for (const locale of ["en", "fr", "ja"]) {
      assert.ok(edition.clues[locale].length >= 2);
      for (const answer of accepted) assert.ok(evaluateEquilibrium(edition, answer).explanations[locale]);
    }
  }
});

test("negative effects and budget overruns contribute to rejected results", () => {
  const hill = equilibriumEditions[2];
  assert.deepEqual(simulateCity(hill.tool, [1, 0, 0, 0, 1, 0, 0, 0, 0]).values,
    { water: 4, energy: -1, education: 0, mobility: 3, environment: -1 });
  const excess = simulateCity(hill.tool, Array(hill.tool.projects.length).fill(1));
  assert.equal(excess.ready, 5);
  assert.ok(excess.balance < 0);
  assert.equal(excess.succeeds, false);
  assert.deepEqual(evaluateEquilibrium(hill, "111111111"), { correct: false });
  for (const input of ["", "11111111", "1111111111", "11112x111", "11111 111"]) {
    assert.deepEqual(evaluateEquilibrium(hill, input), { correct: false });
  }
});
