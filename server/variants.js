// Published Solo editions are append-only. Edition zero preserves the original puzzle.
import { boardGames } from "./board-games.js";
import { evaluateBoardProposal } from "./board-proposals.js";
import { floorPlanEdition } from "./library.js";
import { lockEdition } from "./lock.js";
import { normalizeAnswer } from "./missions.js";
import { evaluateAnswer } from "./solutions.js";

const locales = ["en", "fr", "ja"];
const local = (en, fr, ja) => ({ en, fr, ja });
const names = {
  fossil: ["fossil", "fossile", "化石"],
  painting: ["painting", "peinture", "絵画"],
  telescope: ["telescope", "télescope", "望遠鏡"],
};
function route(order) {
  const [a,b,c] = order.map(stop => names[stop]);
  return {
    route: order,
    answers: [...b, "the " + b[0], (order[1] === "painting" ? "la " : "le ") + b[1]],
    clues: local(
      [`The ${a[0]} is visited immediately before the ${b[0]}.`, `The ${c[0]} is not first.`],
      [`Sur le carnet, « ${a[1]} » précède immédiatement « ${b[1]} ».`, `La visite ne commence pas par « ${c[1]} ».`],
      [`${a[2]}のすぐ後に${b[2]}を見ます。`, `最初の展示は${c[2]}ではありません。`]),
    explanations: local(`The adjacent pair must come first because the ${c[0]} cannot start the route. The second stop is the ${b[0]}.`,
      `Puisque « ${c[1]} » ne peut pas ouvrir la visite, la paire occupe les deux premières places. « ${b[1]} » vient en deuxième.`,
      `${c[2]}は最初ではないので、連続する2つの展示が先です。2番目は${b[2]}です。`),
  };
}
function program(start, word) {
  const middle = start + word.length;
  const total = middle * 2;
  const calculation = `(${start} + ${word.length}) × 2 = ${total}`;
  return { answers: [String(total)], tool: { start, word },
    clues: local([`Start with ${start}.`, `Add the letter count of “${word}”.`, "Double the register before printing."],
      [`Commencez avec ${start}.`, `Ajoutez le nombre de lettres de « ${word} ».`, "Doublez le registre avant l’affichage."],
      [`初期値は${start}です。`, `「${word}」の文字数を足します。`, "表示する前に値を2倍します。"]),
    explanations: local(`The register reaches ${middle} before doubling. ${calculation}.`,
      `Le registre vaut ${middle} avant le doublement. ${calculation}.`, `2倍する直前の値は${middle}です。計算式は ${calculation}。`) };
}
function archive(red, offset) {
  const above = offset === 1;
  const relation = local(above ? "above" : "below", above ? "au-dessus" : "au-dessous", above ? "上" : "下");
  const shelf = red + offset;
  return { answers: [String(shelf)], clues: local(
    ["Shelves are numbered 1 to 4 from the floor up.", `The journal is on shelf ${red}.`, `The atlas is exactly one shelf ${relation.en} the journal.`],
    ["Les étagères sont numérotées de 1 à 4 en partant du sol.", `Le journal occupe l’étagère ${red}.`, `L’atlas se trouve une étagère ${relation.fr} du journal.`],
    ["棚は下から1〜4番です。", `日記帳は${red}番の棚です。`, `地図帳は日記帳の1段${relation.ja}にあります。`]),
    explanations: local(`One shelf ${relation.en} shelf ${red} is shelf ${shelf}.`, `Une étagère ${relation.fr} de la ${red} donne la ${shelf}.`, `${red}番の1段${relation.ja}は${shelf}番です。`) };
}
function ticket(italian) {
  const pair = italian ? "ciao / grazie" : "hallo / danke";
  return { answers: italian ? ["Italian","italien","italiano","イタリア語"] : ["German","allemand","Deutsch","ドイツ語"],
    clues: local(["Phrasebook: salut / merci (French), hallo / danke (German), hola / gracias (Spanish), ciao / grazie (Italian).",
      italian ? "The greeting has four letters." : "The greeting has five letters.", italian ? "The thanks ends in e." : "The thanks begins with d."],
      ["Guide : salut / merci (français), hallo / danke (allemand), hola / gracias (espagnol), ciao / grazie (italien).",
      italian ? "La salutation compte quatre lettres." : "La salutation compte cinq lettres.", italian ? "Le remerciement finit par e." : "Le remerciement commence par d."],
      ["会話帳：salut / merci（フランス語）、hallo / danke（ドイツ語）、hola / gracias（スペイン語）、ciao / grazie（イタリア語）。",
      italian ? "挨拶は4文字です。" : "挨拶は5文字です。", italian ? "お礼は e で終わります。" : "お礼は d で始まります。"]),
    explanations: local(`Only ${pair} matches both pieces of the ticket.`, `Seule la paire « ${pair} » correspond aux deux fragments du billet.`, `両方の手がかりに合うのは ${pair} だけです。`) };
}
function signal(word, frequencyTenths, transmission) {
  const frequency = frequencyTenths / 10;
  const scale = 'A .-   D -..   E .   N -.   O ---   R .-.   S ...   T -';
  return { answers: [word], tool: { frequencyTenths, transmission },
    clues: local([`Tune to ${frequency.toFixed(1)} MHz to intercept four Morse groups.`, scale, "Read the groups from left to right."],
      [`Réglez le récepteur sur ${frequency.toFixed(1).replace(".", ",")} MHz pour capter quatre groupes en morse.`, scale, "Lisez les groupes de gauche à droite."],
      [`${frequency.toFixed(1)} MHz に合わせると4つのモールス符号を受信できます。`, scale, "符号を左から順に読んでください。"]),
    explanations: local(`At ${frequency} MHz, ${transmission} spells ${word}.`, `À la fréquence indiquée, ${transmission} donne ${word}.`, `指定の周波数で受信した ${transmission} は ${word} を表します。`) };
}
const targetProgram = {
  tool: { start: 2, target: 9 },
  answers: ["9"],
  prompt: local("Arrange the three operations to reach 9.", "Ordonnez les trois opérations pour atteindre 9.", "3つの演算を並べ替えて、9にしてください。"),
  clues: local(
    ["The register begins at 2.", "Fit each operation into the program exactly once.", "The display must finish at 9."],
    ["Le registre part de 2.", "Utilisez chaque opération une seule fois.", "L’afficheur doit indiquer 9 à la fin."],
    ["初期値は2です。", "各演算を1回ずつ使います。", "最後に9を表示してください。"]),
  explanations: local("Add 3 to reach 5, double to reach 10, then subtract 1 to reach 9.",
    "Ajoutez 3 pour obtenir 5, doublez pour atteindre 10, puis retranchez 1 pour obtenir 9.",
    "3を足して5、2倍して10、最後に1を引いて9になります。"),
};

const extra = {
  "midnight-library": [archive(3, 1), archive(2, -1), floorPlanEdition],
  "museum-route": [route(["telescope","painting","fossil"]), route(["painting","fossil","telescope"])],
  "compile-club": [program(5, "loop"), program(4, "vector"), targetProgram],
  "lost-in-translation": [ticket(false), ticket(true)],
  "signal-garden": [signal("NORD", 985, "-. / --- / .-. / -.."), signal("ROSE", 992, ".-. / --- / ... / .")],
};
export function editionCount(id) {
  if (id === "lab-lock") return 4;
  return boardGames.get(id)?.editions.length ?? (1 + (extra[id]?.length ?? 0));
}
export function soloEdition(mission, value) {
  if (!["number", "string"].includes(typeof value) || !/^\d$/.test(String(value)) || Number(value) >= editionCount(mission.id)) return null;
  const index = Number(value);
  const board = boardGames.get(mission.id);
  let variant = board?.editions[index] ?? extra[mission.id]?.[index - 1];
  if (mission.id === "lab-lock") {
    const lock = lockEdition(index);
    variant = { answers: [lock.answer], ...lock };
  }
  return {
    variantId: mission.id + "-" + index, contentVersion: 1, tool: variant?.tool, prompt: variant?.prompt,
    clues: variant?.clues ?? Object.fromEntries(locales.map(lang => [lang, mission.localizations?.[lang]?.fragments ?? mission.fragments])),
    evaluateProposal(proposal) {
      if (board) return board.evaluateProposal?.(variant, proposal) ?? { correct: false };
      if (mission.id === "lost-in-translation") return this.evaluateTicket(proposal);
      return evaluateBoardProposal(mission.id, proposal, { tool: variant?.tool, route: variant?.route, evaluate: this.evaluate });
    },
    evaluateTicket(proposal) {
      const expected = [["salut", "merci", "fr"], ["hallo", "danke", "de"], ["ciao", "grazie", "it"]][index];
      if (mission.id !== "lost-in-translation" || !Array.isArray(proposal) || proposal.length !== expected.length ||
          !expected.every((part, position) => part === proposal[position])) return { correct: false };
      return this.evaluate(normalizeAnswer(["french", "german", "italian"][index]));
    },
    evaluate(answer) {
      if (board) return board.evaluate?.(variant, answer) ?? { correct: false };
      if (!variant) return evaluateAnswer(mission, answer);
      return variant.answers.some(value => normalizeAnswer(value) === answer)
        ? { correct: true, explanations: variant.explanations } : { correct: false };
    },
  };
}
