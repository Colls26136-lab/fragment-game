import { bridgeNetwork } from "../src/bridge-network.js";

const local = (en, fr, ja) => ({ en, fr, ja });
const clues = local(
  ["The number beside each route is the cost of that bridge.", "Removing a bridge refunds its full cost. Connect every island to A."],
  ["Le nombre à côté de chaque liaison indique le coût du pont.", "Retirer un pont rembourse son coût. Reliez chaque île à l’île A."],
  ["各ルートの数字は橋の建設費です。", "橋を撤去すると費用が全額戻ります。すべての島をAにつなげてください。"],
);
export const islandsMission = {
  id: "islands", title: "Islands", category: "Network planning", difficulty: "Explorer · Thinker", supportedPlayers: [1],
  description: "Build bridges between islands on a limited budget.",
  prompt: "Connect every island without exceeding the construction budget.",
  localizations: {
    fr: { title: "Les îles séparées", category: "Planification", difficulty: "Exploration · Réflexion",
      description: "Construisez des ponts entre les îles avec un budget limité.", prompt: "Reliez toutes les îles sans dépasser le budget de construction." },
    ja: { title: "離れた島々", category: "都市計画", difficulty: "入門・標準",
      description: "限られた予算で島々に橋を架けます。", prompt: "予算内ですべての島をつなげてください。" },
  },
};
export const islandEditions = [
  { budget: 6, islands: [[17,24],[38,72],[65,23],[83,69]],
    routes: [[0,1,2],[0,2,4],[1,2,1],[1,3,5],[2,3,3],[0,3,7]] },
  { budget: 9, islands: [[15,27],[43,19],[76,31],[33,73],[75,77]],
    routes: [[0,1,3],[0,3,1],[1,2,2],[1,3,3],[2,3,4],[2,4,2],[3,4,3]] },
  { budget: 12, islands: [[14,29],[49,19],[81,26],[26,72],[53,76],[86,71]],
    routes: [[0,1,3],[0,3,2],[1,2,3],[1,3,2],[1,4,4],[2,5,2],[3,4,3],[4,5,3],[2,4,3]] },
].map(tool => ({ tool, clues }));
export function evaluateIslands(edition, answer) {
  const { tool } = edition;
  if (answer.length !== tool.routes.length || !/^[01]+$/.test(answer)) return { correct: false };
  const selected = Array.from(answer).flatMap((value, index) => value === "1" ? [index] : []);
  const network = bridgeNetwork(tool, selected);
  if (!network.complete) return { correct: false };
  const total = tool.budget - network.remaining;
  return { correct: true, explanations: local(
    `Every island can be reached from A. The bridges cost ${total} of the ${tool.budget} available credits.`,
    `Chaque île est accessible depuis A. Le réseau coûte ${total} crédits sur les ${tool.budget} disponibles.`,
    `Aからすべての島へ行けます。必要な費用は予算${tool.budget}のうち${total}です。`,
  ) };
}
