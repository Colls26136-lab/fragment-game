const local = (en, fr, ja) => ({ en, fr, ja });

export const echoMission = {
  id: "echo",
  title: "Echo",
  category: "Rhythm and memory",
  difficulty: "Explorer · Thinker",
  description: "Follow the pulses of a silent music machine and restore its melody.",
  prompt: "Read the pulses and rebuild the missing melody.",
  supportedPlayers: [1],
  localizations: {
    fr: {
      title: "La mélodie disparue",
      category: "Rythme et mémoire",
      difficulty: "Exploration · Réflexion",
      description: "Suivez les impulsions d’une machine musicale et retrouvez sa mélodie.",
      prompt: "Observez les impulsions et reconstituez la mélodie.",
    },
    ja: {
      title: "消えたメロディー",
      category: "リズムと記憶",
      difficulty: "入門・標準",
      description: "音楽装置に残ったパルスを読み取り、メロディーを復元します。",
      prompt: "パルスを読み取り、消えたメロディーを再現してください。",
    },
  },
};

export const echoEditions = [
  {
    tool: {
      pads: ["a", "b", "c"],
      pulses: ["a", "c", "b", "c", "a"],
      beats: [1, 1, 1, 1, 1],
    },
    clues: local(
      ["Play the recording or reveal its pulses one at a time.", "Use the pads to recreate the five shapes in order."],
      ["Lancez l’enregistrement ou affichez les impulsions une à une.", "Rejouez les cinq formes dans l’ordre avec les touches."],
      ["記録を再生するか、パルスを1つずつ表示します。", "パッドを使って5つの図形を順番どおりに再現します。"],
    ),
    solution: ["a", "c", "b", "c", "a"],
    explanations: local(
      "The opening circle and triangle return in reverse after the central square.",
      "Le cercle et le triangle de l’ouverture reviennent dans l’ordre inverse après le carré central.",
      "最初の丸と三角は、中央の四角のあとに逆の順番で現れます。",
    ),
  },
  {
    tool: {
      pads: ["a", "b", "c", "d"],
      pulses: ["d", "a", "b", "d", "a", "b", "c"],
      beats: [1, 1, 2, 1, 1, 2, 2],
    },
    clues: local(
      ["The first three pulses form a motif that plays twice. The seventh pulse closes the recording.", "Match the order of the seven shapes. You can enter the sequence at your own pace."],
      ["Les trois premières impulsions forment un motif qui revient deux fois. La septième clôt l’enregistrement.", "Reproduisez l’ordre des sept formes à votre rythme."],
      ["最初の3つのパルスが2回繰り返され、7つ目のパルスで記録が終わります。", "7つの図形を順番どおりに入力します。入力の速さは自由です。"],
    ),
    solution: ["d", "a", "b", "d", "a", "b", "c"],
    explanations: local(
      "The diamond, circle and square sound twice. The triangle ends the recording.",
      "Le losange, le cercle et le carré sont joués deux fois. Le triangle termine l’enregistrement.",
      "ひし形、丸、四角が2回続き、最後に三角が鳴ります。",
    ),
  },
  {
    tool: {
      pads: ["a", "b", "c", "d"],
      pulses: ["b", null, "a", "d", "b", "c", null, "d"],
      beats: [1, 1, 1, 2, 1, 1, 1, 2],
    },
    clues: local(
      ["The machine recorded the same four-pulse motif twice. Damage erased one different pulse in each copy.", "Compare pulses one through four with pulses five through eight. Enter the full sequence, including both repaired shapes."],
      ["La machine a enregistré deux fois le même motif de quatre impulsions. Une impulsion différente a été effacée dans chaque copie.", "Comparez les impulsions un à quatre aux impulsions cinq à huit. Rejouez la séquence complète avec les deux formes retrouvées."],
      ["装置は同じ4つのパルスを2回記録しました。それぞれ異なる位置のパルスが消えています。", "1〜4番目と5〜8番目を比較して、消えた2つを補った順番ですべて入力します。"],
    ),
    solution: ["b", "c", "a", "d", "b", "c", "a", "d"],
    explanations: local(
      "Pulse six supplies the missing triangle at position two. Pulse three supplies the missing circle at position seven.",
      "La sixième impulsion donne le triangle manquant en deuxième position. La troisième donne le cercle manquant en septième position.",
      "6番目の三角で2番目を補い、3番目の丸で7番目を補います。",
    ),
  },
];

export function evaluateEcho(edition, answer) {
  const correct = answer === edition.solution.join(",");
  return correct ? { correct, explanations: edition.explanations } : { correct };
}
