import { getLocale } from "./i18n/index.js";
import "./impostor.css";

const labels = {
  en: {
    title: "Case board", statements: "Witness statements", records: "Verified records", comparison: "Your finding",
    chooseStatement: "Select a statement", chooseRecord: "Attach a record", submit: "Check the finding",
    pieces: (selected, total) => `${selected} of ${total} records attached`,
  },
  fr: {
    title: "Dossier d’enquête", statements: "Témoignages", records: "Pièces vérifiées", comparison: "Votre constat",
    chooseStatement: "Choisissez un témoignage", chooseRecord: "Joignez une pièce", submit: "Vérifier le constat",
    pieces: (selected, total) => `${selected} pièce${selected > 1 ? "s" : ""} jointe${selected > 1 ? "s" : ""} sur ${total}`,
  },
  ja: {
    title: "調査ファイル", statements: "目撃証言", records: "確認済みの資料", comparison: "照合結果",
    chooseStatement: "証言を選んでください", chooseRecord: "資料を添付してください", submit: "照合結果を確認",
    pieces: (selected, total) => `${total}件のうち${selected}件を添付済み`,
  },
};
const copy = () => labels[getLocale()];
const translate = value => value[getLocale()];
export const impostorSubmitLabel = () => copy().submit;

function element(tag, className, text = "") {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.textContent = text;
  return node;
}

export function impostorTool(input, saved, { title, intro, count, statements, records }) {
  const statementById = new Map(statements.map(value => [value.id, value]));
  const recordById = new Map(records.map(value => [value.id, value]));
  let statement = statementById.has(saved?.statement) ? saved.statement : "";
  const previouslyAttached = Array.isArray(saved?.records) ? saved.records.filter(id => recordById.has(id)) : [];
  let attached = [...new Set(previouslyAttached)].slice(0, count);

  const panel = element("fieldset", "case-dossier");
  const legend = element("legend", "");
  const cover = element("div", "case-intro");
  const name = element("strong", "");
  const briefing = element("p", "");
  cover.append(name, briefing);
  panel.append(legend, cover);

  const columns = element("div", "case-columns");
  const testimony = makeColumn("statements", statements, true);
  const evidence = makeColumn("records", records, false);
  columns.append(testimony.column, evidence.column);
  panel.append(columns);

  const finding = element("div", "case-finding");
  finding.setAttribute("role", "status");
  const findingTitle = element("strong", "");
  const summary = element("span", "case-selection");
  const progress = element("span", "case-progress");
  finding.append(findingTitle, summary, progress);
  panel.append(finding);

  function makeColumn(label, documents, isStatement) {
    const column = element("section", isStatement ? "case-testimony" : "case-records");
    const heading = element("h3", "");
    heading.id = "case-" + label;
    column.setAttribute("aria-labelledby", heading.id);
    column.append(heading);
    const cards = documents.map((record, index) => {
      const button = element("button", "case-card");
      button.type = "button";
      button.dataset.document = record.id;
      button.setAttribute("aria-pressed", "false");
      const label = element("span", "case-card-label");
      const mark = element("span", "case-card-mark", isStatement ? record.title.en[0] : String(index + 1).padStart(2, "0"));
      mark.setAttribute("aria-hidden", "true");
      const title = element("strong", "");
      const text = element("span", "case-document");
      label.append(mark, title);
      button.append(label, text);
      button.onclick = () => {
        if (input.readOnly) return;
        if (isStatement) statement = statement === record.id ? "" : record.id;
        else if (attached.includes(record.id)) attached = attached.filter(id => id !== record.id);
        else if (attached.length < count) attached.push(record.id);
        else return;
        updateAnswer();
        input.dispatchEvent(new Event("input", { bubbles: true }));
        refresh();
      };
      column.append(button);
      return { record, button, title, text, isStatement };
    });
    return { column, heading, cards };
  }
  const statementTitle = () => statement ? translate(statementById.get(statement).title) : copy().chooseStatement;
  const recordTitles = () => attached.length ? attached.map(id => translate(recordById.get(id).title)).join(" + ") : copy().chooseRecord;
  function updateAnswer() {
    input.value = statement && attached.length === count ? [statement, ...attached].join(",") : "";
  }
  updateAnswer();

  function refresh() {
    panel.disabled = input.readOnly;
    legend.textContent = copy().title;
    name.textContent = translate(title);
    briefing.textContent = translate(intro);
    testimony.heading.textContent = copy().statements;
    evidence.heading.textContent = copy().records;
    for (const { record, button, title, text, isStatement } of [...testimony.cards, ...evidence.cards]) {
      const active = isStatement ? statement === record.id : attached.includes(record.id);
      title.textContent = translate(record.title);
      text.textContent = translate(record.text);
      button.setAttribute("aria-pressed", String(active));
      if (!isStatement) button.setAttribute("aria-disabled", String(!active && attached.length === count));
    }
    findingTitle.textContent = copy().comparison;
    summary.textContent = statementTitle() + " ↔ " + recordTitles();
    progress.textContent = copy().pieces(attached.length, count);
  }

  return {
    panel, refresh,
    state: () => ({ statement, records: [...attached] }),
    proposal: () => ({ statement, records: [...attached] }),
    answerLabel: () => statementTitle() + " ↔ " + recordTitles(),
  };
}
