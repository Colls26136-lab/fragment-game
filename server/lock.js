// Guest replay editions are stable so a tab can reopen the same puzzle after a refresh.
const editions = [
  { middle: 4, last: 3, factor: 2 },
  { middle: 5, last: 2, factor: 3 },
  { middle: 1, last: 4, factor: 2 },
];

export function lockEdition(value = "0") {
  if (value === 3 || value === "3") return {
    answer: "246",
    clues: {
      en: ["The three wheels add up to 12.", "The centre digit exceeds the left digit by 2.", "The right digit is three times the left digit."],
      fr: ["Les trois chiffres ont pour somme 12.", "Le chiffre central dépasse celui de gauche de 2.", "Le chiffre de droite vaut trois fois celui de gauche."],
      ja: ["3つの数字の合計は12です。", "中央の数字は左より2大きいです。", "右の数字は左の3倍です。"],
    },
    explanations: {
      en: "Subtract the extra 2 from the total. The remaining 10 contains five equal shares. One share is 2, so the wheels read 2, 4 and 6.",
      fr: "Retirez les 2 unités supplémentaires du centre. Les 10 unités restantes se répartissent en cinq parts égales. Chaque part vaut 2, ce qui donne 2, 4 et 6.",
      ja: "中央に加えた2を合計から引くと10です。これは左の数字の5倍なので、左から2、4、6です。",
    },
  };
  if (!["0", "1", "2"].includes(String(value))) return null;
  const { middle, last, factor } = editions[Number(value)];
  const first = last * factor;
  const sum = middle + first + last;
  const clues = {
    en: [`The centre wheel stopped at ${middle}.`, `The left digit is ${factor} times the right digit.`, `The three digits add up to ${sum}.`],
    fr: [`La molette centrale est arrêtée sur ${middle}.`, `Le chiffre de gauche vaut ${factor} fois celui de droite.`, `La somme des trois chiffres est ${sum}.`],
    ja: [`中央のダイヤルは${middle}で止まっています。`, `左の数字は右の数字の${factor}倍です。`, `3つの数字の合計は${sum}です。`],
  };
  const explanations = {
    en: `With ${middle} in the centre, the outer digits total ${sum - middle}. Split that into ${factor + 1} equal parts. The right wheel takes one part (${last}) and the left takes ${factor} (${first}).`,
    fr: `Avec ${middle} au centre, il reste ${sum - middle} pour les deux autres chiffres. Divisez cette somme en ${factor + 1} parts égales. À droite, une part donne ${last}. À gauche, ${factor} parts donnent ${first}.`,
    ja: `中央が${middle}なので両端の和は${sum - middle}。これを${factor + 1}等分すると、右は1つ分の${last}、左は${factor}つ分の${first}になります。`,
  };
  return { answer: [first, middle, last].join(""), clues, explanations };
}
