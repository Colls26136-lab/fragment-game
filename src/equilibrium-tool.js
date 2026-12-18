import { cityIndicators, simulateCity } from "../shared/city.js";
import { formatNumber, getLocale } from "./i18n/index.js";
import "./equilibrium.css";

const resources = {
  en: {
    submit: "Approve the city plan", projects: "Infrastructure", credit: "credits",
    budget: "Credits remaining", needs: "Community needs",
    water: "Water", energy: "Energy", education: "Education", mobility: "Mobility", environment: "Habitat",
    goals: (done, total) => `${done} of ${total} needs met`,
  },
  fr: {
    submit: "Valider le plan de la ville", projects: "Infrastructures", credit: "crédits",
    budget: "Crédits restants", needs: "Besoins de la ville",
    water: "Eau", energy: "Énergie", education: "Éducation", mobility: "Mobilité", environment: "Habitat",
    goals: (done, total) => `${done} / ${total} besoins couverts`,
  },
  ja: {
    submit: "計画を確定", projects: "施設", credit: "クレジット",
    budget: "残り予算", needs: "まちのニーズ",
    water: "水", energy: "電力", education: "教育", mobility: "交通", environment: "環境",
    goals: (done, total) => `達成した目標 ${done} / ${total}`,
  },
};
const glyphs = { water: "≈", energy: "ϟ", education: "▤", mobility: "⇄", environment: "✤" };
const copy = () => resources[getLocale()];
export const equilibriumSubmitLabel = () => copy().submit;

function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
}

export function equilibriumTool(input, saved, board) {
  const selections = Array(board.projects.length).fill(0);
  const savedSelections = saved?.selections;
  if (Array.isArray(savedSelections) && savedSelections.length === selections.length
    && savedSelections.every(value => value === 0 || value === 1)
    && simulateCity(board, savedSelections).balance >= 0) {
    selections.splice(0, selections.length, ...savedSelections);
  }
  input.value = selections.join("");
  const panel = element("fieldset", "city-panel");
  const title = element("legend", "");
  const summary = element("div", "city-summary");
  const budgetTitle = element("span", "city-budget-title");
  const balanceText = element("strong", "city-balance");
  const budget = element("p", "city-budget");
  const status = element("p", "visually-hidden");
  status.setAttribute("role", "status");
  budget.append(budgetTitle, balanceText);
  summary.append(budget, status);
  const miniature = element("div", "city-miniature");
  miniature.setAttribute("aria-hidden", "true");
  const parkland = element("div", "city-parkland");
  const cityBuildings = element("div", "city-buildings");
  cityBuildings.style.setProperty("--city-plots", board.projects.length);
  miniature.append(parkland, cityBuildings);
  const needsTitle = element("h3", "city-needs-title");
  needsTitle.id = "city-needs-title";
  const needs = element("dl", "city-needs");
  needs.setAttribute("aria-labelledby", needsTitle.id);
  const metrics = cityIndicators.map(key => {
    const item = element("div", "city-metric");
    item.dataset.sector = key;
    const term = element("dt", "");
    const reading = element("dd", "");
    item.append(term, reading);
    needs.append(item);
    return { key, item, term, reading };
  });
  const projects = element("div", "city-projects");
  const projectsTitle = element("h3", "city-projects-title");
  projectsTitle.id = "city-projects-title";
  projects.setAttribute("role", "group");
  projects.setAttribute("aria-labelledby", projectsTitle.id);
  let stats;
  const blocks = board.projects.map(project => {
    const plot = element("div", "city-plot");
    const block = element("span", "city-block", glyphs[project.icon]);
    plot.dataset.sector = project.icon;
    plot.append(block);
    cityBuildings.append(plot);
    return plot;
  });
  const controls = board.projects.map((project, index) => {
    const button = element("button", "city-project");
    button.type = "button";
    button.dataset.sector = project.icon;
    const symbol = element("span", "city-project-symbol", glyphs[project.icon]);
    symbol.setAttribute("aria-hidden", "true");
    const name = element("span", "city-project-name");
    const cost = element("span", "city-project-cost");
    const impacts = element("span", "city-project-impacts");
    button.append(symbol, name, cost, impacts);
    button.onclick = () => {
      if (input.readOnly || (!selections[index] && stats.balance < project.cost)) return;
      selections[index] = 1 - selections[index];
      input.value = selections.join("");
      input.dispatchEvent(new Event("input", { bubbles: true }));
      refresh();
    };
    projects.append(button);
    return { button, name, cost, impacts };
  });
  panel.append(title, summary, miniature, needsTitle, needs, projectsTitle, projects);

  function refresh() {
    const text = copy();
    stats = simulateCity(board, selections);
    panel.disabled = input.readOnly;
    title.textContent = board.title[getLocale()];
    budgetTitle.textContent = text.budget;
    balanceText.textContent = `${formatNumber(stats.balance)} / ${formatNumber(board.budget)}`;
    const announcement = `${text.budget} ${balanceText.textContent}. ${text.goals(stats.ready, cityIndicators.length)}.`;
    if (status.textContent !== announcement) status.textContent = announcement;
    needsTitle.textContent = text.needs;
    projectsTitle.textContent = text.projects;
    for (const { key, item, term, reading } of metrics) {
      const meets = stats.values[key] >= board.targets[key];
      item.dataset.meets = meets;
      term.textContent = text[key];
      reading.textContent = `${formatNumber(stats.values[key])} / ${formatNumber(board.targets[key])}`;
    }
    controls.forEach(({ button, name, cost, impacts }, index) => {
      const project = board.projects[index];
      const built = selections[index] === 1;
      const blocked = !built && stats.balance < project.cost;
      button.setAttribute("aria-pressed", String(built));
      button.setAttribute("aria-disabled", String(blocked));
      blocks[index].dataset.built = built;
      name.textContent = project.name[getLocale()];
      cost.textContent = `${formatNumber(project.cost)} ${text.credit}`;
      const effects = Object.entries(project.effects);
      impacts.replaceChildren(...effects.map(([key, change]) => {
        const value = formatNumber(change, { signDisplay: "always" });
        return element("span", "city-project-impact", `${text[key]} ${value}`);
      }));
    });
  }

  return {
    panel, refresh,
    state: () => ({ selections: [...selections] }),
    answerLabel: () => copy().goals(stats.ready, cityIndicators.length),
  };
}
