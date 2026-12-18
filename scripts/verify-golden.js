// Run against a local build and a disposable Chrome profile with remote debugging enabled.
import assert from "node:assert/strict";
import { setTimeout as pause } from "node:timers/promises";

const origin = process.env.FRAGMENT_TEST_ORIGIN ?? "http://127.0.0.1:3000";
const debuggerPort = Number(process.env.FRAGMENT_DEBUG_PORT ?? 9222);
const debuggingTab = process.env.FRAGMENT_DEBUG_TAB;
const pages = await (await fetch(`http://127.0.0.1:${debuggerPort}/json/list`)).json();
const page = pages.find(target => target.type === "page" && new URL(target.url).origin === origin &&
  (!debuggingTab || target.id === debuggingTab));
assert.ok(page, "Open the local game in a disposable Chrome debugging profile.");
const socket = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
const requests = new Map();
let sequence = 0;
socket.onmessage = ({ data }) => {
  const message = JSON.parse(data);
  const pending = requests.get(message.id);
  if (!pending) return;
  requests.delete(message.id);
  if (message.error) pending.reject(new Error(message.error.message));
  else pending.resolve(message.result);
};
function command(method, params = {}) {
  const id = ++sequence;
  return new Promise((resolve, reject) => {
    requests.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const response = await command("Runtime.evaluate", { expression, returnByValue: true });
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.exception?.description ?? expression);
  return response.result.value;
}
async function until(expression) {
  for (let attempt = 0; attempt < 100; attempt++) {
    if (await evaluate(expression)) return;
    await pause(100);
  }
  throw new Error("Timed out waiting for " + expression);
}
const click = selector => evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
const enter = value => evaluate(`{
  const input = document.querySelector("#solo-answer");
  input.value = ${JSON.stringify(value)};
  input.dispatchEvent(new Event("input", { bubbles: true }));
}`);

async function key(keyName, virtualCode, text) {
  for (const type of ["keyDown", "keyUp"]) {
    await command("Input.dispatchKeyEvent", {
      type, key: keyName, code: keyName, windowsVirtualKeyCode: virtualCode,
      text: type === "keyDown" ? text : undefined,
    });
  }
}
async function tabTo(selector) {
  for (let step = 0; step < 45; step++) {
    if (await evaluate(`document.activeElement.matches(${JSON.stringify(selector)})`)) return;
    await key("Tab", 9);
  }
  throw new Error("Keyboard could not reach " + selector);
}
const activate = () => key("Enter", 13, "\r");
async function accessibleNode(selector) {
  const { root } = await command("DOM.getDocument");
  const { nodeId } = await command("DOM.querySelector", { nodeId: root.nodeId, selector });
  const { nodes } = await command("Accessibility.getPartialAXTree", { nodeId, fetchRelatives: false });
  assert.equal(nodes[0].ignored, false, selector);
  return nodes[0];
}

async function checkLockAccessibility(lang) {
  const expected = { en: "Current digit: 6", fr: "Valeur actuelle : 6", ja: "現在の数字：6" };
  for (const selector of [".wheel button:first-of-type", ".wheel button:last-of-type"]) {
    const button = await accessibleNode(selector);
    assert.equal(button.description.value, expected[lang]);
  }
  const bookmark = await accessibleNode(".clue-mark");
  assert.equal(bookmark.description.value, await evaluate('document.querySelector(".fragment-list li p").textContent'));
  const answer = await accessibleNode("#solo-answer");
  assert.ok(answer.description.value.includes(await evaluate('document.querySelector("#solo-objective").textContent')));
}
async function keyboardJourney() {
  await tabTo(".practice-link");
  await activate();
  await tabTo(".practice-clues button");
  await activate();
  await key("Tab", 9);
  await activate();
  await tabTo(".practice-choices button");
  await activate();
  await until('document.activeElement.matches(".dialog-exit")');
  await activate();
  assert.ok(await evaluate('document.activeElement.matches(".practice-link")'));
  await tabTo("#featured-play");
  await activate();
  await tabTo("#begin-lock");
  await activate();
  await until('!!document.querySelector("#solo-answer")');
  await tabTo(".wheel button:first-of-type");
  await key("ArrowDown", 40);
  assert.equal(await evaluate('document.querySelector("#solo-answer").value'), "900");
  await key("ArrowUp", 38);
  assert.equal(await evaluate('document.querySelector("#solo-answer").value'), "000");
  await tabTo(".answer-form button[type=submit]");
  await activate();
  await until('!!document.querySelector(".answer-incorrect")');
  assert.ok(await evaluate('document.activeElement.matches(".answer-form button[type=submit]")'));
  const wheels = [".wheel:nth-of-type(1)", ".wheel:nth-of-type(2)", ".wheel:nth-of-type(3)"];
  for (const [wheel, turns, direction] of [[wheels[0], 4, "ArrowDown"], [wheels[1], 4, "ArrowUp"], [wheels[2], 3, "ArrowUp"]]) {
    await tabTo(wheel + " button");
    for (let i = 0; i < turns; i++) await key(direction, direction === "ArrowUp" ? 38 : 40);
  }
  assert.equal(await evaluate('document.querySelector("#solo-answer").value'), "643");
  assert.equal(await evaluate('document.querySelector(".lock-entry").open'), false);
  await tabTo(".answer-form button[type=submit]");
  await activate();
  await until('document.activeElement.matches(".mission-result")');
  await tabTo(".review-evidence");
  await activate();
  assert.equal(await evaluate('document.activeElement.getAttribute("aria-expanded")'), "true");
  await tabTo("#back-button");
  await activate();
  assert.ok(await evaluate('document.activeElement.matches(".cover-lab-lock button")'));
}

try {
  await until('document.querySelectorAll(".mission-card").length >= 6');
  if (await evaluate('!document.querySelector("#play-panel").hidden')) await click("#back-button");
  await click("#featured-play");
  await click("#begin-lock");
  await until('!!document.querySelector(".wheel")');
  assert.equal(await evaluate('document.querySelector(".lock-entry").open'), false);
  assert.equal(await evaluate('document.querySelector(".note-toggle").getAttribute("aria-expanded")'), "false");
  await click(".wheel button");
  await click(".lock-entry summary");
  assert.equal((await accessibleNode("#solo-answer")).value.value, "100");
  assert.equal((await accessibleNode(".lock-console [role=status]")).role.value, "status");
  assert.ok(await evaluate('document.querySelector(".lock-console [role=status]").textContent.includes("1 · 0 · 0")'));
  await click(".note-toggle");
  await click(".clue-mark");
  await enter("６４");
  await click(".topbar .wordmark");
  assert.equal(await evaluate('document.querySelector("#resume-game").hidden'), false);
  await click("#resume-game");
  assert.equal(await evaluate('document.querySelector("#solo-answer").value'), "６４");
  await command("Page.reload");
  await until('!!document.querySelector("#solo-answer")');
  assert.equal(await evaluate('document.querySelector("#solo-answer").value'), "６４");
  assert.equal(await evaluate('document.querySelector(".lock-entry").open'), true);
  assert.equal(await evaluate('document.querySelector(".note-toggle").getAttribute("aria-expanded")'), "true");
  assert.equal(await evaluate('document.querySelector(".clue-mark").ariaPressed'), "true");
  for (const theme of ["dark", "light"]) {
    await evaluate(`setFragmentAppearance("${theme}")`);
    for (const width of [320, 768, 1280]) {
      await command("Emulation.setDeviceMetricsOverride", { width, height: 850, deviceScaleFactor: 1, mobile: false });
      for (const lang of ["en", "fr", "ja"]) {
        await evaluate(`{
          const language = document.querySelector("#language-select");
          language.value = "${lang}";
          language.dispatchEvent(new Event("change"));
        }`);
        if (width === 768) await checkLockAccessibility(lang);
        assert.equal(await evaluate('getComputedStyle(document.querySelector("#home")).display'), "none");
        assert.ok(await evaluate("document.documentElement.scrollWidth <= innerWidth"), [theme, width, lang].join("/"));
        assert.equal(await evaluate('document.querySelector("#solo-answer").value'), "６４");
      }
    }
  }
  for (const [edition, answer] of ["６４３", "652", "814", "246"].entries()) {
    if (edition > 0) {
      await click(".mission-result .back-button");
      await until('!!document.querySelector(".wheel")');
    }
    await enter(answer);
    await click(".answer-form button[type=submit]");
    await until('!!document.querySelector(".mission-result")');
    const result = await accessibleNode(".mission-result");
    assert.equal(result.role.value, "region");
    assert.equal(result.name.value, await evaluate('document.querySelector("#solo-result-title").textContent'));
    await click(".review-evidence");
    assert.equal(await evaluate('document.querySelector(".workbench").hidden'), false);
  }
  await click("#back-button");
  await command("Emulation.setDeviceMetricsOverride", { width: 320, height: 800, deviceScaleFactor: 1, mobile: false });
  await evaluate('document.querySelector("#language-select").value = "fr"; document.querySelector("#language-select").dispatchEvent(new Event("change"))');
  assert.ok(await evaluate("document.documentElement.scrollWidth <= innerWidth"), "French phone catalog");
  await keyboardJourney();
  console.log("Passed localized Chrome accessibility-tree checks for wheels, clues, answer and result.");
  console.log("Passed keyboard-only practice, retry, solution, evidence and catalog return.");
  console.log("Passed draft recovery, 18 active-game configurations, four server-validated editions and evidence review.");
} finally {
  await command("Emulation.clearDeviceMetricsOverride");
  socket.close();
}
