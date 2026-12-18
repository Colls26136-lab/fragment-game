import { boardMissions } from "./board-games.js";

export const missions = [
  {
    id: "midnight-library",
    title: "The Midnight Library",
    category: "Campus mysteries",
    difficulty: "Warm-up",
    description: "Track a missing atlas through the library stacks.",
    prompt: "Which shelf holds the missing atlas?",
    fragments: [
      "The library has four shelves, numbered 1–4 from bottom to top.",
      "The atlas is immediately above the shelf with the red journal.",
      "The red journal is on shelf 2.",
      "The atlas is not on shelf 1 or shelf 4.",
    ],
    answer: "3",
    answerHint: "Enter the shelf number.",
    supportedPlayers: [1],
    localizations: {
      fr: {
        title: "La bibliothèque de minuit",
        category: "Mystères universitaires",
        difficulty: "Démarrage",
        description: "Retrouvez un atlas disparu dans les rayons de la bibliothèque.",
        prompt: "Sur quelle étagère se trouve l’atlas manquant ?",
        fragments: [
          "La bibliothèque compte quatre étagères, numérotées de 1 à 4 du bas vers le haut.",
          "L’atlas se trouve immédiatement au-dessus de l’étagère portant le journal rouge.",
          "Le journal rouge est sur l’étagère 2.",
          "L’atlas ne se trouve ni sur l’étagère 1 ni sur l’étagère 4.",
        ],
        answerHint: "Saisissez le numéro d’étagère.",
      },
      ja: {
        title: "真夜中の図書館",
        category: "キャンパスミステリー",
        difficulty: "かんたん",
        description: "図書館の棚から、なくなった地図帳を探します。",
        prompt: "なくなった地図帳は何番の棚にありますか？",
        fragments: [
          "図書館には下から1～4番までの棚があります。",
          "地図帳は赤い日記帳がある棚のすぐ上にあります。",
          "赤い日記帳は2番の棚にあります。",
          "地図帳は1番の棚にも4番の棚にもありません。",
        ],
        answerHint: "棚の番号を入力してください。",
      },
    },
  },
  {
    id: "signal-garden",
    title: "The Signal Garden",
    category: "Code breaking",
    difficulty: "Warm-up",
    description: "Decode a short message hidden in a campus radio log.",
    prompt: "What four-letter word does the signal spell?",
    fragments: [
      "The first letter is the 19th letter of the alphabet.",
      "The second letter is the 20th letter of the alphabet.",
      "The third letter is the 1st letter of the alphabet.",
      "The final letter is the 18th letter of the alphabet.",
    ],
    answer: "star",
    answerHint: "Enter the decoded word.",
    supportedPlayers: [1],
    localizations: {
      fr: {
        title: "Le jardin des signaux",
        category: "Décryptage",
        difficulty: "Démarrage",
        description: "Déchiffrez un court message dans un journal radio.",
        prompt: "Quel mot de quatre lettres le signal forme-t-il ?",
        fragments: [
          "La première lettre est la 19e lettre de l’alphabet.",
          "La seconde lettre est la 20e lettre de l’alphabet.",
          "La troisième lettre est la 1re lettre de l’alphabet.",
          "La dernière lettre est la 18e lettre de l’alphabet.",
        ],
        answerHint: "Saisissez le mot décodé.",
      },
      ja: {
        title: "シグナルガーデン",
        category: "暗号解読",
        difficulty: "かんたん",
        description: "キャンパスの無線記録に隠された短いメッセージを解読します。",
        prompt: "信号が表す4文字の言葉は何ですか？",
        fragments: [
          "最初の文字はアルファベットの19番目です。",
          "2番目の文字はアルファベットの20番目です。",
          "3番目の文字はアルファベットの1番目です。",
          "最後の文字はアルファベットの18番目です。",
        ],
        answerHint: "解読した英単語を入力してください。",
      },
    },
  },
  {
    id: "lab-lock",
    title: "The Lab Lock",
    category: "Logic and reasoning",
    difficulty: "Thinker",
    description: "Combine three observations to open the lab cabinet.",
    prompt: "What is the three-digit cabinet code?",
    fragments: [
      "The code uses three different digits.",
      "The middle digit is 4.",
      "The first digit is twice the last digit.",
      "The three digits add up to 13.",
    ],
    answer: "643",
    answerHint: "Enter the three-digit code.",
    supportedPlayers: [1],
    localizations: {
      fr: { title: "Le verrou du laboratoire", category: "Logique et raisonnement", difficulty: "Réflexion", description: "Associez trois observations pour ouvrir l’armoire.", prompt: "Quel est le code de trois chiffres ?", fragments: ["Le code utilise trois chiffres différents.", "Le chiffre du milieu est 4.", "Le premier chiffre vaut deux fois le dernier.", "Les trois chiffres donnent 13 au total."], answerHint: "Saisissez le code à trois chiffres." },
      ja: { title: "研究室の錠前", category: "論理的思考", difficulty: "チャレンジ", description: "3つの観察結果を組み合わせて棚を開けます。", prompt: "3桁の暗証コードは何ですか？", fragments: ["コードには異なる3つの数字を使います。", "真ん中の数字は4です。", "最初の数字は最後の数字の2倍です。", "3つの数字の合計は13です。"], answerHint: "3桁のコードを入力してください。" },
    },
  },
  {
    id: "lost-in-translation",
    title: "Lost in Translation",
    category: "Languages and cultures",
    difficulty: "Warm-up",
    description: "Identify a torn ticket’s language using a pocket phrasebook.",
    prompt: "Which language is being used?",
    fragments: [
      "Phrasebook (hello / thanks): French salut / merci; German hallo / danke; Spanish hola / gracias; Italian ciao / grazie.",
      "The greeting on the torn ticket has five letters.",
      "The word for thanks contains an r.",
    ],
    answer: "french",
    answerHint: "Enter the language name in English.",
    supportedPlayers: [1],
    localizations: {
      fr: { title: "Perdu dans la traduction", category: "Langues et cultures", difficulty: "Démarrage", description: "Identifiez la langue d’un billet déchiré avec un guide de conversation.", prompt: "Quelle langue est utilisée ?", fragments: ["Guide (salutation / remerciement) : français salut / merci ; allemand hallo / danke ; espagnol hola / gracias ; italien ciao / grazie.", "Sur le billet déchiré, la salutation compte cinq lettres.", "Le mot de remerciement contient un r."], answerHint: "Saisissez le nom français de la langue." },
      ja: { title: "翻訳迷子", category: "言語と文化", difficulty: "かんたん", description: "会話帳を使って破れた切符の言語を特定します。", prompt: "使われているのはどの言語ですか？", fragments: ["会話帳（挨拶／お礼）：フランス語 salut / merci、ドイツ語 hallo / danke、スペイン語 hola / gracias、イタリア語 ciao / grazie。", "破れた切符の挨拶はアルファベット5文字です。", "お礼の言葉には r が含まれています。"], answerHint: "言語名を入力してください。" },
    },
  },
  {
    id: "compile-club",
    title: "Compile Club",
    category: "Programming and technology",
    difficulty: "Thinker",
    description: "Trace a short program and predict its output.",
    prompt: "What value does the program print?",
    fragments: [
      "The program starts with total = 2.",
      "It adds the number of letters in the word “code”.",
      "It then doubles the result.",
    ],
    answer: "12",
    answerHint: "Enter the printed number.",
    supportedPlayers: [1],
    localizations: {
      fr: { title: "Club de compilation", category: "Programmation et technologie", difficulty: "Réflexion", description: "Suivez un petit programme et prédisez son résultat.", prompt: "Quelle valeur le programme affiche-t-il ?", fragments: ["Le programme commence avec total = 2.", "Il ajoute le nombre de lettres du mot « code ».", "Il double ensuite le résultat."], answerHint: "Saisissez le nombre affiché." },
      ja: { title: "コンパイルクラブ", category: "プログラミングと技術", difficulty: "チャレンジ", description: "短いプログラムの処理を追い、出力を予測します。", prompt: "プログラムが表示する値は何ですか？", fragments: ["プログラムは total = 2 から始まります。", "「code」という語の文字数を加えます。", "その結果を2倍します。"], answerHint: "表示される数字を入力してください。" },
    },
  },
  {
    id: "museum-route",
    title: "The Museum Route",
    category: "General knowledge",
    difficulty: "Thinker",
    description: "Put three exhibits in order using visitor notes.",
    prompt: "Which exhibit is visited second?",
    fragments: [
      "The fossil is visited before the telescope.",
      "The painting is visited after the telescope.",
      "There are exactly three exhibits, each visited once.",
    ],
    answer: "telescope",
    answerHint: "Enter the exhibit name.",
    supportedPlayers: [1],
    localizations: {
      fr: { title: "Le parcours du musée", category: "Culture générale", difficulty: "Réflexion", description: "Classez trois expositions à partir des notes des visiteurs.", prompt: "Quelle exposition est visitée en deuxième ?", fragments: ["Le fossile est vu avant le télescope.", "La peinture est vue après le télescope.", "Il y a exactement trois expositions, chacune visitée une fois."], answerHint: "Saisissez le nom de l’exposition." },
      ja: { title: "博物館ルート", category: "一般常識", difficulty: "チャレンジ", description: "来館者のメモを使って展示の順番を並べます。", prompt: "2番目に見学する展示はどれですか？", fragments: ["化石は望遠鏡より先に見学します。", "絵画は望遠鏡より後に見学します。", "展示は3つだけで、それぞれ一度だけ訪れます。"], answerHint: "展示の名前を入力してください。" },
    },
  },
  ...boardMissions,
];

export function getPublicMission(mission) {
  const { id, title, category, difficulty, description, supportedPlayers } = mission;
  return { id, title, category, difficulty, description, supportedPlayers };
}

export function normalizeAnswer(value) {
  return value.trim().normalize("NFKC").replace(/\s+/g, " ").toLocaleLowerCase("en");
}
