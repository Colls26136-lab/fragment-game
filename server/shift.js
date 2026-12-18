import { matchesSilhouette } from "../src/shift-grid.js";

const local = (en, fr, ja) => ({ en, fr, ja });
const triomino = [[0, 0], [0, 1], [1, 0]];

export const shiftMission = {
  id: "shift", title: "Shift", category: "Spatial reasoning", difficulty: "Explorer · Thinker",
  description: "Rotate the fragments of a sculpture and fit them into its silhouette.",
  prompt: "Fit each piece inside the silhouette without overlap.", fragments: [], supportedPlayers: [1],
  localizations: {
    fr: {
      title: "La géométrie impossible", category: "Raisonnement spatial", difficulty: "Exploration · Réflexion",
      description: "Faites pivoter les fragments d’une sculpture et assemblez-les dans sa silhouette.",
      prompt: "Assemblez les pièces dans la silhouette, sans les superposer.", fragments: [],
    },
    ja: {
      title: "不思議な幾何学", category: "空間推理", difficulty: "入門・標準",
      description: "彫刻の破片を回転させ、輪郭にぴたりとはめ込みます。",
      prompt: "ピースを重ねずに、輪郭をすき間なく埋めてください。", fragments: [],
    },
  },
};

function edition(title, target, pieces, explanations) {
  return { tool: { title, target, pieces: pieces.map((cells, index) => ({ id: "ABCD"[index], cells })) }, explanations };
}

export const shiftEditions = [
  edition(local("The broken seal", "Le sceau brisé", "割れた封印"),
    ["##.", "###", "..#"],
    [triomino, triomino],
    local("The top pair and the bottom-right corner each need an L. Rotate one piece to meet the other in the middle.",
      "Il faut un L pour les deux cases supérieures et un autre pour le coin inférieur droit. Faites pivoter l’une des pièces pour raccorder les deux au milieu.",
      "上の2マスと右下の角にはそれぞれL字が必要です。片方を回転させると、中央でつながります。")),
  edition(local("The split arch", "L’arche fendue", "割れたアーチ"),
    ["..#.", "####", "##..", "###."],
    [
      [[0, 0], [0, 1], [0, 2]],
      [[0, 0], [0, 1], [0, 2], [1, 1]],
      triomino,
    ],
    local("The crossbar reaches along the wide middle row and into the lone top cell. The straight piece and the elbow complete the base.",
      "La barre du T occupe la rangée du milieu et sa branche remplit la case isolée en haut. La barre droite et le coude complètent la base.",
      "T字の横棒は広い中央の列に入り、突起は上の1マスに収まります。直線とL字で土台が完成します。")),
  edition(local("The courtyard mosaic", "La mosaïque de la cour", "中庭のモザイク"),
    ["#####", "#...#", "..###", ".####", "...##"],
    [
      [[0, 0], [0, 1], [0, 2], [0, 3], [1, 0]],
      [[0, 0], [1, 0], [2, 0]],
      [[0, 1], [0, 2], [1, 0], [1, 1]],
      [[0, 0], [0, 1], [1, 0], [1, 1]],
    ],
    local("The long corner follows the upper edge. The three-cell bar joins it to the lower section. The square closes the bottom-right corner and the zigzag fills the remaining notch.",
      "Le grand coude longe le bord supérieur. La barre de trois cases le relie à la partie basse. Le carré ferme l’angle inférieur droit et le zigzag comble l’encoche restante.",
      "大きなL字は上辺に沿います。3マスの棒が下側につなぎ、正方形が右下の角、ジグザグが残りのくぼみに収まります。")),
];

export function evaluateShift(edition, proposal) {
  const correct = matchesSilhouette(edition.tool, proposal);
  return correct ? { correct, explanations: edition.explanations } : { correct };
}
