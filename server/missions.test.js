import test from "node:test";
import assert from "node:assert/strict";
import { getPublicMission, missions, normalizeAnswer } from "./missions.js";

test("public mission data never includes the answer", () => {
  for (const mission of missions) {
    assert.equal("answer" in getPublicMission(mission), false);
  }
});

test("public mission data never includes prompt, fragments or answer hints", () => {
  for (const mission of missions) {
    const publicMission = getPublicMission(mission);
    assert.equal("prompt" in publicMission, false);
    assert.equal("fragments" in publicMission, false);
    assert.equal("answerHint" in publicMission, false);
    assert.equal("localizations" in publicMission, false);
  }
});

test("answer normalization ignores surrounding and repeated whitespace and case", () => {
  assert.equal(normalizeAnswer("  Hello   WORLD "), "hello world");
});

test("answer normalization uses Unicode compatibility normalization", () => {
  assert.equal(normalizeAnswer("ＦＲＡＧＭＥＮＴ"), "fragment");
});

import { evaluateAnswer } from "./solutions.js";

test("all six puzzle solutions unlock explanations in each supported language", () => {
  const answers = ["３", "ＳＴＡＲ", "６４３", " français ", "１２", "望遠鏡"];
  const legacyMissions = missions.filter(mission => typeof mission.answer === "string");
  assert.equal(legacyMissions.length, answers.length);
  for (const [index, mission] of legacyMissions.entries()) {
    const result = evaluateAnswer(mission, normalizeAnswer(answers[index]));
    assert.equal(result.correct, true, mission.id);
    for (const lang of ["en", "fr", "ja"]) assert.ok(result.explanations[lang]);
    assert.deepEqual(evaluateAnswer(mission, "wrong"), { correct: false });
  }
});

test("language and museum puzzles accept equivalent answers across languages", () => {
  for (const [id, answers] of Object.entries({
    "lost-in-translation": ["French", "français", "フランス語"],
    "museum-route": ["telescope", "télescope", "望遠鏡"],
  })) {
    const mission = missions.find(m => m.id === id);
    for (const input of answers) assert.ok(evaluateAnswer(mission, normalizeAnswer(input)).correct);
  }
});

test("Lab Lock constraints admit exactly the stored combination", () => {
  const possible = [];
  for (let last = 0; last < 10; last++) {
    const first = last * 2;
    if (first < 10 && first + 4 + last === 13 && new Set([first, 4, last]).size === 3)
      possible.push(String(first) + "4" + last);
  }
  assert.deepEqual(possible, [missions.find(m => m.id === "lab-lock").answer]);
});

test("new internal mission fields stay out of the catalog by default", () => {
  const extended = { ...missions[0], internalNotes: "editor only" };
  assert.deepEqual(Object.keys(getPublicMission(extended)).sort(),
    ["category", "description", "difficulty", "id", "supportedPlayers", "title"]);
});

import { lockEdition } from "./lock.js";

test("every lock edition has the same unique solution in three localized clue sets", () => {
  const answers = new Set();
  for (const id of [0, 1, 2]) {
    const lock = lockEdition(id);
    for (const clues of Object.values(lock.clues)) {
      const [middle, factor, sum] = clues.map(text => Number(text.match(/(\d+)(?!.*\d)/)[1]));
      const matches = [];
      for (let first = 0; first <= 9; first++)
        for (let last = 0; last <= 9; last++)
          if (first === factor * last && first + middle + last === sum) matches.push(`${first}${middle}${last}`);
      assert.deepEqual(matches, [lock.answer]);
    }
    answers.add(lock.answer);
  }
  assert.equal(answers.size, 3);
  assert.equal(lockEdition(9), null);
});

test("the ticket needs both clues to distinguish its four printed pairs in each language", () => {
  const mission = missions.find(item => item.id === "lost-in-translation");
  for (const content of [mission, ...Object.values(mission.localizations)]) {
    const pairs = [...content.fragments[0].matchAll(/\b(salut|hallo|hola|ciao) \/ ([a-z]+)/g)];
    assert.equal(pairs.length, 4);
    assert.ok(pairs.filter(([, hi]) => hi.length === 5).length > 1);
    assert.ok(pairs.filter(([, , thanks]) => thanks.includes("r")).length > 1);
    assert.deepEqual(pairs.filter(([, hi, thanks]) => hi.length === 5 && thanks.includes("r")).map(m => m[1]), ["salut"]);
  }
});

import { editionCount, soloEdition } from "./variants.js";

test("published editions preserve stable IDs and provide all three languages", () => {
  for (const mission of missions) {
    assert.deepEqual(mission.supportedPlayers, [1]);
    const count = editionCount(mission.id);
    assert.ok(count >= 3, mission.id);
    for (let index = 0; index < count; index++) {
      const edition = soloEdition(mission, index);
      assert.equal(edition.contentVersion, 1);
      assert.equal(edition.variantId, mission.id + "-" + index);
      assert.deepEqual(edition.evaluate("wrong"), { correct: false });
      assert.deepEqual(edition.evaluateProposal(null), { correct: false });
      assert.deepEqual(Object.keys(edition.clues).sort(), ["en", "fr", "ja"]);
      for (const clues of Object.values(edition.clues)) assert.ok(Array.isArray(clues));
    }
    for (const invalid of [null, false, [], [1], -1, {}, 0.5, "00", 99]) assert.equal(soloEdition(mission, invalid), null);
  }
});

test("the fourth lock has a unique solution over all three-digit wheel positions", () => {
  const lock = lockEdition(3);
  const matches = [];
  for (let n = 0; n < 1000; n++) {
    const code = String(n).padStart(3, "0");
    const [a,b,c] = Array.from(code, Number);
    if (a + b + c === 12 && b === a + 2 && c === 3*a) matches.push(code);
  }
  assert.deepEqual(matches, [lock.answer]);
});

test("every intercepted group can be decoded using the supplied reference in each language", () => {
  const mission = missions.find(m => m.id === "signal-garden");
  for (const i of [1,2]) {
    const edition = soloEdition(mission, i);
    for (const clues of Object.values(edition.clues)) {
      const table = new Map(Array.from(clues[1].matchAll(/([A-Z]) ([.-]+)/g), m => [m[2], m[1]]));
      const decoded = edition.tool.transmission.split(" / ").map(group => table.get(group)).join("");
      assert.equal(decoded.length, 4);
      assert.equal(edition.evaluate(normalizeAnswer(decoded)).correct, true);
    }
  }
});

import { atlasCandidates, floorPlanEdition } from "./library.js";

test("the library records jointly identify one room on the published plan", () => {
  const rooms = floorPlanEdition.tool.rooms;
  assert.equal(new Set(rooms.map(room => room.id)).size, 4);
  assert.deepEqual(atlasCandidates(rooms).map(room => room.id), ["C"]);
});

test("ticket submissions identify two compatible words and their language", () => {
  const mission = missions.find(item => item.id === "lost-in-translation");
  const tickets = [["salut", "merci", "fr"], ["hallo", "danke", "de"], ["ciao", "grazie", "it"]];
  tickets.forEach((proposal, index) => {
    const edition = soloEdition(mission, index);
    assert.equal(edition.evaluateProposal(proposal).correct, true);
    assert.deepEqual(edition.evaluateProposal([proposal[0], "gracias", proposal[2]]), { correct: false });
    assert.deepEqual(edition.evaluateProposal([...proposal.slice(0,2), "es"]), { correct: false });
  });
});
