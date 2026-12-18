const rooms = [
  { id: "A", floor: 1, wing: "east" },
  { id: "B", floor: 2, wing: "east" },
  { id: "C", floor: 2, wing: "west" },
  { id: "D", floor: 3, wing: "west" },
];

// The displayed records and the authoritative rule set describe the same floor plan.
export function atlasCandidates(locations) {
  return locations.filter(({ floor, wing }) => floor !== 1 && wing === "west" && floor !== 3);
}

export const floorPlanEdition = {
  answers: atlasCandidates(rooms).map(room => room.id),
  tool: { rooms },
  prompt: {
    en: "Which room held the atlas just before midnight?",
    fr: "Dans quelle salle se trouvait l’atlas juste avant minuit ?",
    ja: "真夜中の直前、地図帳はどの部屋にありましたか？",
  },
  clues: {
    en: ["Loan register · The atlas was transferred off the first floor.", "Witness note · I saw the atlas carried into the west wing.", "Access record · The third floor was sealed that evening."],
    fr: ["Registre des prêts · L’atlas a quitté le niveau 1.", "Témoignage · J’ai vu passer l’atlas dans l’aile ouest.", "Registre d’accès · Le niveau 3 était condamné ce soir-là."],
    ja: ["貸出記録 · 地図帳は1階から移されました。", "目撃証言 · 地図帳が西棟に運ばれるのを見ました。", "入退室記録 · その夜、3階は閉鎖されていました。"],
  },
  explanations: {
    en: "The loan register rules out A. The witness places the atlas in the west wing, leaving C and D. With the third floor sealed, C is the only room left.",
    fr: "Le registre écarte A. Le témoignage situe l’atlas dans l’aile ouest, où restent C et D. La fermeture du niveau 3 écarte D. Il reste la salle C.",
    ja: "貸出記録からAは除外されます。西棟にあるのはCとDです。3階は閉鎖されていたため、残るのはCです。",
  },
};
