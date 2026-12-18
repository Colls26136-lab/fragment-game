# FRAGMENT — Changelog

## 2026-12-04

- Initialized a local Git repository without creating a commit.
- Added the initial technical and product audit.
- Added English, French and Japanese locale resources and browser-language detection.
- Added centralized API timeout, offline and abort handling.
- Added stable API error codes.
- Prevented catalog payloads from exposing prompts, clue fragments or answer hints.
- Added Japanese IME submission protection.
- Added French and Japanese translations for the main navigation, home, catalog, game instructions and feedback shell.
- Added localized catalog labels and localized Solo mission payloads for all six built-in missions.
- Added project, bug, test, design, localization and deployment documentation.

## 2026-12-07

- Fixed local catalog loading by starting Vite and Express together with `npm run dev`.
- Added a localized catalog retry action and clearer service-unavailable guidance.

### Guest Solo and dual appearance

- Added two art-directed themes, device appearance tracking, local preferences and visual theme previews before play.
- Added searchable, localized mission discovery, six original vector covers and two original hero images.
- Added clue bookmarks, a keyboard-operable museum itinerary, localized solution explanations, replay and next-mission actions.
- Fixed localized answer acceptance, in-flight answer editing, stale mission responses, active puzzle translations, production root routing and optional split-host API configuration.
- Added regression tests for catalog field exposure, answer equivalence, puzzle constraints and theme precedence.

### The Lab Lock workshop

- Featured The Lab Lock with separate night and daylight artwork, a mission briefing, operable combination wheels and a dedicated Hex reveal.
- Added three server-validated lock editions, a shelf selector and direct submission of the selected middle museum exhibit through the answer form.
- Rewrote the phrasebook puzzle so that solving it requires combining two clues. Preserved its mission ID and accepted answers.
- Added tab-local working copies for refresh recovery, localized result actions and an optional evidence review.
- Added finite-space puzzle checks, a repeatable Chrome journey check, before-and-after screenshots and a student evaluation protocol in PRODUCT_QUALITY_AUDIT.md.

## 2026-12-08

- Reworked six existing mission boards and added eight original worlds for 14 illustrated Solo games.
- Published 45 replay editions in English, French and Japanese. Express validates each edition and returns the explanation after success.
- Added game families, full route and program proposals, an accessible visual mode for Echo, and lazy loading for the new game boards.
- Verified the edition journeys in Chromium, ran the responsive matrix and preserved guest draft recovery. The build and 41 Node tests passed.
