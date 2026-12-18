import { simulateCity } from "../shared/city.js";

const local = (en, fr, ja) => ({ en, fr, ja });
const project = (icon, name, cost, effects) => ({ icon, name, cost, effects });
const prompt = local(
  "Meet every population need within the city’s budget.",
  "Répondez à tous les besoins de la ville avec les crédits disponibles.",
  "予算内で、まちに必要なサービスをすべて整えてください。",
);

export const equilibriumMission = {
  id: "equilibrium", title: "Equilibrium", category: "Build", difficulty: "Explorer · Thinker",
  description: "Develop a small city by investing in infrastructure and balancing five community needs.",
  prompt: prompt.en, supportedPlayers: [1],
  localizations: {
    fr: {
      title: "La ville en équilibre", category: "Construire", difficulty: "Exploration · Réflexion",
      description: "Aménagez une petite ville et répondez aux cinq besoins de ses habitants.",
      prompt: prompt.fr,
    },
    ja: {
      title: "バランスの取れた都市", category: "建てる", difficulty: "入門・標準",
      description: "小さなまちをつくり、住民の5つのニーズに応えます。",
      prompt: prompt.ja,
    },
  },
};

const waterStation = project("water", local("Water station", "Station d’eau", "浄水場"), 3, { water: 3 });
const solarFacility = project("energy", local("Solar facility", "Centrale solaire", "太陽光発電所"), 3, { energy: 3 });
const school = project("education", local("School", "École", "学校"), 2, { education: 2 });
const hub = project("mobility", local("Transport hub", "Pôle de transport", "交通ターミナル"), 2, { mobility: 2 });
const park = project("environment", local("Urban park", "Parc urbain", "都市公園"), 2, { environment: 2 });
const wetlands = project("water", local("Restored wetlands", "Marais restauré", "再生湿地"), 4, { water: 3, environment: 2 });
const solarGarden = project("energy", local("Solar garden", "Jardin solaire", "ソーラーガーデン"), 4, { energy: 3, environment: 1 });

export const equilibriumEditions = [
  {
    tool: {
      title: local("First foundations", "Les premières fondations", "はじめてのまちづくり"),
      budget: 12,
      targets: { water: 3, energy: 3, education: 2, mobility: 2, environment: 2 },
      projects: [waterStation, solarFacility, school, hub, park],
    },
    clues: local(
      ["Each project can be built once. Select it again to remove it and recover its full cost.", "Every target must be met before the city plan can pass."],
      ["Chaque projet se construit une seule fois. Sélectionnez-le de nouveau pour le retirer et récupérer tous ses crédits.", "Le plan doit répondre aux cinq besoins du tableau de bord."],
      ["各施設は1か所だけ建設できます。もう一度選ぶと撤去でき、使った予算がすべて戻ります。", "計画を確定するには、5つの目標すべてを満たしてください。"],
    ),
    explanations: local("The five projects cost 12 credits together and each one covers a different need.",
      "Les cinq projets coûtent 12 crédits au total et chacun répond à un besoin distinct.",
      "施設5か所の建設費は合計12クレジットです。それぞれが別のニーズに応えます。"),
  },
  {
    tool: {
      title: local("The riverside campus", "Le campus au bord de l’eau", "川辺のキャンパス"),
      budget: 12,
      targets: { water: 3, energy: 3, education: 2, mobility: 2, environment: 3 },
      projects: [
        waterStation, solarFacility, school, hub, park, wetlands, solarGarden,
        project("mobility", local("Green tramway", "Tramway végétalisé", "緑化トラム"), 3, { mobility: 2, environment: 2 }),
      ],
    },
    clues: local(
      ["The campus has a higher habitat target. The urban park alone gives too little.", "Some projects can cover two needs at once. Combining them can cost less than buying an extra project."],
      ["Le campus a un objectif environnemental plus élevé. Le parc urbain seul ne suffit pas.", "Certains projets répondent à deux besoins. Les combiner peut revenir moins cher qu’ajouter un projet."],
      ["このキャンパスでは環境の目標が高く、都市公園だけでは届きません。", "2つのニーズに同時に応える施設があります。組み合わせると予算を抑えられます。"],
    ),
    explanations: local(
      "A restored wetland, green tramway and solar garden each improve habitat while providing another service. Pairing these projects can reach the habitat target without a separate park.",
      "Le marais, le tramway et le jardin solaire améliorent chacun l’habitat tout en rendant un autre service. Combiner ces projets permet d’atteindre l’objectif sans créer un parc séparé.",
      "再生湿地、緑化トラム、ソーラーガーデンはそれぞれ環境を改善しながら別のサービスも提供します。これらを組み合わせると、公園を建てなくても環境目標を達成できます。",
    ),
  },
  {
    tool: {
      title: local("The hillside district", "Le quartier des collines", "丘の上の地区"),
      budget: 13,
      targets: { water: 4, energy: 3, education: 3, mobility: 3, environment: 2 },
      projects: [
        project("water", local("Hill reservoir", "Réservoir des collines", "丘の貯水池"), 3, { water: 4, environment: -1 }),
        wetlands,
        project("energy", local("Microgrid", "Microréseau électrique", "小規模電力網"), 3, { energy: 3 }),
        project("education", local("Learning lab", "Atelier d’apprentissage", "学習センター"), 3, { education: 3 }),
        project("mobility", local("Electric shuttle", "Navette électrique", "電動シャトル"), 3, { mobility: 3, energy: -1 }),
        project("mobility", local("Covered paths", "Allées couvertes", "屋根付き歩道"), 2, { mobility: 3, environment: 1 }),
        project("education", local("Water lab school", "École de l’eau", "水の実習校"), 4, { education: 3, water: 1 }),
        project("energy", local("Solar canopy", "Ombrière solaire", "太陽光パネル屋根"), 4, { energy: 4, environment: 1 }),
        project("environment", local("Community grove", "Bosquet public", "地域の森"), 2, { environment: 2 }),
      ],
    },
    clues: local(
      ["The reservoir reduces habitat. The shuttle draws power. Those reductions count against their targets.", "Compare a cheaper water supply with a mixed plan that meets water and education needs together."],
      ["Le réservoir réduit les habitats. La navette consomme de l’électricité. Ces baisses affectent les objectifs correspondants.", "Comparez un approvisionnement en eau bon marché et un plan qui combine eau et éducation."],
      ["貯水池は自然環境への負荷があり、シャトルは電力を使います。その分も目標に反映されます。", "安価な給水施設を使う案と、水と教育の目標を一緒に満たす案を比べてみましょう。"],
    ),
    explanations: local(
      "One approach uses the wetlands and water lab school. Another uses a reservoir and restores habitat with covered paths and a grove. A plan succeeds when all five totals and the budget balance.",
      "Un plan combine le marais et l’école de l’eau. Un autre utilise le réservoir, puis compense ses effets avec les allées couvertes et le bosquet. Le budget et les cinq objectifs déterminent la réussite.",
      "再生湿地と水の実習校を組み合わせる案があります。貯水池を使い、屋根付き歩道と地域の森で環境への影響を補う案もあります。",
    ),
  },
];

export function evaluateEquilibrium(edition, answer) {
  const board = edition.tool;
  if (answer.length !== board.projects.length || !/^[01]+$/.test(answer)) return { correct: false };
  return simulateCity(board, Array.from(answer, Number)).succeeds
    ? { correct: true, explanations: edition.explanations } : { correct: false };
}
