import { t } from "./i18n/index.js";

function make(tag, className = "") {
  const node = document.createElement(tag);
  node.className = className;
  return node;
}

export function libraryPlan(input, saved, rooms) {
  const eliminated = new Set(saved?.eliminated?.filter(id => rooms.some(room => room.id === id)) ?? []);
  const panel = make("fieldset", "library-plan");
  const legend = make("legend");
  panel.append(legend);
  const tools = make("div", "plan-tools");
  const elimination = make("button");
  elimination.type = "button";
  tools.append(elimination);
  panel.append(tools);
  const map = make("div", "plan-map");
  panel.append(map);
  const wings = ["west", "east"];
  const titles = wings.map(() => make("span"));
  map.append(make("span"), ...titles);
  const controls = [];
  let rulingOut = false;

  function choose(id) {
    if (rulingOut) {
      if (!eliminated.delete(id)) {
        eliminated.add(id);
        if (input.value === id) input.value = "";
      }
    } else if (!eliminated.has(id)) {
      input.value = id;
    }
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }

  const levels = [];
  for (const floor of [3, 2, 1]) {
    const level = make("span", "plan-level");
    levels.push([level, floor]);
    map.append(level);
    for (const wing of wings) {
      const room = rooms.find(room => room.floor === floor && room.wing === wing);
      if (!room) {
        const empty = make("span", "plan-empty");
        empty.setAttribute("aria-hidden", "true");
        map.append(empty);
        continue;
      }
      const control = make("button", "plan-room");
      control.type = "button";
      control.onclick = () => choose(room.id);
      controls.push([control, room.id]);
      map.append(control);
    }
  }

  function refresh() {
    panel.disabled = input.readOnly;
    legend.textContent = t("library.plan");
    elimination.textContent = t("library.ruleOut");
    elimination.setAttribute("aria-pressed", String(rulingOut));
    titles.forEach((title, index) => { title.textContent = t("library." + wings[index]); });
    levels.forEach(([label, floor]) => { label.textContent = t("library.floor", { floor }); });
    for (const [control, id] of controls) {
      const crossed = eliminated.has(id);
      const selected = input.value === id;
      const label = t("library.room", { id });
      control.dataset.eliminated = String(crossed);
      control.setAttribute("aria-pressed", String(rulingOut ? crossed : selected));
      control.setAttribute("aria-label", crossed ? label + " · " + t("library.eliminated") : label);
      control.setAttribute("aria-disabled", String(crossed && !rulingOut));
      control.textContent = (crossed ? "× " : selected ? "✓ " : "") + label;
    }
  }
  elimination.onclick = () => {
    rulingOut = !rulingOut;
    refresh();
  };
  input.addEventListener("input", refresh);
  return { panel, state: () => ({ eliminated: [...eliminated] }), refresh };
}
