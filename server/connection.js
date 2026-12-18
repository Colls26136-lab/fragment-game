import { traceCircuit } from "../src/circuit.js";

const local = (en, fr, ja) => ({ en, fr, ja });
const source = mask => ({ mask, role: "source", turns: 0 });
const receiver = mask => ({ mask, role: "receiver", turns: 0 });
const tile = (mask, turns) => ({ mask, turns });
const explanations = local(
  "Every receiver now has a path to the transmitter. Along each path, neighboring ports face one another.",
  "Chaque récepteur est relié à l’émetteur. Sur chaque trajet, les ports des modules voisins se font face.",
  "すべての受信機が送信機につながりました。経路上の隣り合うポートは互いに向き合っています。",
);
const clues = local(
  ["The transmitter supplies power. Rotate a module to align its copper ports with the ports next to it.", "Every receiver must be on the powered network. Black cells are blocked."],
  ["L’émetteur alimente le circuit. Tournez les modules pour aligner leurs contacts avec ceux des voisins.", "Tous les récepteurs doivent être alimentés. Les cases noires sont bloquées."],
  ["送信機が電力を供給します。モジュールを回して、隣同士の端子を合わせてください。", "すべての受信機に電力が届く必要があります。黒いマスには接続できません。"],
);

export const connectionMission = {
  id: "connection-lost", supportedPlayers: [1],
  title: "Connection Lost", category: "Circuits", difficulty: "Explorer · Thinker",
  description: "Rotate the circuit modules and restore the research station’s network.",
  prompt: "Power every receiver from the transmitter.",
  localizations: {
    fr: { title: "Connexion perdue", category: "Circuits", difficulty: "Exploration · Réflexion",
      description: "Tournez les modules pour rétablir le réseau de la station de recherche.", prompt: "Alimentez tous les récepteurs depuis l’émetteur." },
    ja: { title: "失われた接続", category: "回路", difficulty: "入門・標準",
      description: "回路モジュールを回転させ、研究基地のネットワークを復旧します。", prompt: "送信機からすべての受信機に電力を届けてください。" },
  },
};

export const connectionEditions = [
  { width: 3, tiles: [
      source(2), tile(3, 0), null,
      null, tile(5, 1), null,
      null, tile(3, 2), receiver(8),
    ] },
  { width: 4, tiles: [
      null, null, tile(3, 0), receiver(8),
      source(2), tile(5, 0), tile(11, 1), receiver(8),
      null, null, null, null,
    ] },
  { width: 4, tiles: [
      null, receiver(4), null, null,
      source(2), tile(11, 2), tile(3, 1), null,
      null, tile(3, 3), tile(15, 0), receiver(8),
      null, null, receiver(1), null,
    ] },
].map(tool => ({ tool, clues, explanations }));

export function evaluateConnection(edition, answer) {
  const { tool } = edition;
  if (answer.length !== tool.tiles.length || !/^[0-3]+$/.test(answer)) return { correct: false };
  const turns = Array.from(answer, Number);
  if (tool.tiles.some((tile, index) => (!tile || tile.role) && turns[index] !== 0)) return { correct: false };
  const correct = traceCircuit(tool, turns).complete;
  return correct ? { correct, explanations: edition.explanations } : { correct };
}
