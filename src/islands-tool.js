import { bridgeNetwork } from "./bridge-network.js";
import { getLocale } from "./i18n/index.js";
import "./islands.css";

const labels = {
  en: { map: "Archipelago", status: "{connected}/{total} islands connected · {remaining} credits left", routes: "Bridge routes", build: "Build", remove: "Remove", cost: "cost", submit: "Open the network", result: "Islands connected" },
  fr: { map: "Archipel", status: "{connected}/{total} îles reliées · {remaining} crédits restants", routes: "Liaisons à construire", build: "Construire", remove: "Retirer", cost: "coût", submit: "Ouvrir le réseau", result: "Îles reliées" },
  ja: { map: "島々の地図", status: "接続済み {connected}/{total} 島 · 残り {remaining}", routes: "架橋ルート", build: "建設", remove: "撤去", cost: "費用", submit: "ネットワークを開通", result: "全島接続" },
};
const symbol = index => String.fromCharCode(65 + index);
function make(tag, className) {
  const element = document.createElement(tag);
  element.className = className;
  return element;
}

export function islandsTool(input, saved, config) {
  const selected = new Set(saved?.selected?.filter(index => Number.isInteger(index) && config.routes[index]) ?? []);
  const panel = make("fieldset", "islands-panel");
  const legend = make("legend", "");
  const map = make("div", "islands-map");
  map.setAttribute("aria-hidden", "true");
  const status = make("p", "islands-status");
  status.setAttribute("role", "status");
  const actions = make("fieldset", "islands-actions");
  const title = make("legend", "");
  actions.append(title);
  panel.append(legend, map, status, actions);
  function updateAnswer() {
    input.value = config.routes.map((_, index) => selected.has(index) ? "1" : "0").join("");
  }
  updateAnswer();
  const bridges = config.routes.map(([start, end, cost], index) => {
    const [x0, y0] = config.islands[start];
    const [x1, y1] = config.islands[end];
    const line = make("div", "islands-bridge");
    // The board is 2:1. Express lengths in horizontal percentage units.
    const dx = x1 - x0;
    const dy = (y1 - y0) / 2;
    line.style.left = x0 + "%";
    line.style.top = y0 + "%";
    line.style.width = Math.hypot(dx, dy) + "%";
    line.style.rotate = Math.atan2(dy, dx) + "rad";
    map.append(line);
    const control = make("button", "islands-route");
    control.type = "button";
    const route = symbol(start) + "–" + symbol(end);
    control.textContent = route + " · " + cost;
    control.onclick = () => {
      if (!selected.delete(index)) {
        if (bridgeNetwork(config, selected).remaining < cost) return;
        selected.add(index);
      }
      updateAnswer();
      input.dispatchEvent(new Event("input", { bubbles: true }));
      refresh();
    };
    actions.append(control);
    return { control, line, route, cost };
  });
  const islands = config.islands.map(([x, y], index) => {
    const island = make("span", "islands-island");
    island.style.left = x + "%";
    island.style.top = y + "%";
    island.textContent = symbol(index);
    map.append(island);
    return island;
  });
  function refresh() {
    const copy = labels[getLocale()];
    const { remaining, connected } = bridgeNetwork(config, selected);
    panel.disabled = input.readOnly;
    legend.textContent = copy.map;
    title.textContent = copy.routes;
    status.textContent = copy.status.replace("{connected}", connected.size)
      .replace("{total}", islands.length).replace("{remaining}", remaining);
    islands.forEach((island, index) => { island.dataset.connected = String(connected.has(index)); });
    bridges.forEach(({ control, line, route, cost }, index) => {
      const built = selected.has(index);
      control.setAttribute("aria-pressed", String(built));
      control.setAttribute("aria-disabled", String(!built && cost > remaining));
      control.setAttribute("aria-label", `${copy[built ? "remove" : "build"]} ${route} · ${copy.cost} ${cost}`);
      line.dataset.built = String(built);
    });
  }
  return { panel, refresh, state: () => ({ selected: [...selected] }),
    submitLabel: () => labels[getLocale()].submit, answerLabel: () => labels[getLocale()].result };
}
