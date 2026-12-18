import { formatNumber, getLocale } from "./i18n/index.js";
import { opticalCell, traceOptics } from "../shared/optics.js";
import "./prism.css";

const labels = {
  en: {
    submit: "Activate the chamber", map: "Describe the grid", beam: "Source", crystal: "Crystal", shutter: "Shutter",
    mirror: "Turn the mirror", slash: "ascending diagonal /", backslash: "descending diagonal \\",
    loc: (row, column) => `row ${row}, column ${column}`,
    count: (lit, total) => `${lit} of ${total} crystals lit`,
    direction: { n: "up", e: "right", s: "down", w: "left" },
  },
  fr: {
    submit: "Activer la chambre", map: "Description de la grille", beam: "Source", crystal: "Cristal", shutter: "Volet",
    mirror: "Pivoter le miroir", slash: "diagonale montante /", backslash: "diagonale descendante \\",
    loc: (row, column) => `ligne ${row}, colonne ${column}`,
    count: (lit, total) => `${lit} / ${total} cristaux allumés`,
    direction: { n: "haut", e: "droite", s: "bas", w: "gauche" },
  },
  ja: {
    submit: "光学装置を起動", map: "マス目の配置", beam: "光源", crystal: "結晶", shutter: "遮光板",
    mirror: "鏡を回す", slash: "右上がり /", backslash: "右下がり \\",
    loc: (row, column) => `${row}行${column}列`,
    count: (lit, total) => `点灯した結晶 ${lit} / ${total}`,
    direction: { n: "上", e: "右", s: "下", w: "左" },
  },
};
const arrows = { n: "↑", e: "→", s: "↓", w: "←" };
const copy = () => labels[getLocale()];
export const prismSubmitLabel = () => copy().submit;

function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
}

function directionBetween(from, to) {
  if (from.x !== to.x) return from.x > to.x ? "w" : "e";
  return from.y > to.y ? "n" : "s";
}

export function prismTool(input, saved, board) {
  const savedOrientations = saved?.orientations;
  const validOrientations = Array.isArray(savedOrientations) && savedOrientations.length === board.mirrors.length
    && savedOrientations.every(value => value === 0 || value === 1);
  const orientations = validOrientations ? [...savedOrientations] : [...board.initial];
  input.value = orientations.join("");
  const panel = element("fieldset", "prism-panel");
  const name = element("legend", "");
  const meter = element("p", "prism-status");
  meter.setAttribute("role", "status");
  const tiles = element("div", "prism-grid");
  tiles.style.setProperty("--prism-columns", board.width);
  const details = element("details", "prism-description");
  const descriptionLabel = element("summary", "");
  const description = element("ul", "");
  details.append(descriptionLabel, description);
  panel.append(name, meter, tiles, details);

  const cells = new Map();
  const mirrors = new Map(board.mirrors.map((cell, index) => [opticalCell(cell), index]));
  const targets = new Set(board.targets.map(opticalCell));
  const obstacles = new Set(board.obstacles.map(opticalCell));
  const sources = new Map(board.sources.map(cell => [opticalCell(cell), cell.direction]));
  for (let y = 0; y < board.height; y++) {
    for (let x = 0; x < board.width; x++) {
      const key = opticalCell({ x, y });
      const cell = element("div", "prism-cell");
      const mirror = mirrors.get(key);
      if (mirror !== undefined) {
        const button = element("button", "prism-mirror");
        button.type = "button";
        button.onclick = () => {
          if (input.readOnly) return;
          orientations[mirror] = 1 - orientations[mirror];
          input.value = orientations.join("");
          input.dispatchEvent(new Event("input", { bubbles: true }));
          refresh();
        };
        cell.append(button);
      } else {
        cell.setAttribute("aria-hidden", "true");
        if (sources.has(key)) cell.append(element("span", "prism-source", arrows[sources.get(key)]));
        if (targets.has(key)) cell.append(element("span", "prism-crystal", "◇"));
        if (obstacles.has(key)) cell.append(element("span", "prism-obstacle", "▧"));
      }
      const beams = element("div", "prism-rays");
      beams.setAttribute("aria-hidden", "true");
      cell.append(beams);
      cells.set(key, { cell, beams, x, y });
      tiles.append(cell);
    }
  }

  let status;
  const location = ({ x, y }) => copy().loc(formatNumber(y + 1), formatNumber(x + 1));
  function refresh() {
    const text = copy();
    panel.disabled = input.readOnly;
    name.textContent = board.title[getLocale()];
    descriptionLabel.textContent = text.map;
    const { lit, paths } = traceOptics(board, orientations);
    status = text.count(formatNumber(lit.size), formatNumber(board.targets.length));
    if (meter.textContent !== status) meter.textContent = status;

    const segments = new Map();
    function connect(from, to) {
      const key = opticalCell(from);
      if (!segments.has(key)) segments.set(key, new Set());
      segments.get(key).add(directionBetween(from, to));
    }
    for (const { points } of paths) {
      for (let index = 1; index < points.length; index++) {
        connect(points[index - 1], points[index]);
        connect(points[index], points[index - 1]);
      }
    }

    for (const [key, { cell, beams, x, y }] of cells) {
      beams.replaceChildren(...Array.from(segments.get(key) ?? [], dir => element("span", "ray-" + dir)));
      if (targets.has(key)) {
        cell.classList.toggle("prism-lit", lit.has(key));
        cell.firstChild.textContent = lit.has(key) ? "◆" : "◇";
      }
      const mirror = mirrors.get(key);
      if (mirror !== undefined) {
        const control = cell.firstChild;
        control.dataset.orientation = orientations[mirror];
        const orientation = orientations[mirror] ? text.slash : text.backslash;
        control.setAttribute("aria-label", `${text.mirror} · ${location({ x, y })} · ${orientation}`);
      }
    }
    description.replaceChildren(
      ...board.sources.map(source => element("li", "", `${text.beam} ${arrows[source.direction]} · ${location(source)} · ${text.direction[source.direction]}`)),
      ...board.targets.map(tile => element("li", "", `${text.crystal} ${lit.has(opticalCell(tile)) ? "◆" : "◇"} · ${location(tile)}`)),
      ...board.obstacles.map(tile => element("li", "", `${text.shutter} ▧ · ${location(tile)}`)),
    );
  }
  return {
    panel, refresh,
    state: () => ({ orientations: [...orientations] }),
    answerLabel: () => status,
  };
}
