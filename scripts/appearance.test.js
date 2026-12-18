import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const bootstrap = readFileSync(new URL("../public/appearance.js", import.meta.url), "utf8");

function openPage(stored, storageBlocked = false) {
  const root = { dataset: {} };
  const media = {
    matches: true,
    addEventListener(name, callback) {
      assert.equal(name, "change");
      this.update = callback;
    },
  };
  const window = {};
  const storage = {
    getItem() {
      if (storageBlocked) throw new Error("Storage blocked");
      return stored;
    },
    setItem(key, value) {
      if (storageBlocked) throw new Error("Storage blocked");
      assert.equal(key, "fragment.appearance");
      stored = value;
    },
  };
  runInNewContext(bootstrap, {
    window, localStorage: storage, matchMedia: () => media,
    document: { documentElement: root, querySelector: () => ({}) },
  });
  return { root, media, window, saved: () => stored };
}

test("explicit preferences take precedence and System follows future device changes", () => {
  const { root, media, window, saved } = openPage("light");
  assert.equal(root.dataset.theme, "light");
  window.setFragmentAppearance("system");
  assert.equal(root.dataset.theme, "dark");
  assert.equal(saved(), "system");
  media.matches = false;
  media.update();
  assert.equal(root.dataset.theme, "light");
  window.setFragmentAppearance("dark");
  media.update();
  assert.equal(root.dataset.theme, "dark");
});

test("invalid or inaccessible preferences still allow theme selection", () => {
  for (const blocked of [false, true]) {
    const { root, window } = openPage("unsupported", blocked);
    assert.equal(root.dataset.appearance, "system");
    window.setFragmentAppearance("light");
    assert.equal(root.dataset.theme, "light");
  }
});
