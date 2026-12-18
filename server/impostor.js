const local = (en, fr, ja) => ({ en, fr, ja });
const document = (id, title, text, facts = [], identities = {}) => ({ id, title, text, facts, identities });
const fact = (key, value, subject = "") => ({ key, value, subject });

export const impostorMission = {
  id: "impostor-file",
  title: "The Impostor File",
  category: "Campus mysteries",
  difficulty: "Explorer · Thinker",
  description: "Bring together witness statements and verified records to find a contradiction.",
  prompt: "Link a conflicting statement to the records that contradict it.",
  fragments: [],
  supportedPlayers: [1],
  localizations: {
    fr: {
      title: "Le dossier de l’imposteur",
      category: "Mystères universitaires",
      difficulty: "Exploration · Réflexion",
      description: "Recoupez les témoignages et les pièces vérifiées pour relever une contradiction.",
      prompt: "Reliez un témoignage aux pièces qui le contredisent.",
      fragments: [],
    },
    ja: {
      title: "偽りの証言",
      category: "キャンパスミステリー",
      difficulty: "入門・標準",
      description: "証言と確認済みの資料を照らし合わせ、矛盾を見つけます。",
      prompt: "矛盾のある証言と、その根拠になる資料を結び付けてください。",
      fragments: [],
    },
  },
};

function dossier(title, intro, count, statements, records, explanations) {
  const display = ({ id, title, text }) => ({ id, title, text });
  return { tool: { title, intro, count, statements: statements.map(display), records: records.map(display) },
    statements, records, explanations };
}

export const impostorEditions = [
  dossier(
    local("The archive at dawn", "Les archives à l’aube", "夜明けの資料室"),
    local("A box has been moved. Check the three accounts against the morning records. Attach one record to your finding.",
      "Une boîte a été déplacée. Vérifiez les trois témoignages à l’aide des relevés du matin. Joignez une pièce à votre constat.",
      "箱が移動しています。3人の証言を朝の記録と照合し、根拠になる資料を1件添付してください。"),
    1,
    [
      document("mara", local("Mara", "Mara", "マラ"),
        local("The archive opened at 09:00.", "Les archives ont ouvert à 09 h 00.", "資料室は09時00分に開きました。"),
        [fact("opening", "09:00")]),
      document("elio", local("Elio", "Elio", "エリオ"),
        local("I entered the archive through the blue door at 08:30.", "Je suis passé par la porte bleue des archives à 08 h 30.", "08時30分に青い扉から資料室に入りました。"),
        [fact("entry-08:30", true), fact("blue-door-08:30", "open")]),
      document("ines", local("Ines", "Inès", "イネス"),
        local("The blue door was closed at 08:45.", "La porte bleue était fermée à 08 h 45.", "08時45分に青い扉は閉まっていました。"),
        [fact("blue-door-08:45", "closed")]),
    ],
    [
      document("opening", local("Opening register", "Registre d’ouverture", "開室記録"),
        local("Official opening today: 09:00.", "Ouverture officielle ce jour à 09 h 00.", "本日の正式な開室時刻は09時00分。"),
        [fact("opening", "09:00")]),
      document("sensor", local("Entrance sensor", "Capteur de passage", "入室センサー"),
        local("The sensor confirms nobody entered before 09:00.", "Le capteur confirme qu’aucune personne n’est entrée avant 09 h 00.", "09時00分まで入室者がいなかったことをセンサーが確認。"),
        [fact("entry-08:30", false)]),
      document("contact", local("Blue door monitor", "Contact de la porte bleue", "青い扉の開閉記録"),
        local("The blue door stayed closed until 09:00.", "La porte bleue est restée fermée jusqu’à 09 h 00.", "青い扉は09時00分まで閉じたまま。"),
        [fact("blue-door-08:30", "closed"), fact("blue-door-08:45", "closed")]),
    ],
    local("Elio describes an entry at 08:30. The entrance sensor rules out any entry then, and the blue door monitor independently rules out that route. The records establish a contradiction in the account.",
      "Elio dit être entré à 08 h 30. Le capteur exclut une entrée à cette heure et le contact confirme que la porte bleue était encore fermée. Les relevés établissent une contradiction dans ce témoignage.",
      "エリオは08時30分に入室したと述べました。センサーはその時刻の入室を否定し、青い扉の記録からもその経路は使えません。証言と記録に矛盾があります。"),
  ),
  dossier(
    local("The second projection", "La deuxième projection", "二度目の上映"),
    local("Two campus studios share the same projector. Match the exact time and location to attach one decisive record.",
      "Deux studios du campus se partagent le même projecteur. Vérifiez l’heure et le lieu précis, puis joignez une pièce décisive.",
      "2つのスタジオが1台の映写機を共有しています。時刻と場所を照合し、決め手となる資料を1件添付してください。"),
    1,
    [
      document("sam", local("Sam", "Sam", "サム"),
        local("I signed for the projector at Studio West at 18:05.", "J’ai signé pour le projecteur au studio Ouest à 18 h 05.", "18時05分に西スタジオで映写機の受け取りに署名しました。"),
        [fact("delivery-18:05", "West")]),
      document("nia", local("Nia", "Nia", "ニア"),
        local("The projector was running in Studio East at 18:20.", "Le projecteur fonctionnait au studio Est à 18 h 20.", "18時20分に東スタジオで映写機が動いていました。"),
        [fact("projection-18:20", "East")]),
      document("louis", local("Louis", "Louis", "ルイ"),
        local("The chairs reached Studio East at 18:20.", "Les chaises sont arrivées au studio Est à 18 h 20.", "18時20分に椅子が東スタジオに届きました。"),
        [fact("chairs-18:20", "East")]),
      document("rei", local("Rei", "Rei", "レイ"),
        local("The last projection was in Studio East at 18:45.", "La dernière projection a eu lieu au studio Est à 18 h 45.", "18時45分に東スタジオで最後の上映がありました。"),
        [fact("projection-18:45", "East")]),
    ],
    [
      document("receipt", local("Delivery receipt", "Bon de livraison", "受領書"),
        local("18:05. Projector signed in at Studio West.", "18 h 05. Projecteur réceptionné au studio Ouest.", "18時05分。映写機を西スタジオで受領。"),
        [fact("delivery-18:05", "West")]),
      document("display", local("Studio feed", "Journal de projection", "上映ログ"),
        local("18:20. Shared projector active in Studio West.", "18 h 20. Projecteur partagé en marche au studio Ouest.", "18時20分。共有の映写機は西スタジオで稼働。"),
        [fact("projection-18:20", "West")]),
      document("setup", local("Furniture checklist", "Feuille d’installation", "設営チェックリスト"),
        local("18:20. Chairs delivered to Studio East.", "18 h 20. Chaises déposées au studio Est.", "18時20分。椅子は東スタジオに到着。"),
        [fact("chairs-18:20", "East")]),
      document("last", local("Last playback", "Dernière séance", "最終上映記録"),
        local("18:45. Shared projector active in Studio East.", "18 h 45. Projecteur partagé en marche au studio Est.", "18時45分。共有の映写機は東スタジオで稼働。"),
        [fact("projection-18:45", "East")]),
    ],
    local("Nia names Studio East at 18:20, but the studio feed places the shared projector in Studio West at that minute. The later screening in Studio East took place at 18:45.",
      "Nia situe le projecteur au studio Est à 18 h 20. À la même minute, le journal le situe au studio Ouest. La séance du studio Est a eu lieu à 18 h 45.",
      "ニアは18時20分に東スタジオで映写していたと述べました。同じ時刻のログは西スタジオを示しています。東スタジオでの上映は18時45分です。"),
  ),
  dossier(
    local("The unmarked crate", "La caisse anonyme", "名前のない木箱"),
    local("The museum log records crate numbers instead of object names. Attach two documents that together establish the contradiction.",
      "Le journal du musée n’indique que les numéros des caisses. Joignez deux pièces qui, recoupées, établissent la contradiction.",
      "博物館のログには展示品名ではなく箱の番号が記録されています。組み合わせると矛盾を示せる資料を2件添付してください。"),
    2,
    [
      document("ada", local("Ada", "Ada", "エイダ"),
        local("At 10:20 the glass model was in Conservation.", "À 10 h 20, la maquette en verre se trouvait à l’atelier de conservation.", "10時20分、ガラス模型は保存修復室にありました。"),
        [fact("location-10:20", "conservation", "glass-model")]),
      document("milo", local("Milo", "Milo", "ミロ"),
        local("At 10:20 the bronze figure was in Gallery North.", "À 10 h 20, la statuette en bronze était dans la galerie Nord.", "10時20分、ブロンズ像は北展示室にありました。"),
        [fact("location-10:20", "north", "bronze-figure")]),
      document("sol", local("Sol", "Sol", "ソル"),
        local("The packing room closed at 10:00.", "La salle d’emballage a fermé à 10 h 00.", "梱包室は10時00分に閉まりました。"),
        [fact("packing-close", "10:00")]),
    ],
    [
      document("inventory", local("Packing inventory", "Inventaire des caisses", "梱包台帳"),
        local("K-17 contains the glass model. K-29 contains the bronze figure.", "K-17 contient la maquette en verre. K-29 contient la statuette en bronze.", "K-17はガラス模型、K-29はブロンズ像。"),
        [], { "K-17": "glass-model", "K-29": "bronze-figure" }),
      document("scan", local("Gallery scan", "Relevé des galeries", "展示室のスキャン記録"),
        local("10:20. K-17 scanned in Gallery West. K-29 scanned in Gallery North.", "10 h 20. K-17 scannée dans la galerie Ouest. K-29 scannée dans la galerie Nord.", "10時20分。K-17は西展示室、K-29は北展示室で検出。"),
        [fact("location-10:20", "west", "K-17"), fact("location-10:20", "north", "K-29")]),
      document("packing", local("Packing room log", "Registre d’emballage", "梱包室の業務記録"),
        local("The packing room locked at 10:00.", "La salle d’emballage a été verrouillée à 10 h 00.", "梱包室は10時00分に施錠。"),
        [fact("packing-close", "10:00")]),
    ],
    local("The inventory identifies the glass model as K-17. The scan places K-17 in Gallery West at 10:20, contradicting Ada’s account that placed the model in Conservation. Both records are needed to identify the object and its location.",
      "L’inventaire associe la maquette en verre à la caisse K-17. Le relevé situe K-17 dans la galerie Ouest à 10 h 20. Les deux pièces ensemble contredisent le témoignage d’Ada, qui situe la maquette à l’atelier.",
      "梱包台帳からガラス模型はK-17だと分かります。10時20分のスキャンではK-17は西展示室にあります。模型が保存修復室にあったというエイダの証言との矛盾を示すには、両方の資料が必要です。"),
  ),
];

export function evaluateImpostor(edition, proposal) {
  if (!proposal || !Array.isArray(proposal.records) || proposal.records.length !== edition.tool.count
    || new Set(proposal.records).size !== proposal.records.length) return { correct: false };
  const statement = edition.statements.find(({ id }) => id === proposal.statement);
  const records = proposal.records.map(record => edition.records.find(({ id }) => id === record));
  if (!statement || records.some(record => !record)) return { correct: false };

  const identities = new Map(records.flatMap(record => Object.entries(record.identities)));
  const observations = records.flatMap(record => record.facts);
  const correct = statement.facts.some(claim => observations.some(record =>
    record.key === claim.key && (identities.get(record.subject) ?? record.subject) === claim.subject && record.value !== claim.value));
  return correct ? { correct, explanations: edition.explanations } : { correct };
}
