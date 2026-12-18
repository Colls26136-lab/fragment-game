// Use a disposable Chromium profile on a local preview of the current build.
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { setTimeout as pause } from "node:timers/promises";

const origin = process.env.FRAGMENT_TEST_ORIGIN ?? "http://127.0.0.1:4377";
const port = Number(process.env.FRAGMENT_DEBUG_PORT ?? 9377);
const debuggerUrl = `http://127.0.0.1:${port}`;
const page = await (await fetch(debuggerUrl + "/json/new?" + origin + "/#masterplan-qa", { method: "PUT" })).json();
const socket = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
let sequence = 0;
const pending = new Map();
socket.onmessage = ({ data }) => {
  const reply = JSON.parse(data);
  const call = pending.get(reply.id);
  if (!call) return;
  pending.delete(reply.id);
  if (reply.error) call.reject(new Error(reply.error.message));
  else call.resolve(reply.result);
};
function command(method, params = {}) {
  const id = ++sequence;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const output = await command("Runtime.evaluate", { expression, returnByValue: true });
  if (output.exceptionDetails) throw new Error(output.exceptionDetails.exception?.description);
  return output.result.value;
}
async function until(expression) {
  for (let i = 0; i < 80; i++) {
    if (await evaluate(expression)) return;
    await pause(100);
  }
  throw new Error("Timed out waiting for " + expression);
}
const click = selector => evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
const metrics = (width, height) => command("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
const language = lang => evaluate(`{
  const select = document.querySelector("#language-select");
  select.value = "${lang}";
  select.dispatchEvent(new Event("change"));
}`);
const enter = answer => evaluate(`{
  const input = document.querySelector("#solo-answer");
  input.value = ${JSON.stringify(answer)};
  input.dispatchEvent(new Event("input", { bubbles: true }));
}`);
async function screen(name) {
  if (!process.env.FRAGMENT_CAPTURE) return;
  await fs.mkdir("docs/masterplan", { recursive: true });
  await evaluate("scrollTo({ top: 0, behavior: 'instant' })");
  await pause(100);
  const { data } = await command("Page.captureScreenshot", { format: "png" });
  await fs.writeFile(`docs/masterplan/${name}.png`, Buffer.from(data, "base64"));
}
async function open(id, selector) {
  await click(`.cover-${id} button`);
  await until(`!!document.querySelector(${JSON.stringify(selector)})`);
}
async function submit(correct) {
  await click(".answer-form button[type=submit]");
  await until(correct ? '!!document.querySelector(".mission-result")' : '!!document.querySelector(".answer-incorrect")');
}
async function replay(selector) {
  await click(".mission-result .back-button");
  await until(`!!document.querySelector(${JSON.stringify(selector)})`);
}

try {
  await until('!!document.querySelector(".cover-connection-lost")');
  await language("fr");
  await metrics(1280, 800);
  await evaluate("setFragmentAppearance('dark')");
  await open("midnight-library", ".shelf-rack");
  for (const [index, shelf] of [3, 4, 1].entries()) {
    if (index) await replay(".shelf-rack");
    await click(`.shelf-rack [data-number="${shelf}"]`);
    await submit(true);
  }
  await replay(".library-plan");
  await click(".plan-tools button");
  await click(".plan-room:nth-of-type(1)");
  assert.equal(await evaluate('document.querySelectorAll(".plan-room[data-eliminated=true]").length'), 1);
  await command("Page.reload", { ignoreCache: true });
  await until('!!document.querySelector(".library-plan")');
  assert.equal(await evaluate('document.querySelectorAll(".plan-room[data-eliminated=true]").length'), 1);
  await screen("bibliotheque-plan-fr");
  const candidate = await evaluate(`[...document.querySelectorAll(".plan-room")].find(button => button.textContent.includes("Salle C")).dataset.eliminated`);
  assert.equal(candidate, "false");
  await evaluate(`[...document.querySelectorAll(".plan-room")].find(button => button.textContent.includes("Salle C")).click()`);
  await submit(true);
  await click("#back-button");

  await open("lost-in-translation", ".ticket-board");
  await metrics(390, 844);
  await evaluate("setFragmentAppearance('light')");
  await screen("billet-mobile-fr");
  for (const [index, [one, two, lang]] of [["salut","merci","Français"],["hallo","danke","Allemand"],["ciao","grazie","Italien"]].entries()) {
    if (index) await replay(".ticket-board");
    const pressWord = text => evaluate(`[...document.querySelectorAll(".ticket-board button")].find(button => button.textContent === ${JSON.stringify(text)}).click()`);
    await pressWord(one);
    await pressWord(index === 0 ? "gracias" : two);
    await pressWord(lang);
    if (index === 0) {
      await submit(false);
      await pressWord(two);
    }
    await submit(true);
  }
  await click("#back-button");

  await open("signal-garden", ".mission-tool");
  await enter("star");
  await submit(true);
  for (const [pos, expected, answer] of [[985,"-. / --- / .-. / -..","nord"], [992,".-. / --- / ... / .","rose"]]) {
    await replay(".radio-message");
    const tune = value => evaluate(`{
      const dial = document.querySelector(".mission-tool input[type=range]");
      dial.value = "${value}";
      dial.dispatchEvent(new Event("input", { bubbles: true }));
    }`);
    await tune(pos - 1);
    assert.notEqual(await evaluate('document.querySelector(".radio-message").value'), expected);
    await tune(pos);
    assert.equal(await evaluate('document.querySelector(".radio-message").value'), expected);
    if (pos === 985) await screen("radio-mobile-fr");
    await enter(answer);
    await submit(true);
  }
  await click("#back-button");

  await open("connection-lost", ".circuit-grid");
  await submit(false);
  for (const [index, code] of ["020000000", "001001000000", "0000002000000000"].entries()) {
    if (index) await replay(".circuit-grid");
    for (const width of [320, 390, 768, 1440]) {
      await metrics(width, 800);
      for (const lang of ["en", "fr", "ja"]) {
        await language(lang);
        for (const theme of ["light", "dark"]) {
          await evaluate(`setFragmentAppearance("${theme}")`);
          assert.ok(await evaluate("document.documentElement.scrollWidth <= innerWidth"));
        }
      }
    }
    if (index === 2) {
      await language("fr");
      await screen("connexion-desktop-fr");
    }
    await evaluate(`[...document.querySelector(".circuit-grid").children].forEach((button, i) => {
      if (button.tagName !== "BUTTON") return;
      const current = Number(document.querySelector("#solo-answer").value[i]);
      const target = Number("${code}"[i]);
      const rotations = (target - current + 4) % 4;
      for (let step = 0; step < rotations; step++) button.click();
    })`);
    assert.match(await evaluate('document.querySelector(".circuit-status").textContent'), /[1-3]/);
    await submit(true);
  }
  await click("#back-button");

  await open("islands", ".islands-map");
  await metrics(360, 850);
  await language("fr");
  await evaluate("setFragmentAppearance('light')");
  await click(".islands-route:nth-of-type(1)");
  assert.match(await evaluate('document.querySelector(".islands-status").textContent'), /4 crédits/);
  await click(".islands-route:nth-of-type(1)");
  assert.match(await evaluate('document.querySelector(".islands-status").textContent'), /6 crédits/);
  await submit(false);
  for (const [edition, code] of ["101010", "0101011", "011101001"].entries()) {
    if (edition) await replay(".islands-map");
    await evaluate(`[...document.querySelectorAll(".islands-route")].forEach((button, index) => {
      if ("${code}"[index] === "1") button.click();
    })`);
    assert.ok(await evaluate("document.documentElement.scrollWidth <= innerWidth"));
    if (edition === 2) await screen("iles-mobile-fr");
    await submit(true);
  }

  const catalog = await (await fetch(origin + "/api/missions")).json();
  for (const mission of catalog.missions) {
    for (let edition = 0; edition < mission.editionCount; edition++) {
      const response = await fetch(`${origin}/api/missions/${mission.id}/solo?translations=1&edition=${edition}`);
      assert.ok(response.ok);
      const payload = await response.json();
      assert.equal(payload.variantId, `${mission.id}-${edition}`);
      assert.match(String(payload.contentVersion), /^[1-9]/);
      assert.deepEqual(Object.keys(payload.translations), ["en","fr","ja"]);
      assert.ok(!Object.keys(payload).some(key => ["solution","answer","explanations","rules"].includes(key)));
    }
  }
  console.log("Passed library, ticket, radio, circuit and island editions, draft recovery, 72 circuit layouts and all published edition payloads.");

  if (process.env.FRAGMENT_CHECK_ALL_LAYOUTS) {
    await click("#back-button");
    const widths = [320, 360, 390, 430, 768, 1024, 1440, 1920];
    for (const { id } of catalog.missions) {
      await click(`.cover-${id} button`);
      if (id === "lab-lock") await click("#begin-lock");
      await until('!!document.querySelector(".gameboard")');
      await until('document.querySelector(".board-heading img")?.naturalWidth > 0');
      for (const width of widths) {
        await metrics(width, width >= 768 ? 560 : 760);
        for (const lang of ["en", "fr", "ja"]) {
          await language(lang);
          for (const theme of ["light", "dark"]) {
            await evaluate(`setFragmentAppearance("${theme}")`);
            const fits = await evaluate(`{
              const primary = document.querySelector('.answer-form button[type=submit]').getBoundingClientRect();
              document.documentElement.scrollWidth <= innerWidth &&
                primary.left >= 0 && primary.right <= innerWidth && primary.height > 0
            }`);
            assert.ok(fits, `${id}/${width}/${lang}/${theme}`);
          }
        }
      }
      await metrics(844, 390);
      assert.ok(await evaluate("document.documentElement.scrollWidth <= innerWidth"), `${id}/landscape`);
      await click("#back-button");
    }
    await evaluate('document.querySelector(".wordmark").click()');
    await metrics(1440, 2200);
    await language("fr");
    await evaluate("setFragmentAppearance('dark')");
    await until('[...document.querySelectorAll(".cover-art")].every(image => image.naturalWidth > 0)');
    await screen("catalogue-fr");
    console.log(`Passed ${catalog.missions.length * widths.length * 3 * 2} first-edition layouts and ${catalog.missions.length} landscape checks.`);
  }
} finally {
  socket.close();
  await fetch(debuggerUrl + "/json/close/" + page.id).catch(() => {});
}
