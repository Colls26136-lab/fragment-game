import { t } from "./i18n/index.js";

export function installPractice() {
  const dialog = document.querySelector("#practice-dialog");
  const opened = new Set();
  let outcome = "";
  const clues = ["hintA", "hintB"].map((key, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.onclick = () => { opened.add(index); refresh(); };
    dialog.querySelector(".practice-clues").append(button);
    return { key, button };
  });
  const choices = ["◯", "●", "▲"].map((symbol, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.onclick = () => {
      outcome = index === 0 ? "success" : "tryAgain";
      if (outcome === "success") dialog.querySelector(".dialog-exit").focus();
      refresh();
    };
    dialog.querySelector(".practice-choices").append(button);
    return { symbol, button };
  });
  function refresh() {
    clues.forEach(({ key, button }, i) => {
      button.textContent = opened.has(i) ? t("arcade." + key) : "+ " + t("solo.clue", { number: i + 1 });
      button.setAttribute("aria-expanded", String(opened.has(i)));
    });
    const names = t("arcade.choices").split(" / ");
    choices.forEach(({ symbol, button }, i) => {
      button.textContent = symbol + " " + names[i];
      button.disabled = opened.size < 2 || outcome === "success";
    });
    dialog.querySelector("#practice-feedback").textContent = outcome ? t("arcade." + outcome) : t("arcade.reveal");
  }
  document.querySelectorAll(".practice-open").forEach(button => {
    button.onclick = () => { opened.clear(); outcome = ""; refresh(); dialog.showModal(); };
  });
  return refresh;
}
