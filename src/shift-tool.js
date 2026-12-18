import { getLocale } from "./i18n/index.js";
import { inspectAssembly, matchesSilhouette, placeCells, rotatePiece } from "./shift-grid.js";
import "./shift.css";

const labels = {
  en: {
    assembly: "Assembly tray", pieces: "Pieces", rotate: "Rotate 90°", undo: "Undo", reset: "Clear tray",
    submit: "Verify the assembly", complete: "Silhouette reconstructed", invalid: "This placement goes outside the silhouette or overlaps a piece.",
    placed: id => `Piece ${id} placed.`, current: (id, degrees) => `Piece ${id} · ${degrees}°`, undoDone: "Previous placement restored.",
    resetDone: "Tray cleared.", target: "target", outside: "outside silhouette",
    covered: id => `piece ${id}`, seat: (row, column, state) => `Row ${row}, column ${column}: ${state}`,
    ready: "The silhouette is full. Verify the assembly to continue.",
    help: "Choose a piece, rotate it and select a cell to place it. The outline forecasts its footprint.",
  },
  fr: {
    assembly: "Plateau d’assemblage", pieces: "Pièces", rotate: "Pivoter de 90°", undo: "Annuler", reset: "Vider le plateau",
    submit: "Vérifier l’assemblage", complete: "Silhouette reconstituée", invalid: "La pièce sort de la silhouette ou en recouvre une autre.",
    placed: id => `Pièce ${id} posée.`, current: (id, degrees) => `Pièce ${id} · ${degrees}°`, undoDone: "Placement précédent rétabli.",
    resetDone: "Plateau vidé.", target: "silhouette", outside: "hors silhouette",
    covered: id => `pièce ${id}`, seat: (row, column, state) => `Ligne ${row}, colonne ${column} : ${state}`,
    ready: "La silhouette est remplie. Vérifiez l’assemblage pour continuer.",
    help: "Choisissez une pièce, faites-la pivoter, puis sélectionnez une case. Le contour indique où elle se posera.",
  },
  ja: {
    assembly: "組み立てトレイ", pieces: "ピース", rotate: "90°回転", undo: "元に戻す", reset: "すべて外す",
    submit: "組み立てを確認", complete: "輪郭が完成", invalid: "ピースが輪郭からはみ出しているか、別のピースと重なっています。",
    placed: id => `ピース${id}を配置しました。`, current: (id, degrees) => `ピース${id}・${degrees}°`, undoDone: "前の配置に戻しました。",
    resetDone: "ピースをすべて外しました。", target: "輪郭の内側", outside: "輪郭の外側",
    covered: id => `ピース${id}`, seat: (row, column, state) => `${row}行${column}列、${state}`,
    ready: "輪郭が埋まりました。組み立てを確認してください。",
    help: "ピースを選び、回転させ、置きたいマスを選んでください。枠線が配置する位置を示します。",
  },
};
const copy = () => labels[getLocale()];
export const shiftSubmitLabel = () => copy().submit;

function element(tag, className, text = "") {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.textContent = text;
  return node;
}

export function shiftTool(input, saved, tool) {
  let placements = inspectAssembly(tool, saved?.placements) ? saved.placements.map(position => ({ ...position })) : [];
  const memories = Array.isArray(saved?.memories) ? saved.memories.slice(-24).filter(order => inspectAssembly(tool, order)) : [];
  const pieceFor = id => tool.pieces.find(piece => piece.id === id);
  let selected = pieceFor(saved?.selected) ? saved.selected : tool.pieces[0].id;
  let rotation = [0, 1, 2, 3].includes(saved?.rotation) ? saved.rotation : 0;
  let anchor = [0, 0];
  let showingPreview = false;
  let message = "";
  let namedPiece = "";
  const rows = tool.target.length;
  const columns = tool.target[0].length;

  const panel = element("fieldset", "shift-panel");
  const legend = element("legend", "");
  const title = element("strong", "shift-edition");
  const instructions = element("p", "shift-help");
  instructions.id = "shift-help";
  const stage = element("div", "shift-stage");
  panel.append(legend, title, instructions, stage);

  const board = element("div", "shift-grid");
  board.setAttribute("role", "group");
  board.setAttribute("aria-describedby", instructions.id);
  board.style.setProperty("--shift-columns", columns);
  const cells = tool.target.flatMap((line, row) => [...line].map((value, column) => {
    const cell = element("button", "shift-cell");
    cell.type = "button";
    cell.dataset.cell = `${row},${column}`;
    cell.dataset.target = String(value === "#");
    cell.onpointerenter = () => preview(row, column);
    cell.onfocus = () => preview(row, column);
    cell.onclick = () => place(row, column);
    cell.onkeydown = event => {
      const movement = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[event.key];
      if (!movement) return;
      event.preventDefault();
      const next = board.querySelector(`[data-cell="${row + movement[0]},${column + movement[1]}"]`);
      next?.focus();
    };
    board.append(cell);
    return { cell, row, column };
  }));
  board.onpointerleave = () => {
    if (!board.contains(document.activeElement)) showingPreview = false;
    paint();
  };
  board.onfocusout = event => {
    if (board.contains(event.relatedTarget)) return;
    showingPreview = false;
    paint();
  };
  const controls = element("div", "shift-controls");
  const tray = element("div", "shift-pieces");
  tray.setAttribute("role", "group");
  controls.append(tray);
  const cards = tool.pieces.map(({ id, cells }) => {
    const button = element("button", "shift-piece");
    button.type = "button";
    button.dataset.piece = id;
    const preview = element("span", "shift-piece-icon");
    preview.setAttribute("aria-hidden", "true");
    const tag = element("strong", "shift-piece-id", id);
    button.append(preview, tag);
    button.onclick = () => {
      if (input.readOnly) return;
      if (selected !== id) {
        selected = id;
        rotation = placements.find(item => item.id === id)?.rotation ?? 0;
      }
      message = "";
      sync();
    };
    tray.append(button);
    return { id, cells, button, preview };
  });
  const actions = element("div", "shift-actions");
  const rotate = element("button", "shift-rotate");
  const undo = element("button", "");
  const reset = element("button", "");
  for (const button of [rotate, undo, reset]) button.type = "button";
  rotate.onclick = () => {
    rotation = (rotation + 1) % 4;
    message = "";
    sync();
  };
  undo.onclick = () => {
    if (!memories.length) return;
    placements = memories.pop();
    message = "undoDone";
    sync();
    if (undo.disabled) rotate.focus();
  };
  reset.onclick = () => {
    rememberPlacement();
    placements = [];
    message = "resetDone";
    sync();
    rotate.focus();
  };
  actions.append(rotate, undo, reset);
  controls.append(actions);
  stage.append(controls, board);
  const status = element("p", "shift-status");
  status.setAttribute("role", "status");
  panel.append(status);

  function rememberPlacement() {
    memories.push(placements);
    if (memories.length > 24) memories.shift();
  }
  function preview(row, column) {
    anchor = [row, column];
    showingPreview = true;
    paint();
  }
  function place(row, column) {
    if (input.readOnly) return;
    const next = [...placements.filter(item => item.id !== selected), { id: selected, row, column, rotation }];
    if (!inspectAssembly(tool, next)) {
      message = "invalid";
      refresh();
      return;
    }
    if (placements.some(item => item.id === selected && item.row === row && item.column === column && item.rotation === rotation)) return;
    rememberPlacement();
    placements = next;
    namedPiece = selected;
    const unused = tool.pieces.find(piece => !placements.some(item => item.id === piece.id));
    if (unused) {
      selected = unused.id;
      rotation = 0;
    }
    message = matchesSilhouette(tool, placements) ? "ready" : "placed";
    sync();
  }
  function paint() {
    const filled = inspectAssembly(tool, placements);
    const [row, column] = anchor;
    const ghost = { id: selected, rotation, row, column };
    const previewCells = showingPreview && !input.readOnly ? placeCells(tool, ghost) : [];
    const legal = !previewCells.length || Boolean(inspectAssembly(tool, [...placements.filter(item => item.id !== selected), ghost]));
    for (const { cell, row, column } of cells) {
      const id = filled.get(`${row},${column}`);
      const state = id ? copy().covered(id) : cell.dataset.target === "true" ? copy().target : copy().outside;
      cell.setAttribute("aria-label", copy().seat(row + 1, column + 1, state));
      cell.tabIndex = row === anchor[0] && column === anchor[1] ? 0 : -1;
      cell.dataset.fill = id ?? "";
      cell.textContent = id ?? "";
      cell.classList.toggle("shift-preview", previewCells.some(([r, c]) => r === row && c === column));
      cell.classList.toggle("shift-collision", !legal);
    }
  }
  function refresh() {
    panel.disabled = input.readOnly;
    title.textContent = tool.title[getLocale()];
    instructions.textContent = copy().help;
    legend.textContent = copy().assembly;
    board.setAttribute("aria-label", copy().assembly);
    tray.setAttribute("aria-label", copy().pieces);
    rotate.textContent = copy().rotate;
    undo.textContent = copy().undo;
    reset.textContent = copy().reset;
    undo.disabled = memories.length === 0;
    reset.disabled = placements.length === 0;
    for (const { id, cells, button, preview } of cards) {
      const active = id === selected;
      const current = active ? rotation : placements.find(item => item.id === id)?.rotation ?? 0;
      button.setAttribute("aria-pressed", String(active));
      button.setAttribute("aria-label", copy().current(id, current * 90));
      const footprint = rotatePiece(cells, current);
      preview.replaceChildren(...footprint.map(([row, column]) => {
        const tile = element("span", "");
        tile.style.setProperty("--piece-row", row);
        tile.style.setProperty("--piece-column", column);
        return tile;
      }));
    }
    status.textContent = message === "placed" ? copy().placed(namedPiece)
      : message ? copy()[message] : copy().current(selected, rotation * 90);
    status.classList.toggle("shift-invalid", message === "invalid");
    paint();
  }
  function updateAnswer() {
    input.value = matchesSilhouette(tool, placements) ? "assembled" : "";
  }
  function sync() {
    updateAnswer();
    input.dispatchEvent(new Event("input", { bubbles: true }));
    refresh();
  }
  updateAnswer();
  return {
    panel, refresh,
    state: () => ({ placements, selected, rotation, memories }),
    proposal: () => placements,
    answerLabel: () => copy().complete,
  };
}
