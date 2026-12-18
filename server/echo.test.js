import assert from "node:assert/strict";
import test from "node:test";
import { echoEditions, evaluateEcho } from "./echo.js";
import { pulsePlayer } from "../src/pulse-player.js";

test("Echo publishes three distinct, fully recoverable sequences", () => {
  const solutions = new Set();
  for (const [index, edition] of echoEditions.entries()) {
    const { pulses, beats, pads } = edition.tool;
    assert.equal(pulses.length, beats.length);
    assert.ok(beats.every(beat => beat === 1 || beat === 2));
    const recovered = pulses.map((pulse, position) => pulse ??
      pulses[position < 4 ? position + 4 : position - 4]);
    assert.ok(recovered.every(pulse => pads.includes(pulse)));
    const solution = recovered.join(",");
    for (const lang of ["en", "fr", "ja"]) {
      assert.equal(edition.clues[lang].length, 2);
      assert.ok(evaluateEcho(edition, solution).explanations[lang]);
    }
    const wrong = [...recovered];
    wrong[0] = pads.find(pad => pad !== wrong[0]);
    for (const invalid of ["", "unknown," + solution, solution.slice(2), wrong.join(","), null, recovered]) {
      assert.deepEqual(evaluateEcho(edition, invalid), { correct: false }, "edition " + index);
    }
    solutions.add(solution);
  }
  assert.equal(solutions.size, 3);
});

function fakeClock() {
  const pending = new Map();
  let nextId = 0;
  return {
    setTimeout(fn, duration) {
      const id = nextId++;
      pending.set(id, { fn, duration });
      return id;
    },
    clearTimeout: id => pending.delete(id),
    advance() {
      const [id, { fn, duration }] = pending.entries().next().value;
      pending.delete(id);
      fn();
      return duration;
    },
    pending: () => pending.size,
  };
}

test("pulse player follows beat lengths and releases its timer after completion", () => {
  const clock = fakeClock();
  const events = [];
  const player = pulsePlayer(index => events.push(index), () => events.push("finish"), clock);
  player.play([400, 800, 400]);
  assert.deepEqual(events, [0]);
  assert.deepEqual([clock.advance(), clock.advance(), clock.advance()], [400, 800, 400]);
  assert.deepEqual(events, [0, 1, 2, "finish"]);
  assert.equal(player.running(), false);
  assert.equal(clock.pending(), 0);
});

test("stopping and replaying cannot leave a previous recording active", () => {
  const clock = fakeClock();
  const events = [];
  const player = pulsePlayer(index => events.push(index), () => events.push("finish"), clock);
  player.play([400, 400]);
  player.stop();
  assert.equal(clock.pending(), 0);
  player.play([400, 400]);
  player.play([600]);
  assert.equal(clock.pending(), 1);
  assert.equal(clock.advance(), 600);
  assert.deepEqual(events, [0, 0, 0, "finish"]);
});
