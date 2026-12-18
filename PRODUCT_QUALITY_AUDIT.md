# FRAGMENT product quality audit

## Release decision

Guest Solo has a verified reference journey through The Lab Lock. Multiplayer presentation readiness remains blocked. The checkout contains a Vite client and Express catalog, Solo and answer endpoints. It contains no authenticated room lifecycle, Supabase migrations, Realtime subscriptions, RLS policies, XP ledger, history, profile or Creator Studio. The owner’s initial 4/10 is the only human rating supplied. No students participated in this engineering pass.

## Baseline and observed changes

The baseline production build and all ten existing tests passed. Local Chrome opened the catalog, guidance, settings, all six mission views and a result. Refreshing the completed Lab Lock discarded the mission. Lab Lock opened directly into text cards and an input. The opening screen showed a geometric sculpture and featured the first catalog entry. All six mission tiles had equal emphasis. The museum itinerary required an additional typed answer even after arranging the exhibits.

The Lab Lock now leads discovery. A briefing gives the objective, Solo requirement, supported languages and a design estimate of 2–4 minutes. The lock uses three evidence slips, three wheels and a direct-entry alternative. A verified answer opens the cabinet and reveals Hex, the reasoning, and the actual number of evaluated submissions. Replay advances through three fixed editions. Tab history keeps a working copy through refresh without submitting another answer. Leaving the puzzle clears that copy. No account record or XP is created.

The first rendered result left the whole workbench underneath the reveal. A second pass moved it behind an evidence-review control. A 320px French catalog check then failed with a document width of 796px. Constraining the grid track and using the compact featured-card layout corrected it. The desktop catalog composition was adjusted again after inspection to remove a gap before the featured mission.

| View | Baseline | Current evidence |
|---|---|---|
| Welcome, Cinematic Dark | [Before](docs/golden/before-dark.png) | [Workshop at night](docs/golden/home-dark.png) |
| Welcome, Neutral Friendly | [Before, Japanese phone](docs/golden/before-light.png) | [Daylight workshop](docs/golden/home-light.png) |
| Briefing | No separate scene | [Dark](docs/golden/brief-dark.png) · [Light](docs/golden/brief-light.png) |
| Active game | [Desktop](docs/golden/before-lock-dark.png) · [Phone](docs/golden/before-lock-light.png) | [Desktop console](docs/golden/bench-dark.png) · [Japanese phone console](docs/golden/bench-light.png) |
| Result | Inline explanation after the form | [Dark](docs/golden/result-dark.png) · [Light](docs/golden/result-light.png) |
| Supporting screens | Catalog, guide and settings already existed | [Discovery](docs/golden/catalog.png) · [French settings](docs/golden/appearance-fr.png) · [French guide](docs/golden/guide-fr.png) |

## Mission review

The observations below describe the rules and interactions. Difficulty, enjoyment, pacing and players’ desire to replay are hypotheses until observed in playtests. No mission currently distributes private information to separate players.

| Mission | Baseline observation | Decision, solution and remaining weakness |
|---|---|---|
| Midnight Library | Two facts identify the shelf. The exclusion clue is redundant. | Kept as an introductory puzzle. The rack lets the player select a shelf or enter a number. Shelf 2 plus one gives 3. One fixed answer limits replay. |
| Signal Garden | Four independent alphabet lookups produce a word. Clues are easy to divide but require little reasoning together. | Retained as a short decoding warm-up. Positions 19, 20, 1, 18 spell STAR. The target remains the same English word across languages. Test alphabet familiarity with Japanese readers. |
| Lab Lock | Three numerical constraints determine a unique answer. A fourth statement is redundant. Replay repeated the same code. | The featured version uses only the three necessary numerical observations. Each of three editions has one solution. A physical console, story, Hex reveal and alternate combinations support replay. The three editions share one reasoning pattern. |
| Lost in Translation | “Bonjour” alone gives away the answer. Other clues contribute little. | Replaced recognition with a torn-ticket comparison. The five-letter greeting and the r in the matching thank-you jointly select French. Each clue alone leaves multiple candidates. Four printed word pairs make it self-contained. |
| Compile Club | The stated operations are deterministic, with little uncertainty for experienced programmers. | Retained as introductory tracing. Two plus the four letters of “code”, doubled, yields 12. Still text-led and fixed on replay. Observe novices before changing difficulty. |
| Museum Route | The three-exhibit order is forced. Rearranging the scratchpad and typing the exhibit duplicated work. | Players can now use the second exhibit directly. Fossil precedes telescope, which precedes painting. Keyboard movement and text entry remain available. Only one route exists. |

## Quality gates

“Reached” refers to the specific observable criterion in that row. No engineering check establishes an overall 9/10 rating.

| Dimension | Baseline weakness | Target and acceptance check | Outcome and next evidence |
|---|---|---|---|
| Visual identity | Hero art had little connection to the featured puzzle. | Recognize the same cabinet from discovery through the reveal. Compare the three scenes and ask a new player what the object does. | **Partial.** Coherent artwork and Hex now exist. Recognition needs participant evidence. |
| UI finishing | Equal catalog emphasis and a small inline ending. | Give the feature and result distinct hierarchy without overflow or buried actions. Inspect desktop and phone screenshots. | **Partial.** Featured layout, compact mobile card and dedicated result verified. Physical-device review remains. |
| UX intuitiveness | No mission introduction and no reload recovery. | Start, explain the objective and finish without assistance. | **Partial.** Browser journey completed. Unassisted comprehension is unverified. |
| Game design | Most puzzles used the same text entry. | Let players manipulate evidence or a game object and see meaningful feedback. | **Partial.** Wheels, shelves and itinerary verified. Enjoyment and pacing require observation. |
| Mission quality | One-clue language answer and identical lock replays. | Unique lock solutions and a language puzzle requiring both constraints. | **Reached for these logic gates.** Exhaustive lock digit checks and phrasebook intersection tests passed. Catalog difficulty is unverified. |
| Interaction design | Arranging museum exhibits did not fill the answer. | Use the arrangement, retain an alternative input, handle retry and replay. | **Reached for these controls.** Chrome completed shelf and itinerary submissions, wheel manipulation, typed entry and replay. |
| Cinematic immersion | Generic artwork did not resolve into an in-game event. | Studio image, interactive object and a reveal connected by the same narrative. | **Partial.** Journey captured. Emotional impact needs players. |
| Neutral Friendly | Existing neutral illustration was separate from the mission. | Daylight scene and readable workbench across the entire journey. | **Partial.** Neutral screens verified. Perceived warmth and full contrast coverage unverified. |
| Dark experience | Standard text cards carried the mission. | Distinct night scene, readable evidence and visible physical controls. | **Partial.** Dark journey verified in Chrome. Test low-brightness phone displays. |
| Multiplayer collaboration | Rooms and authenticated clue delivery absent. | Two identities in one room resolve the same round without private clue leakage or duplicate rewards. | **Unverified, release blocker.** Requires implementation and two-account integration testing. |
| Localization | Existing translations covered the basic Solo form. | New briefing, wheels, feedback, explanations and controls available in EN/FR/JA with stable answers. | **Partial.** Layout matrix and translated clue tests passed. Native editorial and IME review remain. |
| Responsive design | Earlier catalog smoke tests did not cover a featured tile or console. | No horizontal overflow at 320, 768 or 1280px across two themes and three locales. | **Reached for the catalog and active-game matrix.** Physical keyboards and tablet orientations remain untested. |
| Accessibility | Plain entry worked; tactile controls and result navigation were absent. | Labeled buttons, typed alternative, focus on outcome and optional evidence review. | **Partial.** Browser controls worked. Screen reader, switch control, full keyboard-only and WCAG conformance reviews remain. |
| Performance | No size budget for the new story and illustrations. | Record build cost, load only the selected scene and avoid adding a runtime dependency. | **Partial.** JS 12.12 → 15.16 kB gzip; CSS 3.68 → 5.01 kB. Each chosen JPEG is about 200 KiB before caching. Device load time remains unmeasured. |
| Stability | Reload discarded the puzzle. | Restore draft, marks and edition without sending a submission. Reopen result and recover from blocked requests. | **Reached for the tested Guest Solo journeys.** Refresh, retry, replay and explicit exit passed. |
| Security | Only public Solo API boundaries existed. | Server evaluates answers and withholds solutions until success. Authenticated private rooms also need database enforcement. | **Partial.** Solo tests pass. Tab state is display-only and cannot award XP. Multiplayer authorization and database isolation remain unverified. |

## Verification record

| Check | Classification | Evidence |
|---|---|---|
| Baseline and final test/build | Passed | 10 baseline tests, 12 final tests, both Vite builds successful. |
| Reference journey | Passed | Featured entry, briefing, wheels, incorrect and correct answer, full-width digits, explanation, evidence review, next combination and replay. |
| Unique solutions | Passed | Checked all possible outer digits for each edition in all three localized clue sets. Verified the five-letter and r constraints separately and jointly against all printed dictionaries. |
| Combined layouts | Passed | 18 active-game and 18 catalog combinations. French mobile catalog failed an intermediate pass and passed after correction. |
| Other Solo missions | Passed | All five solved through the browser, including shelf selection, Japanese exhibit selection and French answer validation. |
| Network failures | Passed | Blocked catalog then retried. Blocked answer then submitted successfully after restoring connectivity. |
| Student playtest, native readers, physical IME and assistive technology | Not Tested | Requires participants or devices. |
| Auth, rooms, private clue distribution, XP, Render deployment, database compatibility | Not Tested | No connected database, schema migrations or authenticated implementation. No deployment attempted. |

For repeatable browser checks, run a local production build and open it in a disposable Chrome profile with remote debugging. Set `FRAGMENT_TEST_ORIGIN` and `FRAGMENT_DEBUG_PORT` to that local origin and debugging port, then run `node scripts/verify-golden.js`. This check changes preferences and completes Solo rounds in that profile.

## Student playtest and owner feedback

Recruit 5–8 university students for an initial 15-minute Solo session. Include different puzzle experience levels, preferred languages and phone sizes. Use a fresh tab. Observe silently until the participant asks for help. Record the first hesitation, what they expected and the exact intervention. Do not show them the solution.

1. From the home screen, find a mission to play. Record time to start and first action.
2. At the briefing, ask “What are you trying to do?” Record the answer verbatim.
3. Have the participant solve the puzzle. Record attempts, input method, mistaken actions and requests for help.
4. With a partial answer, ask them to switch appearance and language. Record whether they can resume and whether they believe their work was kept.
5. At the reveal, ask why the answer worked. Offer a free choice to replay, start another mission or stop. Record actual choice and reason.
6. Once authenticated rooms exist, run a separate paired test. Have one student create a room and the other join, choose different languages and themes, exchange clues and submit a shared answer. Record join time, clues contributed by each player, misunderstandings and whether both see the same result. Mark this task unavailable in current sessions.

| Participant code / device / language | Task | Independent / assisted / incomplete / unavailable | Time / attempts | Error or hesitation | Exact quote or observed action |
|---|---|---|---|---|---|
| | | | | | |

Ask for satisfaction from 1–5 and willingness to play another mission, with one reason for each. Report counts alongside denominators, assistance and device context. Keep proposed fixes in a separate column from observations. No participant outcomes have been collected.

## Repository delivery

Edited existing client entry, all three locale files, mission metadata, Express routes, mission content, explanations and mission tests. Updated README, design system, changelog and test report. Added the lock console, Solo working-copy helper, workshop stylesheet, server lock editions, the Chrome verification script, two JPEGs, Hex SVG, this audit and the screenshot gallery. No package dependency or database migration was added.

Git reported an unborn `main` with project files untracked at baseline and delivery. No commit, push or deployment was made. Suggested review batches are `feat: build the Lab Lock workshop journey`, `fix: restore guest solo working copies on refresh` and `test: validate localized puzzles and golden journey regressions`.

## Refonte arcade — livraison du 7 décembre

Le nouveau brief utilise l’image jointe comme référence de grain, de couleur et de superposition. La vérification du point de départ repose sur l’application locale, les captures du dépôt et une nouvelle capture en français. À 1024 px de largeur, le bandeau occupait 510 px et le bas de l’action principale se trouvait à 550 px du haut. La police calculée du titre était Georgia. Le laboratoire apparaissait deux fois en grand et les cinq autres jeux utilisaient des dessins au trait.

### Comparaison visuelle

[Avant](docs/arcade/before.png) · [Accueil sombre](docs/arcade/home-dark.png) · [Accueil clair](docs/arcade/home-light.png) · [Mobile japonais](docs/arcade/mobile.png) · [Introduction](docs/arcade/brief-dark.png) · [Console claire](docs/arcade/lock-light.png) · [Résultat](docs/arcade/result-dark.png) · [Entraînement](docs/arcade/practice-fr.png)

La composition sépare le cadenas flottant de l’accueil et la scène de l’atelier qui introduit la mission. Le grain est une petite texture répétée. Les deux thèmes partagent les commandes et adaptent les couleurs du décor et du texte. La première inspection a conduit à réduire le grain et à rentrer le cadenas dans le cadre mobile. Une correction de spécificité CSS masque désormais le bandeau aussi pendant le jeu en thème clair.

Trois symboles géométriques sont disponibles pour la revue du propriétaire. Le [prisme en trois pièces](docs/arcade/mark-1.svg) a été choisi pour ses espaces négatifs lisibles en petit et sa silhouette monochrome. Les alternatives sont [le maillon](docs/arcade/mark-2.svg) et [les équerres](docs/arcade/mark-3.svg). Le prisme est utilisé dans la navigation, le favicon et l’indicateur de chargement.

Les principales modifications concernent src/main.js, src/arcade.css, src/workshop.css, src/practice.js, src/mission-tool.js, les trois fichiers de traduction, index.html, public/art et scripts/verify-golden.js. Les illustrations créées avec le générateur d’images et intégrées au produit se trouvent sous public/art en WebP. Le brief commun était une miniature 3D tactile sur fond coloré, sans texte ni réponse visible. Les sujets étaient un cadenas et sa clé, un atlas céleste, une radio végétale, une pochette de voyage, un terminal miniature et un parcours architectural. La vignette du laboratoire reprend un cadrage de l’atelier existant.

### Contrôles exécutés

| Contrôle | Résultat |
|---|---|
| Tests et compilation | Réussi. 12 tests Node et build Vite. JavaScript 17,64 kB gzip et CSS 6,51 kB gzip. |
| Accueil | Réussi. 360, 390, 768, 1024, 1440 et 1920 px, deux thèmes et trois langues. Aucun débordement horizontal mesuré. Jouer est visible dans les 36 combinaisons. À 1024 × 500 en français, le bouton se termine à 285 px dans la dernière passe. |
| Laboratoire | Réussi. Ouverture, briefing et résultat dans les deux thèmes. Trois combinaisons validées par le serveur. 18 variantes de la console, retour via le logo, reprise, rechargement et conservation de la saisie vérifiés. |
| Autres jeux | Réussi. Cinq missions terminées dans Chrome par leur interface dédiée. Décodage de STAR au curseur, sélection du français via le bouton japonais, reprise des deux valeurs du programme après rechargement, choix d’étagère et ordre des expositions. |
| Entraînement facultatif | Réussi. Révélation des deux indices, essai incorrect, choix correct et retour aux jeux. |
| Comptes, salles, indices privés, XP | Non testés. Le dépôt implémente le Solo invité. Il ne contient aucun flux authentifié ni migration Supabase. |
| Évaluation humaine et accessibilité complète | Non testées. Le protocole étudiant ci-dessus reste à exécuter, ainsi que la revue sur appareils physiques et avec lecteur d’écran. |

Git reste sur main sans commit initial. Les sources sont non suivies. Aucune dépendance ni migration ajoutée. Découpage proposé pour la revue : `feat: redesign arcade home and mission discovery`, `feat: add playable practice and puzzle controls`, `test: cover mission resume and theme visibility`.
