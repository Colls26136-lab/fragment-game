import { randomInt, randomUUID } from "node:crypto";

function possibleOuterDigits(factor, sum) {
  const options = [];
  for (let right = 0; factor * right <= 9; right++) {
    const left = factor * right;
    const middle = sum - left - right;
    if (middle >= 0 && middle <= 9) options.push({ left, middle, right });
  }
  return options;
}

// Both clue sets must leave more than one candidate on their own.
const puzzles = [];
for (const factor of [2, 3]) {
  for (let sum = 5; sum <= 20; sum++) {
    const options = possibleOuterDigits(factor, sum);
    if (options.length < 2) continue;
    for (const digits of options) {
      if (digits.left > 0 && digits.middle > 0) puzzles.push({ factor, sum, ...digits });
    }
  }
}

export function createCoopPuzzle() {
  const { left, middle, right, factor, sum } = puzzles[randomInt(puzzles.length)];
  return {
    variantId: "lab-lock-coop-" + randomUUID(),
    contentVersion: 1,
    answer: `${left}${middle}${right}`,
    clues: {
      en: [
        `The centre wheel stopped at ${middle}.`,
        `The left digit is ${factor} times the right digit.`,
        `All three digits add up to ${sum}.`,
      ],
      fr: [
        `La molette centrale s’est arrêtée sur ${middle}.`,
        `Le chiffre de gauche vaut ${factor} fois celui de droite.`,
        `La somme des trois chiffres vaut ${sum}.`,
      ],
      ja: [
        `中央のダイヤルは${middle}で止まっています。`,
        `左の数字は右の数字の${factor}倍です。`,
        `3つの数字の合計は${sum}です。`,
      ],
    },
    explanations: {
      en: `Remove the centre digit (${middle}) from the total. The remaining ${sum - middle} splits into ${factor + 1} equal parts. The right wheel takes one part (${right}) and the left takes ${factor} (${left}).`,
      fr: `Retirez le chiffre central (${middle}) du total. Partagez les ${sum - middle} unités restantes en ${factor + 1} parts égales. Une part donne le chiffre de droite (${right}) et ${factor} parts celui de gauche (${left}).`,
      ja: `合計から中央の${middle}を引くと${sum - middle}です。これを${factor + 1}等分すると、右は1つ分の${right}、左は${factor}つ分の${left}です。`,
    },
  };
}
