import { normalizeAnswer } from "./missions.js";

// Result text stays on the server until the submitted answer is accepted.
const solutions = {
  "midnight-library": {
    en: "The red journal is on shelf 2. The atlas is one shelf higher, on shelf 3.",
    fr: "Le journal rouge est sur l’étagère 2. L’atlas est juste au-dessus, sur l’étagère 3.",
    ja: "赤い日記帳は2番の棚にあり、地図帳はそのすぐ上の3番の棚にあります。",
  },
  "signal-garden": {
    en: "Alphabet positions 19, 20, 1 and 18 give S, T, A and R in order.",
    fr: "Les positions 19, 20, 1 et 18 dans l’alphabet donnent S, T, A et R.",
    ja: "アルファベットの19、20、1、18番目を順に読むと S、T、A、R になります。",
  },
  "lab-lock": {
    en: "With 4 in the middle, the outer digits sum to 9. Only 6 and 3 fit the two-to-one relationship.",
    fr: "Avec 4 au milieu, les deux autres chiffres ont pour somme 9. Seuls 6 et 3 respectent le rapport du double au simple.",
    ja: "中央が4なので、両端の和は9です。左が右の2倍になる組み合わせは6と3だけです。",
  },
  "lost-in-translation": {
    aliases: ["français", "francais", "le français", "フランス語"],
    en: "Only salut and hallo have five letters. Of their matching thank-yous, only merci contains r. The ticket is French.",
    fr: "Seuls salut et hallo comptent cinq lettres. Entre merci et danke, seul merci contient un r. Le billet est en français.",
    ja: "挨拶が5文字なのは salut と hallo。対応するお礼 merci と danke のうち r を含むのは merci なので、答えはフランス語です。",
  },
  "compile-club": {
    en: "Code has four letters. Adding 4 to 2 gives 6, then doubling gives 12.",
    fr: "Le mot « code » a quatre lettres. On ajoute 4 à 2 pour obtenir 6, puis on double pour obtenir 12.",
    ja: "「code」は4文字です。2に4を足した6を2倍すると12になります。",
  },
  "museum-route": {
    aliases: ["the telescope", "télescope", "le télescope", "望遠鏡"],
    en: "The notes put the fossil first and the painting last. The telescope must be the second exhibit.",
    fr: "Les notes placent le fossile en premier et la peinture en dernier. Le télescope est donc la deuxième exposition.",
    ja: "化石が最初で絵画が最後なので、2番目の展示は望遠鏡です。",
  },
};

export function evaluateAnswer(mission, normalizedAnswer) {
  const { aliases = [], ...explanations } = solutions[mission.id];
  const correct = [mission.answer, ...aliases].some(value => normalizeAnswer(value) === normalizedAnswer);
  return correct ? { correct, explanations } : { correct };
}
