import { traceOptics } from "../shared/optics.js";

const local = (en, fr, ja) => ({ en, fr, ja });
const tile = (x, y) => ({ x, y });
const source = (x, y, direction) => ({ x, y, direction });
const prompt = local("Turn the mirrors until every crystal lights up.", "Orientez les miroirs pour allumer tous les cristaux.", "鏡を回して、すべての結晶に光を当ててください。");

export const prismMission = {
  id: "prism", title: "Prism", category: "Connect", difficulty: "Explorer · Thinker",
  description: "Guide beams through rotating mirrors and bring the crystal chamber to life.",
  prompt: prompt.en, supportedPlayers: [1],
  localizations: {
    fr: {
      title: "Le chemin de la lumière", category: "Relier", difficulty: "Exploration · Réflexion",
      description: "Orientez les miroirs pour conduire la lumière jusqu’aux cristaux.",
      prompt: prompt.fr,
    },
    ja: {
      title: "光の道", category: "つなぐ", difficulty: "入門・標準",
      description: "鏡を回して光を導き、結晶の部屋を目覚めさせます。",
      prompt: prompt.ja,
    },
  },
};

export const prismEditions = [
  {
    tool: {
      title: local("The sleeping crystal", "Le cristal endormi", "眠れる結晶"),
      width: 5, height: 5,
      sources: [source(0, 2, "e")], mirrors: [tile(2, 2), tile(2, 0)],
      obstacles: [], targets: [tile(4, 0)], initial: [0, 0],
    },
    clues: local(
      ["Each diagonal mirror turns the beam by a quarter turn. A beam entering from the left turns up on / and down on \\.", "The chamber has a passage along its top edge."],
      ["Chaque miroir dévie le faisceau d’un quart de tour. Un rayon qui arrive de la gauche monte sur / et descend sur \\.", "La lumière peut passer le long de la rangée du haut."],
      ["鏡に当たると光は90度曲がります。左から来た光は「/」で上へ、「\\」で下へ曲がります。", "盤面の一番上に光の通り道があります。"],
    ),
    explanations: local(
      "Both mirrors use /. The lower mirror sends the beam up. The upper mirror sends it right into the crystal.",
      "Les deux miroirs sont orientés en /. Celui du bas renvoie le faisceau vers le haut. Celui du haut le renvoie vers la droite, jusqu’au cristal.",
      "どちらの鏡も「/」です。下の鏡は光を上に、上の鏡は光を右の結晶へ導きます。",
    ),
  },
  {
    tool: {
      title: local("The shuttered hall", "La galerie des volets", "遮光板の回廊"),
      width: 6, height: 6,
      sources: [source(0, 4, "e")],
      mirrors: [tile(2, 4), tile(2, 2), tile(0, 2), tile(0, 1), tile(4, 4)],
      obstacles: [tile(2, 5), tile(4, 2), tile(0, 3), tile(1, 0)],
      targets: [tile(5, 1)], initial: [0, 1, 1, 0, 0],
    },
    clues: local(
      ["The square shutters absorb incoming light. Use the left edge as a passage to the upper gallery.", "A mirror outside the lit path can face either way."],
      ["Les volets carrés arrêtent la lumière. Longez le bord gauche pour atteindre la galerie supérieure.", "Un miroir hors du trajet peut rester dans l’une ou l’autre position."],
      ["四角い遮光板に当たると光は止まります。左端を通って上の回廊へ導きましょう。", "光が当たらない鏡は、どちらの向きでも構いません。"],
    ),
    explanations: local(
      "The lower mirror sends the light up, then the central one sends it left to the wall. The wall mirrors carry it up and across the upper gallery. The spare mirror never sees the beam.",
      "Le miroir du bas renvoie la lumière vers le haut. Le miroir central la renvoie à gauche, jusqu’au mur. Les deux miroirs du mur l’envoient vers le haut puis à travers la galerie. Le miroir de côté reste hors du trajet.",
      "下の鏡で光を上に、中央の鏡で左の壁へ送ります。壁際の2枚で光は上へ、次に右へ曲がります。残りの鏡には光が届きません。",
    ),
  },
  {
    tool: {
      title: local("The crossed rays", "Les rayons croisés", "交差する光"),
      width: 6, height: 6,
      sources: [source(0, 1, "e"), source(5, 2, "w")],
      mirrors: [tile(2, 1), tile(2, 4), tile(1, 2), tile(1, 0)],
      obstacles: [tile(1, 3), tile(2, 0), tile(1, 4)],
      targets: [tile(5, 4), tile(0, 0)], initial: [1, 1, 1, 1],
    },
    clues: local(
      ["The sources fire from opposite sides. Every diamond crystal needs a beam.", "Two beams can cross on an empty tile without changing direction."],
      ["Les sources éclairent depuis des côtés opposés. Chaque cristal en losange doit recevoir un rayon.", "Deux rayons peuvent se croiser sur une case libre sans changer de direction."],
      ["2つの光源は反対側から光を出します。ひし形の結晶すべてに光を当てましょう。", "何もないマスで光が交差しても、進む向きは変わりません。"],
    ),
    explanations: local(
      "The left source turns down and then right. The right source turns up and then left. The beams cross without interfering and light one crystal each.",
      "Le rayon de gauche tourne vers le bas puis à droite. Celui de droite tourne vers le haut puis à gauche. Ils se croisent sans dévier et éclairent chacun un cristal.",
      "左の光は下、次に右へ進みます。右の光は上、次に左へ進みます。光は交差しても曲がらず、それぞれの結晶に届きます。",
    ),
  },
];

export function evaluatePrism(edition, answer) {
  const board = edition.tool;
  if (answer.length !== board.mirrors.length || !/^[01]+$/.test(answer)) return { correct: false };
  return traceOptics(board, Array.from(answer, Number)).lit.size === board.targets.length
    ? { correct: true, explanations: edition.explanations } : { correct: false };
}
