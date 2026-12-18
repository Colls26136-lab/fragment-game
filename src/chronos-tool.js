import { formatNumber, getLocale } from "./i18n/index.js";
import "./chronos.css";

const labels = {
  en: {
    timeline: "Timeline", earlier: "Move earlier", later: "Move later", submit: "Restore the timeline",
    moved: (name, position) => `${name} moved to slot ${position}.`,
  },
  fr: {
    timeline: "Frise chronologique", earlier: "Avancer", later: "Reculer", submit: "Rétablir la chronologie",
    moved: (name, position) => `« ${name} » occupe la place ${position}.`,
  },
  ja: {
    timeline: "時系列", earlier: "前へ", later: "後ろへ", submit: "時系列を復元",
    moved: (name, position) => `「${name}」を${position}番目に移動しました。`,
  },
};

const glyphs = { spark: "✦", square: "□", bolt: "ϟ", wave: "≈", ring: "◎", page: "◇" };
const copy = () => labels[getLocale()];
const translate = value => value[getLocale()];
export const chronosSubmitLabel = () => copy().submit;

function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
}

export function chronosTool(input, saved, { events, title, intro }) {
  const eventById = new Map(events.map(event => [event.id, event]));
  const isSavedOrder = Array.isArray(saved?.order) && saved.order.length === events.length
    && new Set(saved.order).size === events.length && saved.order.every(id => eventById.has(id));
  const order = isSavedOrder ? [...saved.order] : events.map(({ id }) => id);

  const panel = element("fieldset", "chronos-panel");
  const legend = element("legend", "");
  const scene = element("p", "chronos-record");
  const briefing = element("p", "chronos-briefing");
  const timeline = element("ol", "chronos-timeline");
  timeline.setAttribute("role", "list");
  const announcement = element("p", "visually-hidden");
  announcement.setAttribute("role", "status");
  panel.append(legend, scene, briefing, timeline, announcement);

  input.value = order.join(",");
  let dragging = null;

  function move(id, target, focusDirection) {
    const start = order.indexOf(id);
    if (input.readOnly || start === -1 || start === target || target < 0 || target >= order.length) return;
    order.splice(start, 1);
    order.splice(target, 0, id);
    input.value = order.join(",");
    input.dispatchEvent(new Event("input", { bubbles: true }));
    refresh();
    announcement.textContent = copy().moved(translate(eventById.get(id).name), formatNumber(target + 1));
    if (focusDirection) timeline.children[target].querySelector(`[data-direction="${focusDirection}"]`).focus();
  }

  function refresh() {
    panel.disabled = input.readOnly;
    legend.textContent = copy().timeline;
    scene.textContent = translate(title);
    briefing.textContent = translate(intro);

    timeline.replaceChildren(...order.map((id, index) => {
      const event = eventById.get(id);
      const text = translate(event.name);
      const row = element("li", "chronos-slot");
      const card = element("div", "chronos-event");
      const position = element("span", "chronos-position", formatNumber(index + 1));
      position.setAttribute("aria-hidden", "true");
      const icon = element("span", "chronos-glyph", glyphs[event.icon]);
      icon.setAttribute("aria-hidden", "true");
      const handle = element("div", "chronos-handle");
      handle.draggable = !input.readOnly;
      handle.append(icon, element("span", "chronos-event-name", text));

      handle.ondragstart = e => {
        if (input.readOnly) return e.preventDefault();
        dragging = id;
        e.dataTransfer.setData("text/plain", id);
        e.dataTransfer.effectAllowed = "move";
        row.classList.add("chronos-moving");
      };
      handle.ondragend = () => {
        dragging = null;
        row.classList.remove("chronos-moving");
      };
      row.ondragover = e => {
        if (!dragging || input.readOnly || dragging === id) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        row.classList.add("chronos-drop");
      };
      row.ondragleave = e => {
        if (!row.contains(e.relatedTarget)) row.classList.remove("chronos-drop");
      };
      row.ondrop = e => {
        if (!dragging) return;
        e.preventDefault();
        const moved = dragging;
        dragging = null;
        move(moved, index);
      };

      const controls = element("div", "chronos-controls");
      for (const [offset, direction, symbol] of [[-1, "earlier", "↑"], [1, "later", "↓"]]) {
        const button = element("button", "", symbol);
        button.type = "button";
        button.dataset.direction = direction;
        button.setAttribute("aria-label", `${copy()[direction]} · ${text}`);
        button.setAttribute("aria-disabled", String(!order[index + offset]));
        button.onclick = () => move(id, index + offset, direction);
        controls.append(button);
      }
      card.append(handle, controls);
      row.append(position, card);
      return row;
    }));
  }

  return {
    panel, refresh,
    state: () => ({ order: [...order] }),
    answerLabel: () => order.map(id => translate(eventById.get(id).name)).join(" → "),
  };
}
