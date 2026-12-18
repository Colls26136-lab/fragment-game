import "./style.css";
import "./workshop.css";
import "./arcade.css";
import "./gameboards.css";
import "./planning.css";
import { planningTool } from "./planning-tools.js";
import "./lock-workbench.css";
import { libraryPlan } from "./library-plan.js";
import { ticketBoard } from "./ticket.js";
import { installPractice } from "./practice.js";
import { signalTool } from "./mission-tool.js";
import { lockConsole, lockNotes } from "./lock-console.js";
import { readSoloDraft, saveSoloDraft } from "./solo-draft.js";
import { apiRequest } from "./api.js";
import { formatNumber, getLocale, getSupportedLocales, setLocale, t } from "./i18n/index.js";
import { missionTranslations } from "./i18n/missions.js";

const app = document.querySelector("#app");

app.innerHTML = `
  <a class="skip-link" href="#main" data-i18n="app.skipToContent"></a>
  <header class="topbar">
    <a class="wordmark" href="#home" aria-label="FRAGMENT home">
      <svg class="brand-symbol" aria-hidden="true" viewBox="0 0 32 32"><path fill="currentColor" d="M3 7 16 1l9 5-13 6z M3 10l8 5v13l-8-5z M15 15l14-7v9l-7 3v7l-7 4z"/></svg>
      FRAGMENT
    </a>
    <nav class="main-nav" aria-label="Main navigation">
      <a href="#home" data-i18n="arcade.home"></a>
      <a href="#missions" data-i18n="arcade.explore"></a>
      <button type="button" class="practice-open" data-i18n="arcade.practice"></button>
    </nav>
    <label class="language-control" for="language-select">
      <span>${t("language.label")}</span>
      <select id="language-select" aria-label="${t("language.label")}">
        ${Object.entries(getSupportedLocales()).map(([code, label]) =>
          `<option value="${code}" ${code === getLocale() ? "selected" : ""}>${label}</option>`,
        ).join("")}
      </select>
    </label>
    <button id="appearance-open" class="appearance-open" aria-haspopup="dialog"><span aria-hidden="true">◐</span> <span data-i18n="play.appearance"></span></button>
  </header>
  <dialog id="appearance-dialog" aria-labelledby="appearance-title">
    <h2 id="appearance-title" data-i18n="play.appearance"></h2>
    <fieldset class="appearance-options" aria-labelledby="appearance-title">
      ${["dark","light","system"].map(mode => `<label><span class="sample sample-${mode}" aria-hidden="true"></span><input type="radio" value="${mode}" name="appearance"><span data-i18n="play.${mode}"></span></label>`).join("")}
    </fieldset>
    <form method="dialog"><button class="button button-lime" data-i18n="play.close"></button></form>
  </dialog>
  <main id="main" tabindex="-1">
    <button id="resume-game" class="resume-game" type="button" hidden></button>
    <section class="hero" id="home" aria-labelledby="hero-title">
      <div class="hero-copy">
        <p class="eyebrow" data-i18n="arcade.featured"></p>
        <h1 id="hero-title" data-i18n="workshop.hero"></h1>
        <p class="hero-intro" data-i18n="arcade.intro"></p>
        <div class="hero-actions">
          <button class="button button-lime" id="featured-play" type="button" hidden></button>
          <span class="feature-meta"></span>
        </div>
      </div>
      <div class="feature-art" aria-hidden="true"><i></i><img src="/art/prism-lock.webp" width="820" height="547" alt="" fetchpriority="high"></div>
    </section>

    <section class="mission-section" id="missions" aria-labelledby="missions-title">
      <div class="section-heading">
        <div>
          <h2 id="missions-title" data-i18n="arcade.library"></h2>
        </div>
        <button class="practice-open practice-link" type="button" data-i18n="arcade.learn"></button>
      </div>
      <div class="filter-row">
        <input id="mission-search" type="search" maxlength="100">
        <span id="mission-count" class="mission-count" aria-live="polite">Loading missions…</span>
        <label class="filter-label" for="category-filter"><span data-i18n="catalog.filter">FILTER</span> <span aria-hidden="true">↓</span></label>
        <select id="category-filter" aria-label="Filter missions by category">
          <option value="all" data-i18n="catalog.all">All missions</option>
        </select>
      </div>
      <div class="mission-grid" id="mission-grid" aria-live="polite"></div>
      <div class="load-error" id="load-error" role="alert" hidden></div>
    </section>

    <dialog id="practice-dialog" aria-labelledby="practice-title">
      <form method="dialog"><button class="dialog-exit" data-i18n="arcade.skip"></button></form>
      <p class="eyebrow" data-i18n="arcade.practice"></p>
      <h2 id="practice-title" data-i18n="arcade.select"></h2>
      <p data-i18n="arcade.coop"></p>
      <div class="practice-clues"></div>
      <div class="practice-choices"></div>
      <p role="status" id="practice-feedback"></p>
    </dialog>
    <section class="play-panel" id="play-panel" hidden>
      <button class="back-button" id="back-button" type="button">← Back to missions</button>
      <div id="play-content"></div>
    </section>
  </main>

  <footer class="footer">
    <a class="wordmark" href="#home"><svg class="brand-symbol" aria-hidden="true" viewBox="0 0 32 32"><path fill="currentColor" d="M3 7 16 1l9 5-13 6z M3 10l8 5v13l-8-5z M15 15l14-7v9l-7 3v7l-7 4z"/></svg> FRAGMENT</a>
    <p><span data-i18n="app.tagline">Nobody knows everything.</span> © 2026 FRAGMENT</p>
    <a href="#home"><span data-i18n="navigation.backToTop">Back to top</span> ↑</a>
  </footer>
`;

const grid = document.querySelector("#mission-grid");
const missionCount = document.querySelector("#mission-count");
const categoryFilter = document.querySelector("#category-filter");
const loadError = document.querySelector("#load-error");
const playPanel = document.querySelector("#play-panel");
const playContent = document.querySelector("#play-content");
const backButton = document.querySelector("#back-button");
const missionSection = document.querySelector("#missions");
const languageSelect = document.querySelector("#language-select");
const search = document.querySelector("#mission-search");
const dialog = document.querySelector("#appearance-dialog");
document.querySelector("#appearance-open").onclick = () => {
  dialog.querySelector(`[value="${document.documentElement.dataset.appearance}"]`).checked = true;
  dialog.showModal();
};
dialog.onchange = event => window.setFragmentAppearance(event.target.value);
const refreshPractice = installPractice();
let missions = [];
let activeGame = null;
let catalogError = null;
const boardLoaders = {
  chronos: () => import("./chronos-tool.js").then(({ chronosTool, chronosSubmitLabel }) => ({ create: chronosTool, submitLabel: chronosSubmitLabel })),
  "connection-lost": () => import("./connection-tool.js").then(({ connectionTool }) => ({ create: connectionTool })),
  "impostor-file": () => import("./impostor-tool.js").then(({ impostorTool, impostorSubmitLabel }) => ({ create: impostorTool, submitLabel: impostorSubmitLabel })),
  prism: () => import("./prism-tool.js").then(({ prismTool, prismSubmitLabel }) => ({ create: prismTool, submitLabel: prismSubmitLabel })),
  islands: () => import("./islands-tool.js").then(({ islandsTool }) => ({ create: islandsTool })),
  echo: () => import("./echo-tool.js").then(({ echoTool }) => ({ create: echoTool })),
  shift: () => import("./shift-tool.js").then(({ shiftTool, shiftSubmitLabel }) => ({ create: shiftTool, submitLabel: shiftSubmitLabel })),
  equilibrium: () => import("./equilibrium-tool.js").then(({ equilibriumTool, equilibriumSubmitLabel }) => ({ create: equilibriumTool, submitLabel: equilibriumSubmitLabel })),
};
const resumeButton = document.querySelector("#resume-game");
function showGame(show, parked = false) {
  if (!show) activeGame?.stopTool?.();
  playPanel.hidden = !show;
  missionSection.hidden = show;
  document.body.classList.toggle("playing", show);
  resumeButton.hidden = !parked;
  if (parked) {
    const mission = missions.find(item => item.id === activeGame.id);
    resumeButton.textContent = "▶  " + t("arcade.resume", { title: metadata(mission).title });
  }
}
resumeButton.onclick = () => {
  showGame(true);
  backButton.focus();
  window.scrollTo({ top: 0, behavior: "instant" });
};
function metadata(mission) {
  return mission.localizations?.[getLocale()] ?? missionTranslations[mission.id]?.[getLocale()] ?? mission;
}
function updateFeatured() {
  const featured = missions.find(mission => mission.id === "lab-lock");
  const action = document.querySelector("#featured-play");
  if (!featured) return;
  action.hidden = false;
  action.textContent = "▶  " + t("arcade.play");
  action.setAttribute("aria-label", t("play.featured") + " · " + metadata(featured).title);
  action.onclick = () => startSolo(featured.id);
  document.querySelector(".feature-meta").textContent = t("arcade.mode") + " · " + t("family.variants", { count: formatNumber(featured.editionCount) });
}
function updateCategories() {
  const selected = categoryFilter.value;
  categoryFilter.replaceChildren(new Option(t("catalog.all"), "all"));
  for (const mission of missions) {
    if (![...categoryFilter.options].some(option => option.value === mission.family))
      categoryFilter.add(new Option(t("family." + mission.family), mission.family));
  }
  categoryFilter.value = selected || "all";
}

function applyTranslations() {
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = t(element.dataset.i18n);
  });
  document.querySelector(".main-nav").setAttribute("aria-label", t("play.nav"));
  document.querySelector(".topbar .wordmark").setAttribute("aria-label", "FRAGMENT");
  languageSelect.setAttribute("aria-label", t("language.label"));
  search.placeholder = t("play.search");
  search.setAttribute("aria-label", t("play.search"));
  categoryFilter.setAttribute("aria-label", t("catalog.filter"));
  document.querySelector(".language-control span").textContent = t("language.label");
  document.querySelector("#appearance-open").setAttribute("aria-label", t("play.appearance"));
}

function apiErrorMessage(error) {
  const code = error?.code ?? "REQUEST_FAILED";
  const keyByCode = {
    MISSION_NOT_FOUND: "errors.missionNotFound",
    INVALID_ANSWER: "errors.invalidAnswer",
    BLANK_ANSWER: "errors.blankAnswer",
    INVALID_JSON: "errors.invalidJson",
    ORIGIN_FORBIDDEN: "errors.originForbidden",
    NETWORK_TIMEOUT: "errors.networkTimeout",
    NETWORK_OFFLINE: "errors.networkOffline",
    SERVICE_UNAVAILABLE: "errors.serviceUnavailable",
  };
  return t(keyByCode[code] ?? "errors.requestFailed");
}

function createTextElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = text;
  return element;
}

function renderMissions() {
  const selectedCategory = categoryFilter.value;
  const query = search.value.trim().normalize("NFKC").toLocaleLowerCase();
  const visibleMissions = missions.filter(mission => {
    const { title, category, description } = metadata(mission);
    return (selectedCategory === "all" || mission.family === selectedCategory)
      && [title, category, description, t("family." + mission.family)].join(" ").normalize("NFKC").toLocaleLowerCase().includes(query);
  });
  grid.replaceChildren();
  missionCount.textContent = t("catalog.count", { count: formatNumber(visibleMissions.length) });

  if (!visibleMissions.length && missions.length) {
    const clear = createTextElement("button", "back-button", t("play.clear"));
    clear.onclick = () => { search.value = ""; categoryFilter.value = "all"; renderMissions(); search.focus(); };
    grid.append(createTextElement("p", "", t("play.empty")), clear);
  }
  for (const mission of visibleMissions) {
    const { title: titleText, category: categoryText, difficulty: difficultyText,
      description: descriptionText } = metadata(mission);
    const card = document.createElement("article");
    card.className = `mission-card cover-${mission.id}`;

    const top = document.createElement("div");
    top.className = "card-topline";
    top.append(
      createTextElement("span", "category-tag", categoryText),
      createTextElement("span", "difficulty-tag", difficultyText),
    );

    const icon = document.createElement("img");
    icon.className = "cover-art";
    icon.src = `/art/${mission.id}.webp`;
    icon.alt = "";
    icon.width = 600;
    icon.height = 360;
    icon.loading = "lazy";
    icon.setAttribute("aria-hidden", "true");
    const title = createTextElement("h3", "", titleText);
    const description = createTextElement("p", "mission-description", descriptionText);
    const footer = document.createElement("div");
    footer.className = "card-footer";
    footer.append(
      createTextElement("span", "player-count", t("arcade.mode") + " · " + t("family.variants", { count: formatNumber(mission.editionCount) })),
      createTextElement("span", "card-arrow", "↗"),
    );

    const button = document.createElement("button");
    button.className = "mission-card-button";
    button.type = "button";
    button.setAttribute("aria-label", t("catalog.playSolo", { title: titleText }));
    button.addEventListener("click", () => startSolo(mission.id));
    button.append(icon, top, title, description, footer);
    card.append(button);
    grid.append(card);
  }
}

async function loadMissions() {
  if (loadError.dataset.loading === "true") return;
  loadError.dataset.loading = "true";
  catalogError = null;
  loadError.hidden = true;
  missionCount.textContent = t("catalog.loading");
  try {
    const data = await apiRequest("/api/missions");
    missions = [...data.missions].sort((left, right) =>
      Number(left.id === "lab-lock") - Number(right.id === "lab-lock"));
    updateFeatured();
    updateCategories();
    renderMissions();
    const draft = readSoloDraft();
    if (draft && missions.some(mission => mission.id === draft.id)) startSolo(draft.id, draft);
  } catch (error) {
    catalogError = error;
    missionCount.textContent = t("catalog.unavailable");
    loadError.hidden = false;
    loadError.replaceChildren();
    const message = createTextElement(
      "p",
      "load-error-message",
      error.code === "SERVICE_UNAVAILABLE" || error.code === "NETWORK_ERROR"
        ? t("errors.serviceUnavailable")
        : error.code === "NETWORK_TIMEOUT" || error.code === "NETWORK_OFFLINE"
          ? apiErrorMessage(error)
          : t("errors.catalogUnavailable"),
    );
    const retry = createTextElement("button", "button button-lime retry-button", t("catalog.retry"));
    retry.type = "button";
    retry.addEventListener("click", loadMissions, { once: true });
    loadError.append(message, retry);
  } finally {
    loadError.dataset.loading = "false";
  }
}

async function startSolo(missionId, draft = {}) {
  const card = missions.find(({ id }) => id === missionId);
  if (!card) return;

  const isLock = missionId === "lab-lock";
  const edition = Number.isInteger(draft.edition) && draft.edition >= 0 && draft.edition < card.editionCount ? draft.edition : 0;
  const game = { id: missionId, edition, status: "opening", attempts: draft.attempts ?? 0 };
  const briefing = isLock && !draft.started;
  saveSoloDraft({ ...draft, id: missionId, edition });
  activeGame?.disposeTool?.();
  activeGame = game;
  showGame(true);

  playContent.replaceChildren(createTextElement("p", "loading-note", t("solo.opening")));
  backButton.focus();
  window.scrollTo({ top: 0, behavior: "instant" });
  if (briefing) {
    game.refresh = () => {
      const copy = metadata(card);
      const intro = document.createElement("article");
      intro.className = "mission-brief";
      const art = document.createElement("div");
      art.className = "workshop-scene";
      const body = document.createElement("div");
      body.className = "brief-copy";
      const start = createTextElement("button", "button button-lime", t("workshop.openBrief") + " →");
      start.id = "begin-lock";
      start.onclick = () => startSolo(game.id, { started: true, edition });
      body.append(createTextElement("p", "eyebrow", copy.category + " · " + copy.difficulty),
        createTextElement("h2", "", copy.title), createTextElement("p", "", t("workshop.intro")),
        createTextElement("strong", "", t("workshop.objective")), createTextElement("p", "brief-facts", t("workshop.facts")), start);
      intro.append(art, body);
      playContent.replaceChildren(intro);
    };
    game.refresh();
    return;
  }
  try {
    const [data, board] = await Promise.all([
      apiRequest(`/api/missions/${encodeURIComponent(missionId)}/solo?translations=1&edition=${edition}`),
      boardLoaders[missionId]?.(),
    ]);
    if (activeGame !== game) return;
    game.translations = data.translations;
    game.tool = data.tool;
    game.board = board;
    game.contentVersion = data.contentVersion;
    game.editionCount = card.editionCount;
    if (draft.contentVersion && draft.contentVersion !== data.contentVersion) draft = {};
    game.status = "ready";
    renderSoloGame(game, draft);
  } catch (error) {
    if (activeGame !== game) return;
    game.error = error;
    game.status = "failed";
    const retry = createTextElement("button", "button button-lime", t("catalog.retry"));
    retry.onclick = () => startSolo(game.id, draft);
    playContent.replaceChildren(createTextElement("p", "error-note", apiErrorMessage(error)), retry);
  }
}

function renderSoloGame(game, draft) {
  const isLock = game.id === "lab-lock";
  const mission = game.translations[getLocale()];
  playContent.replaceChildren();
  const heading = document.createElement("div");
  heading.className = "game-heading";
  heading.append(
    createTextElement("p", "eyebrow", `${t("solo.label")} / ${mission.category.toUpperCase()}`),
    createTextElement("h2", "", mission.title),
    createTextElement("p", "game-prompt", mission.prompt),
  );

  const fragmentList = document.createElement("ol");
  fragmentList.className = "fragment-list";
  fragmentList.setAttribute("aria-label", t("solo.clues"));
  for (const [index, clue] of mission.fragments.entries()) {
    const item = document.createElement("li");
    item.append(
      createTextElement("span", "clue-index", t("solo.clue", { number: `0${index + 1}` }).toUpperCase()),
      createTextElement("p", "", clue),
    );
    const mark = createTextElement("button", "clue-mark", "");
    mark.type = "button";
    mark.setAttribute("aria-pressed", String(draft.marks?.includes(index) ?? false));
    mark.onclick = () => {
      mark.setAttribute("aria-pressed", String(mark.getAttribute("aria-pressed") !== "true"));
      game.refresh();
      remember();
    };
    item.children[1].id = "solo-clue-" + index;
    mark.setAttribute("aria-describedby", item.children[1].id);
    item.append(mark);
    fragmentList.append(item);
  }
  const notes = isLock ? lockNotes(fragmentList, draft.openNotes ?? draft.marks ?? [], remember) : null;

  const form = document.createElement("form");
  form.className = "answer-form";
  const label = createTextElement("label", "", t("solo.prompt"));
  label.htmlFor = "solo-answer";
  const input = document.createElement("input");
  heading.children[2].id = "solo-objective";
  input.id = "solo-answer";
  input.setAttribute("aria-describedby", "solo-objective solo-feedback");
  input.name = "answer";
  input.type = "text";
  input.maxLength = 120;
  input.required = !isLock;
  input.autocomplete = "off";
  input.placeholder = mission.answerHint ?? "";
  const submit = createTextElement("button", "button button-lime", `${t("solo.check")} ↗`);
  submit.type = "submit";
  input.inputMode = ["lab-lock","midnight-library","compile-club"].includes(mission.id) ? "numeric" : "text";
  const feedback = createTextElement("p", "answer-feedback", "");
  feedback.id = "solo-feedback";
  feedback.setAttribute("role", "status");
  feedback.setAttribute("aria-live", "polite");
  form.append(label, input, submit, feedback);
  input.value = draft.answer ?? (isLock ? "000" : "");
  input.addEventListener("input", remember);
  const hasPlan = game.id === "midnight-library" && game.tool?.rooms;
  const hasTicket = game.id === "lost-in-translation";
  const board = game.board;
  const boardSelectsAnswer = hasPlan || hasTicket || ["impostor-file", "echo", "shift"].includes(game.id);
  const planning = ["museum-route", "compile-club"].includes(game.id);
  let tool;
  if (planning) tool = planningTool(game.id, input, draft.tool ?? { order: draft.stops }, game.tool);
  else if (hasPlan) tool = libraryPlan(input, draft.tool, game.tool.rooms);
  else if (hasTicket) tool = ticketBoard(input, draft.tool);
  else if (board) tool = board.create(input, draft.tool, game.tool);
  else if (game.id === "signal-garden") tool = signalTool(input, draft.tool, game.tool);
  if (planning) {
    form.classList.add("planning-form");
    input.type = "hidden";
    label.hidden = true;
    input.addEventListener("input", () => {
      if (game.status === "incorrect") game.status = "ready";
      game.refresh();
    });
  }
  if (tool) {
    game.stopTool = tool.stop;
    game.disposeTool = tool.dispose;
    form.prepend(tool.panel);
    tool.panel.addEventListener("input", remember);
  }
  const consoleView = isLock ? lockConsole(input) : null;
  const manualEntry = isLock ? document.createElement("details") : null;
  if (isLock) {
    input.maxLength = 3;
    manualEntry.className = "lock-entry";
    manualEntry.open = draft.manualEntry ?? false;
    manualEntry.append(document.createElement("summary"), label, input);
    manualEntry.addEventListener("toggle", remember);
    form.prepend(consoleView.panel);
    form.append(manualEntry);
    form.classList.add("workbench-form");
    input.addEventListener("input", () => {
      if (!game.invalidCombination) return;
      game.invalidCombination = false;
      refresh();
    });
  }
  const shelves = document.createElement("fieldset");
  if (boardSelectsAnswer || board) {
    if (hasTicket && !draft.tool?.words && !draft.explanations) input.value = "";
    input.type = "hidden";
    label.hidden = true;
    if (board) form.classList.add(game.id + "-form");
  }
  if (game.id === "midnight-library" && !hasPlan) {
    shelves.className = "shelf-rack";
    shelves.append(document.createElement("legend"));
    for (const number of [4, 3, 2, 1]) {
      const shelf = createTextElement("button", "", String(number));
      shelf.type = "button";
      shelf.dataset.number = number;
      shelf.onclick = () => {
        input.value = String(number);
        input.dispatchEvent(new Event("input", { bubbles: true }));
      };
      shelves.append(shelf);
    }
    form.prepend(shelves);
    input.addEventListener("input", syncShelves);
  }
  function syncShelves() {
    shelves.querySelectorAll("button").forEach(button => {
      const selected = input.value.normalize("NFKC") === button.dataset.number;
      button.setAttribute("aria-pressed", String(selected));
      button.textContent = (selected ? "✓ " : "") + t("workshop.shelf", { number: button.dataset.number });
    });
  }
  function remember() {
    if (activeGame !== game) return;
    const marks = [...fragmentList.children].flatMap((item, index) => item.lastChild.getAttribute("aria-pressed") === "true" ? [index] : []);
    saveSoloDraft({ id: game.id, started: true, edition: game.edition, contentVersion: game.contentVersion, answer: input.value, marks, tool: tool?.state(),
      openNotes: notes?.state(), manualEntry: manualEntry?.open,
      attempts: game.attempts, explanations: game.status === "solved" ? game.explanations : undefined });
  }
  form.addEventListener("compositionstart", () => {
    form.dataset.composing = "true";
  });
  form.addEventListener("compositionend", () => {
    form.dataset.composing = "false";
  });
  form.addEventListener("submit", (event) => {
    if (form.dataset.composing === "true" || event.isComposing) {
      event.preventDefault();
      return;
    }
    event.preventDefault();
    if (game.status === "checking" || game.status === "solved" || (planning && !tool.ready())) return;
    if (isLock && !/^\d{3}$/.test(input.value.normalize("NFKC"))) {
      game.invalidCombination = true;
      manualEntry.open = true;
      refresh();
      input.focus();
      return;
    }
    checkAnswer();

  });

  playContent.append(heading, fragmentList);
  playContent.append(form);
  const illustrated = board || planning || ["midnight-library", "signal-garden", "lab-lock", "lost-in-translation"].includes(game.id);
  if (illustrated) {
    heading.classList.add("board-heading", "scene-" + game.id);
    const art = document.createElement("img");
    art.src = `/art/${game.id}.webp`;
    art.alt = "";
    heading.append(art);
    const bench = document.createElement("div");
    bench.className = "workbench gameboard board-" + game.id;
    const notebook = document.createElement("section");
    const caption = createTextElement("h3", "notes-title", t("solo.clues"));
    caption.id = "board-notes-title";
    notebook.className = "board-notes";
    notebook.setAttribute("aria-labelledby", caption.id);
    notebook.append(caption, fragmentList);
    bench.append(form, notebook);
    playContent.append(bench);
  }
  const result = document.createElement("section");
  playContent.append(result);
  const refresh = () => {
    if (game.id === "midnight-library" && !hasPlan) {
      shelves.firstChild.textContent = t("workshop.shelves");
      shelves.disabled = input.readOnly;
      syncShelves();
    }
    tool?.refresh();
    consoleView?.refresh();
    notes?.refresh();
    if (manualEntry) manualEntry.firstElementChild.textContent = t("workshop.manual");
    const copy = game.translations[getLocale()];
    heading.children[0].textContent = t("solo.label") + " / " + copy.category;
    heading.children[1].textContent = copy.title;
    heading.children[2].textContent = copy.prompt;
    if (game.id === "museum-route") heading.children[2].textContent = t("play.routeObjective");
    if (game.id === "compile-club" && game.tool?.target === undefined)
      heading.children[2].textContent = t("arcade.programObjective");
    if (planning) submit.disabled = game.status === "solved" || !tool.ready();
    if (illustrated) playContent.querySelector(".notes-title").textContent = t(isLock ? "workshop.notes" : "solo.clues");
    fragmentList.setAttribute("aria-label", t("solo.clues"));
    [...fragmentList.children].forEach((item, i) => {
      item.firstChild.textContent = t("solo.clue", { number: formatNumber(i + 1) });
      item.children[1].textContent = copy.fragments[i];
      const marked = item.lastChild.getAttribute("aria-pressed") === "true";
      item.lastChild.textContent = (marked ? "✓ " : "+ ") + t("play.mark");
      item.lastChild.setAttribute("aria-label", t("play.mark") + " · " + item.firstChild.textContent);
    });
    input.placeholder = copy.answerHint ?? "";
    label.textContent = t("solo.prompt");
    if (boardSelectsAnswer) submit.disabled = game.status === "solved" || !(tool.ready?.() ?? input.value);
    submit.textContent = t(game.status === "solved" ? "play.solved" : isLock ? "workshop.open"
      : game.id === "museum-route" ? "play.checkRoute" : planning ? "arcade.checkProgram" : "solo.check");
    if (board && game.status !== "solved") submit.textContent = board.submitLabel?.() ?? tool.submitLabel();
    if (isLock) form.dataset.lockState = game.status;
    feedback.textContent = game.invalidCombination ? t("workshop.invalidCombination")
      : game.error ? apiErrorMessage(game.error)
      : game.status === "checking" ? t("solo.checking")
      : game.status === "incorrect" ? t(isLock ? "workshop.wrong" : "solo.incorrect")
      : game.status === "solved" ? t("solo.correct", { answer: input.value.trim() }) : "";
    if (game.status === "solved") {
      result.className = "solution mission-result" + (isLock ? " lock-result" : "");
      result.tabIndex = -1;
      const next = createTextElement("button", "button button-lime", t("play.next"));
      const replay = createTextElement("button", "back-button", t("play.replay"));
      next.onclick = () => startSolo(missions[(missions.findIndex(m => m.id === game.id) + 1) % missions.length].id);
      replay.textContent = t(isLock ? "workshop.again" : "play.replay");
      replay.onclick = () => startSolo(game.id, { started: true, edition: (game.edition + 1) % game.editionCount });
      const body = document.createElement("div");
      const title = createTextElement("h2", "", isLock ? t("workshop.success") : copy.title);
      title.id = "solo-result-title";
      result.setAttribute("aria-labelledby", title.id);
      body.append(createTextElement("p", "eyebrow", t("workshop.complete")), title);
      if (isLock) body.append(createTextElement("p", "", t("workshop.note")));
      const savedLegacy = planning && draft.explanations && !draft.tool?.order;
      const resultAnswer = (savedLegacy ? null : tool?.answerLabel?.()) ?? input.value.trim();
      body.append(createTextElement("h3", "", t("play.solution") + " · " + resultAnswer),
        createTextElement("p", "", game.explanations[getLocale()]),
        createTextElement("p", "brief-facts", t("workshop.attempts", { count: game.attempts })), isLock ? replay : next, isLock ? next : replay);
      if (result.lastElementChild && !result.lastElementChild.matches(".lock-compartment")) {
        result.lastElementChild.replaceWith(body);
      } else {
        result.append(body);
      }
      if (isLock && !result.querySelector(".lock-compartment")) {
        const compartment = document.createElement("div");
        compartment.className = "lock-compartment";
        const character = document.createElement("img");
        character.src = "/art/hex.svg";
        compartment.append(character);
        result.prepend(compartment);
      }
      if (isLock) result.querySelector("img").alt = t("workshop.shape");
      const review = createTextElement("button", "review-evidence", t(game.review ? "workshop.hide" : "workshop.review"));
      review.type = "button";
      review.setAttribute("aria-expanded", String(Boolean(game.review)));
      review.onclick = () => {
        game.review = !game.review;
        refresh();
        result.querySelector(".review-evidence").focus();
      };
      body.append(review);
      playContent.prepend(result);
      for (const section of playContent.children) {
        if (section !== result) section.hidden = !game.review;
      }

    }
  };
  if (draft.explanations && ["en", "fr", "ja"].every(lang => typeof draft.explanations[lang] === "string")) {
    game.status = "solved";
    game.explanations = draft.explanations;
    input.readOnly = submit.disabled = true;
  }
  game.remember = remember;
  game.refresh = refresh;
  if (boardSelectsAnswer) input.addEventListener("input", refresh);
  if (planning && game.status !== "solved") tool.syncAnswer();
  else refresh();
  async function checkAnswer() {
    game.error = null;
    game.status = "checking";
    const answer = input.value;
    submit.setAttribute("aria-disabled", "true");
    input.readOnly = true;
    feedback.className = "answer-feedback";
    refresh();
    try {
      const data = await apiRequest(`/api/missions/${encodeURIComponent(game.id)}/answer`, {
        method: "POST", body: JSON.stringify({ answer, edition: game.edition, contentVersion: game.contentVersion, proposal: tool?.proposal?.() }),
      });
      if (activeGame !== game) return;
      game.attempts++;
      game.status = data.correct ? "solved" : "incorrect";
      game.explanations = data.explanations;
    } catch (error) {
      if (activeGame !== game) return;
      game.status = "ready";
      game.error = error;
    }
    const stillAnswering = form.contains(document.activeElement);
    submit.removeAttribute("aria-disabled");
    input.readOnly = submit.disabled = game.status === "solved";
    feedback.classList.add(game.status === "solved" ? "answer-correct" : "answer-incorrect");
    refresh();
    remember();
    if (!stillAnswering || playPanel.hidden) return;
    if (game.status === "solved") {
      result.focus({ preventScroll: true });
      result.scrollIntoView({ block: "start" });
    } else if (!planning && document.activeElement === submit && (!isLock || manualEntry.open) && input.type !== "hidden") {
      input.focus();
    }
  }
}

function closeSolo() {
  const previous = activeGame?.id;
  activeGame?.disposeTool?.();
  activeGame = null;
  saveSoloDraft(null);
  showGame(false);

  document.querySelector(`.cover-${previous} button`)?.focus({ preventScroll: true });
  missionSection.scrollIntoView({ block: "start" });
}

document.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener("click", event => {
  if (activeGame && link.hash !== "#main") {
    event.preventDefault();
    if (activeGame.status === "solved" || activeGame.status === "failed") closeSolo();
    else showGame(false, true);
    document.querySelector(link.hash)?.scrollIntoView({ block: "start" });
  }
}));
search.addEventListener("input", renderMissions);
categoryFilter.addEventListener("change", renderMissions);
backButton.addEventListener("click", closeSolo);
backButton.textContent = `← ${t("navigation.backToMissions")}`;
languageSelect.addEventListener("change", () => {
  setLocale(languageSelect.value);
});
window.addEventListener("fragment:localechange", () => {
  applyTranslations();
  backButton.textContent = `← ${t("navigation.backToMissions")}`;
  refreshPractice();
  if (!resumeButton.hidden) showGame(false, true);
  updateFeatured();
  updateCategories();
  if (catalogError) {
    missionCount.textContent = t("catalog.unavailable");
    loadError.querySelector("p").textContent = apiErrorMessage(catalogError);
    loadError.querySelector("button").textContent = t("catalog.retry");
  } else if (missions.length) renderMissions();
  else missionCount.textContent = t("catalog.loading");
  if (activeGame?.refresh) activeGame.refresh();
  else if (activeGame?.status === "opening") playContent.firstChild.textContent = t("solo.opening");
  else if (activeGame?.status === "failed") {
    playContent.firstChild.textContent = apiErrorMessage(activeGame.error);
    playContent.lastChild.textContent = t("catalog.retry");
  }
});
window.addEventListener("pagehide", () => activeGame?.remember?.());
applyTranslations();
loadMissions();

window.addEventListener("pagehide", () => activeGame?.stopTool?.());
