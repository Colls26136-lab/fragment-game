import test from "node:test";
import assert from "node:assert/strict";
import { evaluateImpostor, impostorEditions } from "./impostor.js";

test("each published investigation accepts only findings backed by evidence", () => {
  const expected = [["elio:contact", "elio:sensor"], ["nia:display"], ["ada:inventory,scan"]];
  for (const [index, edition] of impostorEditions.entries()) {
    const records = edition.tool.records.map(record => record.id);
    const sets = edition.tool.count === 1
      ? records.map(record => [record])
      : records.flatMap((first, i) => records.slice(i + 1).map(second => [first, second]));
    const solved = edition.tool.statements.flatMap(statement => sets
      .filter(records => evaluateImpostor(edition, { statement: statement.id, records }).correct)
      .map(records => statement.id + ":" + records.slice().sort().join(",")));
    assert.deepEqual(solved.sort(), expected[index]);
  }
});

test("two records are needed to identify the glass model and its scanned location", () => {
  const edition = impostorEditions[2];
  for (const records of [["scan"], ["inventory"], ["scan", "scan"], ["inventory", "packing"], ["scan", "packing"], ["scan", {}]]) {
    assert.deepEqual(evaluateImpostor(edition, { statement: "ada", records }), { correct: false });
  }
  assert.deepEqual(evaluateImpostor(edition, null), { correct: false });
  const forward = evaluateImpostor(edition, { statement: "ada", records: ["inventory", "scan"] });
  assert.deepEqual(evaluateImpostor(edition, { statement: "ada", records: ["scan", "inventory"] }), forward);
  assert.ok(forward.correct);
  assert.ok(forward.explanations.fr);
  assert.ok(forward.explanations.ja);
});

test("public dossiers omit canonical facts and explanations", () => {
  for (const { tool } of impostorEditions) {
    assert.deepEqual(Object.keys(tool).sort(), ["count", "intro", "records", "statements", "title"]);
    for (const record of [...tool.statements, ...tool.records]) {
      assert.deepEqual(Object.keys(record).sort(), ["id", "text", "title"]);
      for (const lang of ["en", "fr", "ja"]) {
        assert.ok(record.title[lang]);
        assert.ok(record.text[lang]);
      }
    }
  }
});
