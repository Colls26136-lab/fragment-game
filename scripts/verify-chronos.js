// Run against a local build, with a disposable Chromium profile open on the game.
import assert from "node:assert/strict";
import { browserCheck } from "./browser-check.js";

const { command, evaluate, until, click, setLocale, dimensions, capture, key, open, close } = await browserCheck();
const answer = 'document.querySelector("#solo-answer").value';
async function arrange(expectedOrder) {
  for (const [position, id] of expectedOrder.split(",").entries()) {
    let slot = (await evaluate(answer)).split(",").indexOf(id);
    assert.ok(slot >= 0, `Missing event ${id}`);
    while (slot > position) {
      await click(`.chronos-slot:nth-child(${slot + 1}) [data-direction="earlier"]`);
      slot--;
    }
  }
  assert.equal(await evaluate(answer), expectedOrder);
}
try {
  await open("chronos");
  await setLocale("fr");
  await evaluate('setFragmentAppearance("dark")');
  await dimensions(1440, 960);
  await until('document.querySelectorAll(".chronos-slot").length === 4');
  assert.equal(await evaluate('getComputedStyle(document.querySelector("#solo-answer")).display'), "none");
  await capture("chronos-desktop-dark");
  await click('.chronos-form button[type="submit"]');
  await until('document.querySelector("#solo-feedback")?.classList.contains("answer-incorrect")');
  assert.equal(await evaluate('document.querySelectorAll(".chronos-slot").length'), 4);

  // Real keyboard activation of the accessible move control.
  await evaluate('document.querySelector(".chronos-slot:nth-child(3) [data-direction=earlier]").focus()');
  await key("Enter", 13, "\r");
  assert.equal(await evaluate(answer), "launch,power,door,signal");
  assert.ok(await evaluate('document.querySelector(".chronos-panel [role=status]").textContent.includes("2")'));

  // Drag-and-drop handler with browser-native drag events and transfer data.
  await evaluate(`(() => {
    const transfer = new DataTransfer();
    const drop = document.querySelector(".chronos-slot");
    const handle = document.querySelector(".chronos-slot:nth-child(2) .chronos-handle");
    handle.dispatchEvent(new DragEvent("dragstart", { bubbles: true, cancelable: true, dataTransfer: transfer }));
    drop.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: transfer }));
  })()`);
  assert.equal(await evaluate(answer), "power,launch,door,signal");

  await command("Page.reload");
  await until('document.querySelectorAll(".chronos-slot").length === 4');
  assert.equal(await evaluate(answer), "power,launch,door,signal");
  await setLocale("ja");
  await evaluate('setFragmentAppearance("light")');
  await dimensions(390, 850);
  await capture("chronos-mobile-light-ja");
  for (const [width, height] of [[320, 700], [390, 850], [844, 390], [1440, 960]]) {
    await dimensions(width, height);
    assert.ok(await evaluate("document.documentElement.scrollWidth <= innerWidth"), `Chronos ${width}×${height}`);
  }

  for (const [index, order] of [
    "power,signal,door,launch",
    "watch,beacon,trace,focus,dome,note",
    "tremor,lamp,camera,probe,echo,archive",
  ].entries()) {
    if (index) {
      await click(".mission-result .back-button");
      await until('document.querySelectorAll(".chronos-slot").length === 6');
      assert.equal(await evaluate('document.querySelector(".chronos-panel [role=status]").textContent'), "");
    }
    await arrange(order);
    await click('.chronos-form button[type="submit"]');
    await until('!!document.querySelector(".mission-result")');
    assert.ok(await evaluate('document.querySelector(".mission-result h3").textContent.includes(" → ")'));
    assert.ok(!(await evaluate('document.querySelector(".mission-result h3").textContent')).includes(order));
  }
  await click(".mission-result .back-button");
  await until('document.querySelectorAll(".chronos-slot").length === 4');
  console.log("Chronos passed three edition clears, incorrect answer, keyboard and drag reorder, draft recovery, localized result, responsive checks and replay loop.");
} finally {
  await close();
}
