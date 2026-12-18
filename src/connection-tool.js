import { circuitPorts, traceCircuit } from "./circuit.js";
import { getLocale } from "./i18n/index.js";
import "./connection.css";

const labels = {
  en: { board: "Circuit", source: "Transmitter", receiver: "Receiver", module: "Module", powered: "powered", idle: "offline",
    ports: ["north", "east", "south", "west"], status: "{active} of {total} receivers powered", submit: "Restore connection", result: "Network restored" },
  fr: { board: "Circuit", source: "Émetteur", receiver: "Récepteur", module: "Module", powered: "alimenté", idle: "hors ligne",
    ports: ["nord", "est", "sud", "ouest"], status: "{active} sur {total} récepteurs alimentés", submit: "Rétablir la connexion", result: "Réseau rétabli" },
  ja: { board: "回路", source: "送信機", receiver: "受信機", module: "モジュール", powered: "通電中", idle: "未接続",
    ports: ["上", "右", "下", "左"], status: "接続済み {active} / {total} 台", submit: "接続を復旧", result: "ネットワーク復旧" },
};

export function connectionTool(input, saved, config) {
  const turns = config.tiles.map((tile, index) => {
    if (!tile || tile.role) return 0;
    const savedTurn = saved?.turns?.[index];
    return Number.isInteger(savedTurn) && savedTurn >= 0 && savedTurn <= 3 ? savedTurn : tile.turns;
  });
  input.value = turns.join("");
  const panel = document.createElement("fieldset");
  panel.className = "circuit-panel";
  const legend = document.createElement("legend");
  const grid = document.createElement("div");
  grid.className = "circuit-grid";
  grid.style.setProperty("--columns", config.width);
  const status = document.createElement("p");
  status.className = "circuit-status";
  status.setAttribute("role", "status");
  panel.append(legend, grid, status);

  const controls = config.tiles.map((tile, index) => {
    const control = document.createElement(tile && !tile.role ? "button" : "div");
    control.className = "circuit-tile";
    grid.append(control);
    if (!tile) {
      control.classList.add("circuit-blocked");
      control.setAttribute("aria-hidden", "true");
      return null;
    }
    if (!tile.role) {
      control.type = "button";
      control.onclick = () => {
        turns[index] = (turns[index] + 1) % 4;
        input.value = turns.join("");
        input.dispatchEvent(new Event("input", { bubbles: true }));
        refresh();
      };
    } else {
      control.setAttribute("role", "img");
      control.classList.add("circuit-" + tile.role);
    }
    const hub = document.createElement("span");
    hub.setAttribute("aria-hidden", "true");
    hub.className = "circuit-hub";
    hub.textContent = tile.role === "source" ? "ϟ" : tile.role === "receiver" ? "◎" : "";
    const lines = [1, 2, 4, 8].map((port, direction) => {
      const line = document.createElement("span");
      line.className = "circuit-line port-" + direction;
      line.setAttribute("aria-hidden", "true");
      control.append(line);
      return { line, port };
    });
    control.append(hub);
    return { control, lines, tile };
  });

  function refresh() {
    const copy = labels[getLocale()];
    legend.textContent = copy.board;
    panel.disabled = input.readOnly;
    const { active } = traceCircuit(config, turns);
    let receivers = 0;
    let powered = 0;
    for (const [index, cell] of controls.entries()) {
      if (!cell) continue;
      const { tile, control, lines } = cell;
      const ports = circuitPorts(tile.mask, turns[index]);
      const live = active.has(index);
      control.dataset.powered = String(live);
      lines.forEach(({ line, port }) => { line.hidden = !(ports & port); });
      if (tile.role === "receiver") {
        receivers++;
        if (live) powered++;
      }
      const connected = copy.ports.filter((_, i) => ports & (1 << i)).join(", ");
      const coordinate = `${Math.floor(index / config.width) + 1}/${index % config.width + 1}`;
      control.setAttribute("aria-label", `${copy[tile.role ?? "module"]} ${coordinate} · ${connected} · ${live ? copy.powered : copy.idle}`);
    }
    status.textContent = copy.status.replace("{active}", powered).replace("{total}", receivers);
  }

  return {
    panel, refresh,
    state: () => ({ turns }),
    submitLabel: () => labels[getLocale()].submit,
    answerLabel: () => labels[getLocale()].result,
  };
}
