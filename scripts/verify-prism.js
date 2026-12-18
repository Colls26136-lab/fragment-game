// Run against FRAGMENT in a disposable Chromium profile.
import assert from "node:assert/strict";
import { browserCheck } from "./browser-check.js";

const { command, evaluate, until, click, setLocale, dimensions, capture, key, open, close } = await browserCheck();
const answer = 'document.querySelector("#solo-answer").value';
const pending = '.prism-form button[type="submit"]';
try {
  await open("prism");
  await until('document.querySelectorAll(".prism-mirror").length === 2');
  await setLocale("fr");
  await evaluate('setFragmentAppearance("dark")');
  await dimensions(1440, 960);
  assert.equal(await evaluate('getComputedStyle(document.querySelector("#solo-answer")).display'), "none");
  await click(pending);
  await until('document.querySelector("#solo-feedback")?.classList.contains("answer-incorrect")');
  assert.equal(await evaluate('document.querySelectorAll(".prism-lit").length'), 0);

  await evaluate('document.querySelector(".prism-mirror").focus()');
  await key("Enter", 13, "\r");
  assert.equal(await evaluate(answer), "01");
  assert.ok(await evaluate('document.activeElement.matches(".prism-mirror")'));

  await command("Page.reload");
  await until('document.querySelectorAll(".prism-mirror").length === 2');
  assert.equal(await evaluate(answer), "01");
  await click(".prism-cell:nth-child(13) .prism-mirror");
  assert.equal(await evaluate(answer), "11");
  assert.equal(await evaluate('document.querySelectorAll(".prism-lit").length'), 1);
  await capture("prism-desktop-dark");
  await click(pending);
  await until('!!document.querySelector(".mission-result")');

  for (const [iteration, target] of ["10011", "0000"].entries()) {
    await click(".mission-result .back-button");
    await until(`document.querySelectorAll(".prism-mirror").length === ${target.length}`);
    await setLocale(iteration ? "ja" : "en");
    await evaluate('setFragmentAppearance("light")');
    // The grid is rendered row-major, while the server's mirror array follows the intended ray paths.
    const indexInBoard = iteration ? [3, 0, 2, 1] : [3, 2, 1, 0, 4];
    for (const [position, index] of indexInBoard.entries()) {
      if ((await evaluate(answer))[index] === target[index]) continue;
      await evaluate(`document.querySelectorAll(".prism-mirror")[${position}].click()`);
    }
    assert.equal(await evaluate(answer), target);
    for (const [width, height] of [[320, 700], [390, 850], [844, 390], [1440, 960]]) {
      await dimensions(width, height);
      assert.ok(await evaluate("document.documentElement.scrollWidth <= innerWidth"), `Prism ${width}×${height}`);
    }
    if (iteration) {
      assert.equal(await evaluate('document.querySelectorAll(".prism-lit").length'), 2);
      await dimensions(390, 850);
      await capture("prism-mobile-light-ja");
    }
    await click(pending);
    await until('!!document.querySelector(".mission-result")');
    assert.ok(await evaluate('document.querySelector(".mission-result h3").textContent.includes(" / ") || document.querySelector(".mission-result h3").textContent.includes(" of ")'));
  }
  console.log("Prism passed three edition clears, incorrect answer, key activation, draft recovery, alternate mirror configuration, responsive checks and localized results.");
} finally {
  await close();
}
