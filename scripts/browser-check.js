import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { setTimeout as pause } from "node:timers/promises";

export async function browserCheck() {
  const origin = process.env.FRAGMENT_TEST_ORIGIN ?? "http://127.0.0.1:3000";
  const port = Number(process.env.FRAGMENT_DEBUG_PORT ?? 9222);
  const tabId = process.env.FRAGMENT_TEST_TAB;
  const captures = process.env.FRAGMENT_GAME_CAPTURES ?? process.env.FRAGMENT_CHRONOS_CAPTURES;
  const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const page = pages.find(target => target.type === "page" && new URL(target.url).origin === origin
    && (!tabId || target.id === tabId));
  assert.ok(page, "Open FRAGMENT in a disposable Chromium testing tab.");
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
  const setLocale = locale => evaluate(`(() => {
    const select = document.querySelector("#language-select");
    select.value = "${locale}";
    select.dispatchEvent(new Event("change"));
  })()`);
  const dimensions = (width, height) => command("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
  async function capture(name) {
    if (!captures) return;
    await mkdir(captures, { recursive: true });
    await evaluate("window.scrollTo(0, 0)");
    await pause(140);
    const { data } = await command("Page.captureScreenshot");
    await writeFile(`${captures}/${name}.png`, Buffer.from(data, "base64"));
  }
  async function key(name, code, text) {
    await command("Input.dispatchKeyEvent", { type: "keyDown", key: name, code: name, windowsVirtualKeyCode: code, text });
    await command("Input.dispatchKeyEvent", { type: "keyUp", key: name, code: name, windowsVirtualKeyCode: code });
  }
  async function open(mission) {
    await command("Network.enable");
    await command("Network.setCacheDisabled", { cacheDisabled: true });
    await command("Page.reload");
    const selector = `.cover-${mission} button`;
    await until(`!!document.querySelector(${JSON.stringify(selector)})`);
    if (await evaluate('!document.querySelector("#play-panel").hidden')) await click("#back-button");
    await click(selector);
  }
  async function close() {
    await command("Emulation.clearDeviceMetricsOverride");
    socket.close();
  }
  return { command, evaluate, until, click, setLocale, dimensions, capture, key, open, close };
}
