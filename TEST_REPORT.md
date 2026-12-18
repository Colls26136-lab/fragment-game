# FRAGMENT — Test Report

**Status:** Initial prototype verification

| Test | Classification | Evidence |
|---|---|---|
| Existing Node unit tests | Passed | 3 initial mission/normalization tests passed before the upgrade. |
| Public answer secrecy | Passed | Public mission payload filtering was verified by unit test. |
| Public clue secrecy | Passed | Catalog payload filtering test covers prompts, fragments and answer hints. |
| Production build | Passed | `npm run build` successfully produced `dist/`. |
| Six mission correct answers | Passed | Previous smoke test accepted all six answers and rejected a blank answer. |
| 360px overflow | Passed | Previous browser smoke test found no horizontal overflow. |
| 320px, 360px, 390px, 430px, 768px, 1024px and 1440px viewport smoke | Passed | Browser verification found no horizontal page scrolling at each tested viewport. At 320px, the document width equals the 320px viewport and the client width differs only by the vertical scrollbar area. |
| Stable API error code | Passed | The blank-answer endpoint returned HTTP 400 and code `BLANK_ANSWER`. |
| Combined local development startup | Passed | `npm run dev` started Express and Vite together; API health returned 200 and `/api/missions` through the Vite proxy returned 200 with six missions. |
| Catalog failure recovery | Implemented, browser test pending | API unavailability now produces a localized service message and a retry action. |
| Locale JSON resources | Passed | English, French and Japanese JSON resources parsed successfully. |
| French/Japanese locale selection shell | Passed | Browser verification changed the document language and persistent locale, and localized catalog/Solo content. |
| French and Japanese mission catalog/Solo content | Passed | Browser smoke test showed French and Japanese mission titles, prompts and clues. API smoke test confirmed localized Lab Lock payloads and no catalog clue leakage. |
| Authentication | Not tested | Not implemented. |
| Multiplayer concurrency | Not tested | Not implemented. |
| Supabase/RLS | Not tested | No Supabase project or migrations exist. |
| Reconnection | Not tested | Not implemented. |
| i18n state preservation during active multiplayer | Not tested | Multiplayer is not implemented. |
| Automated accessibility | Not tested | Full audit pending. |

No test result is claimed until it is actually rerun after the relevant implementation.

## Guest Solo and dual appearance verification

Local Chrome exercised a production build served by Express. The baseline had four passing tests. The final suite has ten. Git is on an unborn `main` branch, so no historical source diff can be reconstructed. The before screenshot was captured from the original build.

| Check | Result | Observed evidence |
|---|---|---|
| Node tests and Vite build | Passed | `npm run check` ran ten tests and built the production bundle. |
| Catalog and six mission solutions | Passed | All six API journeys accepted correct answers, rejected a wrong answer and returned an explanation only for a correct answer. Each Solo payload included the three requested languages. |
| Catalog field boundaries | Passed | Tests verify the public allowlist and exclusion of an added internal field. Solo intentionally exposes all clues for its selected puzzle. |
| Language-specific input | Passed | API accepted Japanese and French aliases and full-width numerals. Synthetic composition events prevented submission while composing. |
| Responsive catalog | Passed | Document width stayed within the viewport in 18 combinations of English, French and Japanese, dark and light, and widths 320, 768 and 1440 CSS pixels. |
| Appearance and game state | Passed | An entered answer and marked clue survived appearance and language changes. Explicit preferences survived reload. System tracked both emulated OS appearances. |
| Discovery and play | Passed | Featured launch, search empty state and clear, correct submission, explanation, next mission, replay and return to catalog exercised in Chrome. |
| Museum route | Passed | Moved an exhibit on a 320px viewport, switched to French, retained exhibit order and solved using a French answer. |
| Failure recovery | Passed | Blocked the catalog request and retried. Blocked answer submission, retained the entered value, restored the connection and solved. |
| Keyboard dialog | Passed | Escape dismissed the native modal and returned focus to its opener. |
| Performance measurement | Passed | Baseline Vite reports 9.52 kB JS and 3.51 kB CSS gzip. Final reports 12.12 kB JS and 3.68 kB CSS gzip. These exclude images, fonts and the pre-render script. |
| Auth, RLS, Realtime, simultaneous players, rewards and history | Not Tested | No implementation, migrations or configured Supabase environment in the checkout. These block a multiplayer release. |
| Live Render, native IME, full WCAG audit and physical-device testing | Not Tested | Browser verification used headless desktop Chrome with emulated viewport sizes. |
| Group playtesting and native-speaker puzzle review | Not Tested | Requires players and language reviewers. |

### Screenshots

[Baseline](./docs/verification/before.png) · [Cinematic Dark](./docs/verification/dark.png) · [Neutral Friendly](./docs/verification/light.png) · [Japanese mobile](./docs/verification/mobile-ja.png) · [Catalog](./docs/verification/catalog.png) · [Appearance selector](./docs/verification/appearance.png) · [Solo result](./docs/verification/solo-result.png)

### Release assessment

The two themes have distinct compositions, a shared navigation and form system, consistent mission covers and a localized reveal. The screenshot review prompted a smaller Japanese heading at phone widths. Browser evidence covers discovery, input, clue marking and game results. The museum itinerary gives one puzzle a dedicated interaction. Human playtests are still needed for enjoyment, difficulty and pacing. The bundle grew by 2.60 kB of gzipped JavaScript and 0.17 kB of gzipped CSS. Real-device loading and assistive-technology review are outstanding.

The checkout supports a Guest Solo demonstration. The approved multiplayer release still requires an authenticated vertical slice with per-player clue authorization, durable deadlines and reward transactions. Validate that slice with two independent accounts before enabling rooms or presenting multiplayer as available.

| Quality gate | Expected standard | Observed result and remaining work |
|---|---|---|
| Art direction | Each mission is identifiable before opening | Six illustrated objects and two hero compositions are visible in the gallery. Player recognition is untested. |
| UI finishing | Legible hierarchy and controls | Catalog, appearance and result screenshots reviewed. Check on physical phones next. |
| UX | Discover, enter, solve and replay | Chrome completed this sequence. First-time comprehension requires observation. |
| Game quality | Solvable puzzles and understandable explanations | All six stored solutions accepted. The Lab Lock constraints have a unique solution. Group difficulty remains unmeasured. |
| Interaction | Preserve work and show meaningful feedback | Bookmarks, itinerary ordering, failed submissions and replay exercised. |
| Cinematic Dark | Readable game surfaces with dedicated art | Dark screenshot shows the plum-background assembly and high-contrast action. |
| Neutral Friendly | Warm surfaces with dedicated art | Neutral screenshot shows daylight wood and resin artwork. |
| Theme consistency | Feature parity without resets | Both appearances use the same controls. Answer and clue state retained in Chrome. |
| Multiplayer | Authorized, durable room and reward lifecycle | Absent. Requires Supabase implementation and two-account testing. |
| Multilingual | Localized gameplay with equivalent accepted answers | Three-language checks passed. Native-speaker review remains open. |
| Responsive | Reachable controls and no page overflow | Eighteen catalog combinations and mobile itinerary passed. Physical keyboard testing remains open. |
| Accessibility | Keyboard operation, meaningful state and legibility | Modal Escape/focus return tested. Full screen-reader and contrast audit remains open. |
| Performance | Measured asset cost | Bundle measurements above. Production-device timing remains open. |
| Stability | Retry transient failures without losing input | Blocked requests and recovery tested in Chrome. Production cold starts remain untested. |
| Security | Narrow public responses and server-side validation | Allowlist and answer secrecy tests passed for Solo. Authenticated boundaries remain unimplemented. |

## Golden Experience follow-up

The [product quality audit](./PRODUCT_QUALITY_AUDIT.md) records the later baseline of ten tests, final twelve-test build, six browser mission completions, two 18-combination viewport matrices, retry and refresh checks, and intermediate failures corrected before delivery. Its gallery and release assessment supersede the earlier UI snapshots for the featured game.

## Keyboard follow-up — 2026-12-07

Local Chrome reproduced two focus losses before the fix. Completing practice disabled the focused answer button, and submitting an incorrect Solo answer disabled the focused submit button. In both cases `document.activeElement` became the page body.

The repeatable browser check in `scripts/verify-golden.js` now reaches practice using Tab, reveals both clues, selects the correct piece, exits the dialog and verifies focus returns to its opener. It then enters The Lab Lock, submits an incorrect answer, corrects it from the focused answer field, reaches the named solution region, toggles evidence and returns to the original mission tile. This sequence passed using browser keyboard events and text input at a 320px viewport in French. The 18 existing layout combinations and all three lock editions also passed. The twelve Node tests and Vite production build passed. Screen-reader speech and physical assistive devices remain untested.

## Chrome accessibility tree — Lab Lock

Before the change, Chrome exposed the six wheel actions with direction names but no current-digit description. Each of the three visual digits exposed a separate unnamed status. Bookmark actions identified a clue number without exposing its text as their description.

The browser regression now checks both directions of the left wheel against its localized current digit in English, French and Japanese, the bookmark against its clue, the answer field against the objective, and the result region against its heading. It also moves the wheel and verifies the updated input and the single combination announcement. These checks passed alongside the keyboard journey, draft recovery, 18 layout configurations and three lock editions. The production build and twelve Node tests passed. These observations cover Chrome's accessibility tree. Actual speech output in VoiceOver or NVDA still requires evaluation.

## Vérification du verrou — 8 décembre 2026

L’essai navigateur utilise Chrome en mode headless, avec un build Vite servi localement par Express. Le parcours de jeu principal utilise les molettes. Un volet peut être ouvert pour saisir le code avec le clavier.

| Contrôle | Résultat | Preuve observée |
|---|---|---|
| Parcours jusqu’à la révélation | Réussi | Ouverture de l’atelier, combinaison incorrecte, correction, ouverture du coffret, explication, consultation des indices et retour à la tuile d’origine. Le parcours a été joué au clavier seul, en français sur une largeur de 320 px. |
| Mouvement des molettes | Réussi | Les flèches du clavier font tourner le chiffre. Les passages 0 → 9 et 9 → 0 ont été vérifiés. La solution est soumise avec le volet de saisie fermé. |
| Quatre variantes | Réussi | Le script ouvre chacune des quatre éditions, l’envoie à Express et vérifie la région du résultat. La version de référence du masterplan fait l’objet d’un test d’unicité qui parcourt les mille positions possibles. |
| Reprise | Réussi | Le volet de saisie, un code partiel en chiffres pleine chasse, l’ouverture d’une note et son marquage sont restaurés au rechargement. |
| Arbre d’accessibilité | Réussi | Vérification du chiffre courant associé aux boutons, du texte associé au marquage, de l’objectif associé à la saisie et du nom de la région de résultat. Contrôle en anglais, français et japonais. |
| Dimensions et thèmes | Réussi | 48 combinaisons du plateau à 560 px de haut, sur les largeurs 320, 360, 390, 430, 768, 1024, 1440 et 1920 px, en trois langues et deux thèmes. Largeur du document, contenance des notes, largeur de l’action principale et cibles des molettes contrôlées. Les 18 configurations du script de régression passent également. |
| Révision visuelle | Réussi | La première capture a révélé un ordre visuel incorrect entre le titre et le contenu des notes. Les rangées ont été corrigées puis recapturées. |
| Appareils physiques, lecture avec VoiceOver ou NVDA, playtest étudiant | Non testé | Les résultats portent sur un navigateur émulé et son arbre d’accessibilité. |
| Authentification, Co-op et Render hébergé | Non testé | Le parcours vérifié est celui du Solo invité sur le serveur local. |

Le parcours automatisé est reproductible dans [le script Chrome](./scripts/verify-golden.js). Avec plusieurs onglets de la même origine, `FRAGMENT_DEBUG_TAB` permet de cibler l’identifiant de l’onglet de test.

[Plateau en français](./docs/golden/lock-workbench-fr.png) · [Plateau mobile en japonais](./docs/golden/lock-workbench-mobile-ja.png) · [Révélation](./docs/golden/lock-reveal-fr.png)

## Masterplan Solo — 8 décembre 2026

| Contrôle | Statut | Résultat |
|---|---|---|
| Tests Node et build Vite | Réussi | 41 tests. Validation des combinaisons, graphes, chronologies, dossiers, circuits optiques, plateaux d’assemblage et budgets. |
| Catalogue et contenu | Réussi | 14 jeux Solo, 45 éditions, 14 couvertures. Les 45 éditions de la réponse API portent un identifiant stable et une version de contenu. |
| Parcours des variantes | Réussi | Les 45 variantes ont été résolues dans le navigateur au fil des contrôles par jeu. Les vérifications comprennent des essais invalides et des solutions alternatives quand le mécanisme en admet. |
| Dimensions et langues | Réussi | 672 contrôles de largeur sur l’édition initiale des 14 jeux. Huit largeurs entre 320 et 1920 px, trois langues et deux thèmes. 14 contrôles supplémentaires en paysage à 844 × 390 px. |
| Persistance et commandes | Réussi | Reprise de parties et de mécanismes dans un même onglet, retour au catalogue, rejeu, commandes au clavier sur les plateaux vérifiés et arrêt de la lecture d’Echo. |
| Poids d’entrée | Mesuré | Vite rapporte environ 24,7 kB de JavaScript et 10,2 kB de CSS après gzip pour l’entrée principale. Les huit nouveaux plateaux chargent leurs modules au lancement de la mission. Le poids des images et les temps réseau dépendent du chargement effectif. |
| Tests humains, lecteurs d’écran physiques et matériel tactile | Non testé | Les scénarios ont été exécutés dans Chrome et via son arbre d’accessibilité. L’évaluation avec des étudiants reste à réaliser. |
| Coopération, comptes, historique durable, RLS et Render hébergé | Non testé | La version locale propose le mode invité. Supabase et la validation hébergée restent à intégrer. |

Reproduction du contrôle global dans [le script du masterplan](./scripts/verify-masterplan.js). Avec un profil Chromium jetable sur le port 9377 et l’aperçu sur 4377, lancer `FRAGMENT_CHECK_ALL_LAYOUTS=1 node scripts/verify-masterplan.js`. `FRAGMENT_CAPTURE=1` ajoute les captures.

[Catalogue en français](./docs/masterplan/catalogue-fr.png) · [Connexion perdue](./docs/masterplan/connexion-desktop-fr.png) · [Chronos](./docs/masterplan/chronos-desktop-dark.png) · [Prism](./docs/masterplan/prism-desktop-dark.png) · [Shift sur mobile](./docs/masterplan/shift-mobile-ja.png)
