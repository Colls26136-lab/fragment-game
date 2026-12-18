const translated = (en, fr, ja) => ({ en, fr, ja });
const event = (id, icon, en, fr, ja) => ({ id, icon, name: translated(en, fr, ja) });

export const chronosMission = {
  id: "chronos",
  title: "Chronos",
  category: "Solve",
  difficulty: "Explorer · Thinker",
  description: "Piece together scrambled event logs and restore the timeline.",
  prompt: "Put the events in order from earliest to latest.",
  supportedPlayers: [1],
  localizations: {
    fr: {
      title: "Le temps brisé",
      category: "Résoudre",
      difficulty: "Exploration · Réflexion",
      description: "Recoupez les fragments de journaux pour rétablir la chronologie.",
      prompt: "Classez les événements du plus ancien au plus récent.",
    },
    ja: {
      title: "壊れた時間",
      category: "解く",
      difficulty: "入門・標準",
      description: "ばらばらになった記録を読み解き、時間の流れを復元します。",
      prompt: "出来事を古い順に並べてください。",
    },
  },
};

export const chronosEditions = [
  {
    tool: {
      title: translated("The silent station", "La station silencieuse", "沈黙の観測所"),
      intro: translated(
        "A time fault mixed up four entries in the station log. Use the surviving messages to recover the restart sequence.",
        "Une anomalie a mélangé quatre entrées du journal de la station. Retrouvez la séquence de redémarrage à partir des messages récupérés.",
        "時間の異常で観測所の記録が4件ばらばらになりました。残った通信から再起動の順序を復元しましょう。",
      ),
      events: [
        event("launch", "spark", "System launched", "Système lancé", "システム起動"),
        event("door", "square", "Door opened", "Porte ouverte", "扉が開く"),
        event("power", "bolt", "Power restored", "Courant rétabli", "電力復旧"),
        event("signal", "wave", "Signal received", "Signal reçu", "信号受信"),
      ],
    },
    clues: translated(
      [
        "Maintenance log. Power returned before the signal was received.",
        "Door sensor. The door opened immediately after the signal.",
        "System log. The system launched after the door opened.",
      ],
      [
        "Maintenance. Le courant a été rétabli avant la réception du signal.",
        "Capteur de porte. La porte s’est ouverte juste après la réception du signal.",
        "Journal système. Le système a été lancé après l’ouverture de la porte.",
      ],
      [
        "整備記録。信号を受信する前に電力が復旧しました。",
        "扉のセンサー。信号を受信した直後に扉が開きました。",
        "システム記録。扉が開いてからシステムが起動しました。",
      ],
    ),
    rules: [
      { earlier: "power", later: "signal" },
      { earlier: "signal", later: "door", distance: 1 },
      { earlier: "door", later: "launch" },
    ],
    explanations: translated(
      "Power came first. The signal and the door form a pair with no event between them. The launch came afterward.",
      "Le courant est revenu en premier. Le signal et l’ouverture de la porte se suivent sans interruption. Le lancement vient ensuite.",
      "最初に電力が復旧しました。信号の受信と扉の開放は連続しています。その後にシステムが起動しました。",
    ),
  },
  {
    tool: {
      title: translated("The missing observation", "L’observation disparue", "消えた観測記録"),
      intro: translated(
        "An observatory lost its timestamps overnight. Its records still say which events had a single gap and which followed immediately.",
        "Cette nuit, l’observatoire a perdu ses horodatages. Les notes permettent encore de distinguer les événements consécutifs de ceux séparés par une étape.",
        "夜のうちに天文台の時刻情報が消えました。残されたメモには、間を空けずに起きた出来事や、間に1件挟んだ出来事が記されています。",
      ),
      events: [
        event("dome", "square", "Dome opened", "Coupole ouverte", "ドーム開放"),
        event("trace", "wave", "Pulse recorded", "Impulsion enregistrée", "パルス記録"),
        event("note", "page", "Observation filed", "Observation classée", "観測結果の保管"),
        event("watch", "spark", "Watch began", "Veille commencée", "監視開始"),
        event("focus", "ring", "Lens calibrated", "Lentille étalonnée", "レンズ調整"),
        event("beacon", "bolt", "Beacon lit", "Balise allumée", "標識灯の点灯"),
      ],
    },
    clues: translated(
      [
        "Duty roster. The watch began first.",
        "Signal log. The pulse was recorded immediately after the beacon lit and before the lens was calibrated.",
        "Notebook. Exactly one event separates the lens calibration from filing the observation, which came later.",
        "Dome sensor. The observation was filed immediately after the dome opened.",
      ],
      [
        "Registre de garde. La veille a commencé en premier.",
        "Journal des signaux. L’impulsion a été enregistrée juste après l’allumage de la balise et avant l’étalonnage de la lentille.",
        "Carnet. Un seul événement sépare l’étalonnage de la lentille du classement de l’observation, qui a eu lieu plus tard.",
        "Capteur de la coupole. L’observation a été classée juste après l’ouverture de la coupole.",
      ],
      [
        "当番表。最初に監視が始まりました。",
        "信号記録。標識灯の点灯直後にパルスを記録し、その後でレンズを調整しました。",
        "観測ノート。レンズの調整から観測結果の保管までに、出来事がちょうど1件ありました。",
        "ドームのセンサー。ドームが開いた直後に観測結果を保管しました。",
      ],
    ),
    rules: [
      { first: "watch" },
      { earlier: "beacon", later: "trace", distance: 1 },
      { earlier: "trace", later: "focus" },
      { earlier: "focus", later: "note", distance: 2 },
      { earlier: "dome", later: "note", distance: 1 },
    ],
    explanations: translated(
      "The watch comes first, followed by the beacon and pulse. The dome must occupy the only space between the lens calibration and the filing.",
      "La veille vient en premier, suivie de la balise et de l’impulsion. L’ouverture de la coupole occupe la seule place entre l’étalonnage et le classement.",
      "監視開始の後に標識灯、パルスの順で続きます。レンズ調整と結果の保管の間にある1件は、ドームの開放です。",
    ),
  },
  {
    tool: {
      title: translated("The expedition log", "Le journal d’expédition", "探査記録"),
      intro: translated(
        "Two technicians were working independently when the expedition log went out of order. Rebuild a timeline that both of their reports support.",
        "Deux techniciens travaillaient séparément quand le journal d’expédition s’est mélangé. Reconstituez une chronologie compatible avec leurs deux rapports.",
        "探査記録の順番が崩れたとき、2人の技術者は別々に作業していました。双方の報告に合う順番を復元しましょう。",
      ),
      events: [
        event("archive", "page", "Report archived", "Rapport archivé", "報告書の保管"),
        event("lamp", "spark", "Lamp tested", "Lampe testée", "ランプの点検"),
        event("probe", "bolt", "Probe released", "Sonde déployée", "探査機の放出"),
        event("echo", "wave", "Echo detected", "Écho détecté", "反響を検出"),
        event("camera", "ring", "Camera calibrated", "Caméra étalonnée", "カメラ調整"),
        event("tremor", "square", "Tremor logged", "Secousse enregistrée", "揺れを記録"),
      ],
    },
    clues: translated(
      [
        "Seismometer. The tremor was the first entry.",
        "Technicians’ reports. The lamp and the camera were both ready before the probe was released. Either check could have happened first.",
        "Probe log. The echo was detected immediately after release.",
        "Archival index. The report was archived immediately after the echo.",
      ],
      [
        "Sismographe. La secousse est le premier événement consigné.",
        "Rapports des techniciens. La lampe et la caméra étaient prêtes avant le déploiement de la sonde. Les deux contrôles pouvaient avoir lieu dans n’importe quel ordre.",
        "Journal de la sonde. L’écho a été détecté juste après le déploiement.",
        "Index des archives. Le rapport a été archivé juste après la détection de l’écho.",
      ],
      [
        "地震計。最初に揺れが記録されました。",
        "技術者の報告。探査機の放出前にランプとカメラの準備が完了しました。点検と調整はどちらが先でも構いません。",
        "探査機の記録。放出の直後に反響が検出されました。",
        "保管台帳。反響の検出直後に報告書が保管されました。",
      ],
    ),
    rules: [
      { first: "tremor" },
      { earlier: "lamp", later: "probe" },
      { earlier: "camera", later: "probe" },
      { earlier: "probe", later: "echo", distance: 1 },
      { earlier: "echo", later: "archive", distance: 1 },
    ],
    explanations: translated(
      "The tremor comes first. The two checks can swap places as long as both precede the probe. Release, echo and filing form the final uninterrupted sequence.",
      "La secousse vient en premier. Les deux contrôles sont interchangeables tant qu’ils précèdent la sonde. Le déploiement, l’écho puis l’archivage se succèdent sans interruption.",
      "最初は揺れの記録です。放出前ならランプとカメラの作業の順は入れ替えられます。最後は放出、反響、保管の順で続きます。",
    ),
  },
];

export function evaluateChronos(edition, answer) {
  const order = answer.split(",");
  const events = edition.tool.events;
  const positions = new Map(order.map((id, index) => [id, index]));
  if (order.length !== events.length || !events.every(({ id }) => positions.has(id))) return { correct: false };
  const correct = edition.rules.every(({ first, earlier, later, distance }) => {
    if (first) return order[0] === first;
    const gap = positions.get(later) - positions.get(earlier);
    return distance ? gap === distance : gap > 0;
  });
  return correct ? { correct, explanations: edition.explanations } : { correct };
}
