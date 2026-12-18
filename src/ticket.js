import { getLocale, t } from "./i18n/index.js";

const entries = [
  { id: "fr", words: ["salut", "merci"] },
  { id: "de", words: ["hallo", "danke"] },
  { id: "es", words: ["hola", "gracias"] },
  { id: "it", words: ["ciao", "grazie"] },
];
const orders = [[2, 0, 3, 1], [3, 1, 0, 2]];

function make(tag, name, text = "") {
  const element = document.createElement(tag);
  element.className = name;
  element.textContent = text;
  return element;
}

export function ticketBoard(input, saved) {
  const selected = orders.map((_, column) =>
    entries.some(entry => entry.words[column] === saved?.words?.[column]) ? saved.words[column] : "");
  const languageIndex = Number.isInteger(saved?.languageIndex) && entries[saved.languageIndex] ? saved.languageIndex : -1;
  let language = languageIndex;
  const panel = make("fieldset", "ticket-board");
  const legend = make("legend");
  const ticket = make("div", "travel-ticket");
  const pieces = [make("output"), make("output")];
  ticket.append(make("span", "ticket-station", "FRAGMENT RAIL"), ...pieces);
  const columns = make("div", "ticket-pieces");
  const actions = [];

  function updateInput() {
    input.value = selected.every(Boolean) && language >= 0 ? t("arcade.lang" + language) : "";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    refresh();
  }

  orders.forEach((order, column) => {
    const list = document.createElement("fieldset");
    const title = make("legend");
    list.append(title);
    const controls = order.map(index => {
      const word = entries[index].words[column];
      const control = make("button", "", word);
      control.type = "button";
      control.onclick = () => {
        selected[column] = selected[column] === word ? "" : word;
        updateInput();
      };
      list.append(control);
      return [control, word];
    });
    actions.push({ title, controls });
    columns.append(list);
  });

  const languages = make("fieldset", "ticket-languages");
  const languageTitle = document.createElement("legend");
  languages.append(languageTitle);
  const languageButtons = entries.map((entry, index) => {
    const control = make("button", "");
    control.type = "button";
    control.onclick = () => {
      language = index;
      updateInput();
    };
    languages.append(control);
    return control;
  });
  panel.append(legend, ticket, columns, languages);

  function refresh() {
    panel.disabled = input.readOnly;
    legend.textContent = t("ticket.assemble");
    languageTitle.textContent = t("arcade.language");
    languageButtons.forEach((control, index) => {
      control.textContent = t("arcade.lang" + index);
      control.setAttribute("aria-pressed", String(index === language));
    });
    actions.forEach(({ title, controls }, column) => {
      title.textContent = t(column === 0 ? "ticket.greeting" : "ticket.thanks");
      pieces[column].textContent = selected[column] || title.textContent;
      pieces[column].lang = entries.find(entry => entry.words[column] === selected[column])?.id ?? getLocale();
      for (const [control, word] of controls) {
        control.setAttribute("aria-pressed", String(selected[column] === word));
        control.lang = entries.find(entry => entry.words[column] === word).id;
      }
    });
  }

  return {
    panel,
    refresh,
    state: () => ({ words: selected, languageIndex: language }),
    proposal: () => [...selected, entries[language]?.id],
    answerLabel: () => language >= 0 ? t("arcade.lang" + language) : input.value.trim(),
  };
}
