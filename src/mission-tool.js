import { t } from "./i18n/index.js";

export function signalTool(answer, saved, config) {
  const isRadio = Boolean(config?.transmission);
  const title = isRadio ? "receiver" : "tune";
  const panel = document.createElement("fieldset");
  panel.className = "mission-tool";
  const legend = document.createElement("legend");
  const dial = document.createElement("input");
  dial.type = "range";
  dial.min = isRadio ? "980" : "1";
  dial.max = isRadio ? "1000" : "26";
  dial.value = saved?.position ?? dial.min;
  const display = document.createElement("output");
  const reading = document.createElement("span");
  panel.append(legend, dial, display);
  if (isRadio) {
    display.className = "radio-message";
    reading.className = "frequency-reading";
    panel.append(reading);
  }
  const actions = [];
  function enter(value) {
    answer.value = value;
    answer.dispatchEvent(new Event("input", { bubbles: true }));
  }
  function action(key, callback) {
    const button = document.createElement("button");
    button.type = "button";
    button.onclick = callback;
    actions.push([button, key]);
    panel.append(button);
  }
  if (!isRadio) {
    action("append", () => {
      if (answer.value.length < 4) enter(answer.value + String.fromCharCode(64 + Number(dial.value)));
    });
    action("undo", () => enter(answer.value.slice(0, -1)));
  }
  function update() {
    if (isRadio) {
      reading.textContent = (Number(dial.value) / 10).toFixed(1) + " MHz";
      display.value = Number(dial.value) === config.frequencyTenths ? config.transmission : t("arcade.static");
    } else {
      display.value = dial.value + "  ·  " + String.fromCharCode(64 + Number(dial.value));
    }
    dial.setAttribute("aria-valuetext", isRadio ? reading.textContent : display.value);
  }
  dial.oninput = update;
  function refresh() {
    panel.disabled = answer.readOnly;
    legend.textContent = t("arcade." + title);
    dial.setAttribute("aria-label", legend.textContent);
    for (const [element, key] of actions) element.textContent = t("arcade." + key);
    update();
  }
  return { panel, state: () => ({ position: Number(dial.value) }), refresh };
}
