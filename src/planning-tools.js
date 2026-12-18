import { t } from "./i18n/index.js";
import { orderedBoard } from "./ordered-board.js";
import { programInstructions, runNumberProgram } from "./number-program.js";

const museumStops = ["painting", "fossil", "telescope"];

export function planningTool(id, answer, saved = {}, config = {}) {
  const museum = id === "museum-route";
  const panel = document.createElement("fieldset");
  panel.className = "mission-tool planning-tool " + (museum ? "tour-deck" : "program-deck");
  const legend = document.createElement("legend");
  panel.append(legend);
  const operations = programInstructions(config);
  const instruction = id => {
    if (id === "add") return t("arcade.addWord", { word: config.word ?? "code" });
    return t("arcade." + id);
  };
  const orderLabel = museum ? stop => t("play." + stop) : instruction;
  let steps = museum ? 0 : Number.isInteger(saved.steps) ? Math.max(0, Math.min(operations.length, saved.steps)) : 0;
  const board = orderedBoard(museum ? museumStops : operations, saved.order, {
    name: orderLabel,
    earlier: title => t("play.earlier") + " · " + title,
    later: title => t("play.later") + " · " + title,
    decorate: value => {
      const badge = document.createElement("span");
      badge.className = museum ? "exhibit-icon exhibit-" + value : "operation-icon";
      badge.setAttribute("aria-hidden", "true");
      badge.textContent = { painting: "▧", fossil: "◉", telescope: "✦", add: "+", double: "×", plusThree: "+", minusOne: "−" }[value];
      return badge;
    },
    change() {
      steps = 0;
      syncAnswer();
    },
  });

  const display = document.createElement("output");
  display.className = "board-display";
  panel.append(board.list, display);
  const step = document.createElement("button");
  step.type = "button";
  step.className = "program-step";
  const reset = document.createElement("button");
  reset.type = "button";
  reset.className = "program-reset";
  if (!museum) {
    const controls = document.createElement("div");
    controls.className = "program-actions";
    controls.append(step, reset);
    panel.append(controls);
    step.onclick = () => {
      if (steps >= board.order.length) return;
      steps++;
      syncAnswer();
      if (step.disabled) answer.form.querySelector("[type=submit]")?.focus();
    };
    reset.onclick = () => {
      steps = 0;
      syncAnswer();
      step.focus();
    };
  }
  const trace = () => runNumberProgram(config, board.order.slice(0, steps));
  function value() {
    if (museum) return board.order.join(" → ");
    return steps === board.order.length ? String(trace().at(-1)) : "";
  }
  function syncAnswer() {
    answer.value = value();
    answer.dispatchEvent(new Event("input", { bubbles: true }));
  }

  return {
    panel,
    proposal: () => [...board.order],
    state: () => ({ order: [...board.order], steps }),
    answerLabel: () => museum ? board.order.map(orderLabel).join(" → ") : answer.value,
    ready: () => museum || steps === board.order.length,
    syncAnswer,
    refresh() {
      board.refresh();
      legend.textContent = t(museum ? "play.itinerary" : "arcade.trace");
      display.textContent = museum ? board.order.map(orderLabel).join(" → ") : t("arcade.traceValue", { values: trace().join(" → ") });
      if (!museum) {
        board.list.querySelectorAll("li").forEach((item, i) => {
          item.classList.toggle("executed", i < steps);
        });
        step.disabled = steps >= board.order.length;
        step.textContent = t("arcade.step");
        reset.disabled = steps === 0;
        reset.textContent = t("arcade.resetTrace");
      }
      panel.disabled = answer.readOnly;
    },
  };
}
