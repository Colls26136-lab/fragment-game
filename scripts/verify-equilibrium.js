// Run against FRAGMENT in a disposable Chromium profile.
import assert from "node:assert/strict";
import { browserCheck } from "./browser-check.js";

const { command, evaluate, until, click, setLocale, dimensions, capture, key, open, close } = await browserCheck();
const answer = 'document.querySelector("#solo-answer").value';
const submit = '.equilibrium-form button[type="submit"]';
const project = index => `.city-projects .city-project:nth-child(${index + 1})`;
async function choose(target) {
  for (const [index, bit] of Array.from(target).entries()) {
    if ((await evaluate(answer))[index] !== bit) await click(project(index));
  }
  assert.equal(await evaluate(answer), target);
}
try {
  await open("equilibrium");
  await until('document.querySelectorAll(".city-project").length === 5');
  await dimensions(1440, 960);
  await setLocale("fr");
  await evaluate('setFragmentAppearance("dark")');
  assert.equal(await evaluate('getComputedStyle(document.querySelector("#solo-answer")).display'), "none");
  assert.equal(await evaluate('document.querySelector(".city-balance").textContent'), "12 / 12");
  await click(submit);
  await until('document.querySelector("#solo-feedback")?.classList.contains("answer-incorrect")');

  await evaluate(`document.querySelector(${JSON.stringify(project(0))}).focus()`);
  await key("Enter", 13, "\r");
  assert.equal(await evaluate(answer), "10000");
  assert.ok(await evaluate('document.activeElement.matches(".city-project")'));
  assert.equal(await evaluate('document.querySelector(".city-balance").textContent'), "9 / 12");
  await key("Enter", 13, "\r");
  assert.equal(await evaluate(answer), "00000");
  assert.equal(await evaluate('document.querySelector(".city-balance").textContent'), "12 / 12");
  await click(project(1));
  await command("Page.reload");
  await until('document.querySelectorAll(".city-project").length === 5');
  assert.equal(await evaluate(answer), "01000");
  await choose("11111");
  assert.equal(await evaluate('document.querySelectorAll(".city-plot[data-built=true]").length'), 5);
  assert.equal(await evaluate('document.querySelectorAll(".city-metric[data-meets=true]").length'), 5);
  await capture("equilibrium-desktop-dark");
  await click(submit);
  await until('!!document.querySelector(".mission-result")');

  await click(".mission-result .back-button");
  await until('document.querySelectorAll(".city-project").length === 8');
  await setLocale("en");
  await choose("00100110");
  assert.equal(await evaluate(`document.querySelector(${JSON.stringify(project(7))}).ariaDisabled`), "true");
  await click(project(7));
  assert.equal(await evaluate(answer), "00100110");
  await click(project(5));
  await click(project(6));
  await choose("10100011");
  await click(submit);
  await until('!!document.querySelector(".mission-result")');

  await click(".mission-result .back-button");
  await until('document.querySelectorAll(".city-project").length === 9');
  await setLocale("ja");
  await evaluate('setFragmentAppearance("light")');
  await click(project(0));
  assert.equal(await evaluate('document.querySelector(".city-metric[data-sector=environment] dd").textContent'), "-1 / 2");
  await choose("101101001");
  assert.equal(await evaluate('document.querySelectorAll(".city-metric[data-meets=true]").length'), 5);
  for (const [width, height] of [[320, 700], [390, 960], [844, 390], [1440, 960]]) {
    await dimensions(width, height);
    assert.ok(await evaluate("document.documentElement.scrollWidth <= innerWidth"), `Equilibrium ${width}×${height}`);
  }
  await dimensions(390, 960);
  await capture("equilibrium-mobile-light-ja");
  await click(submit);
  await until('!!document.querySelector(".mission-result")');
  assert.ok(await evaluate('document.querySelector(".mission-result h3").textContent.includes("5 / 5")'));
  console.log("Equilibrium passed three edition clears, keyboard build/remove, budget limit, refund, draft recovery, alternate city plans, negative trade-off, localized results and responsive checks.");
} finally {
  await close();
}
