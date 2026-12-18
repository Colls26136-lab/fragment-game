import { strict as assert } from "node:assert";
import { test } from "node:test";
import { chronosEditions, evaluateChronos } from "./chronos.js";

function* permutations(ids) {
  if (!ids.length) yield [];
  for (const [index, id] of ids.entries()) {
    for (const suffix of permutations(ids.filter((_part, at) => at !== index))) {
      yield [id, ...suffix];
    }
  }
}

test("Chronos checks every permutation and accepts both valid expedition histories", () => {
  const expected = [
    ["power,signal,door,launch"],
    ["watch,beacon,trace,focus,dome,note"],
    ["tremor,camera,lamp,probe,echo,archive", "tremor,lamp,camera,probe,echo,archive"],
  ];
  for (const [index, edition] of chronosEditions.entries()) {
    const ids = edition.tool.events.map(event => event.id);
    const accepted = [];
    assert.equal(new Set(ids).size, ids.length);
    assert.equal(evaluateChronos(edition, ids.join(",")).correct, false);
    for (const order of permutations(ids)) {
      const sequence = order.join(",");
      const result = evaluateChronos(edition, sequence);
      if (result.correct) {
        accepted.push(sequence);
        assert.equal(result.explanations, edition.explanations);
      } else {
        assert.deepEqual(result, { correct: false });
      }
    }
    assert.deepEqual(accepted.sort(), expected[index]);
    for (const id of ["en", "fr", "ja"]) {
      assert.ok(edition.clues[id].length >= 3);
      assert.ok(edition.tool.title[id] && edition.tool.intro[id]);
      for (const event of edition.tool.events) assert.ok(event.name[id]);
    }
  }
});

test("Chronos rejects missing cards, duplicate IDs, unknown IDs and contradictory constraints", () => {
  const first = chronosEditions[0];
  for (const answer of ["power,signal,door", "power,signal,door,door", "power,signal,door,unknown"]) {
    assert.deepEqual(evaluateChronos(first, answer), { correct: false });
  }
  const cycle = { ...first, rules: [...first.rules, { earlier: "launch", later: "power" }] };
  assert.ok(Array.from(permutations(first.tool.events.map(({ id }) => id)))
    .every(order => !evaluateChronos(cycle, order.join(",")).correct));
});
