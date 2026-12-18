# FRAGMENT — Bug Report

This report records known issues and unresolved risks. It is separate from the initial audit and must only contain verified findings or clearly labeled untested areas.

## Critical or high

- No Supabase Auth or protected API routes.
- No database-backed multiplayer rooms or games.
- No RLS policies or migrations.
- No persisted XP or game history.
- No private multiplayer clue assignment or reveal lifecycle.
- No Git history because the repository was only initialized during this upgrade.

## Medium

- Some static interface copy is not yet localized.
- Mission translations and native-speaker review are not available.
- Realtime recovery and refresh behavior are not implemented.
- Mission Builder private drafts are not implemented.
- Full 320–1440px and device/IME testing is pending.
- Automated accessibility testing is pending.

## Resolved in this upgrade phase

- `npm run dev` now starts both the Vite frontend and Express API; running only Vite previously caused the catalog proxy to return 500.
- Catalog failures now show localized recovery guidance and a retry button.
- The public mission catalog no longer exposes mission prompts, clues, answer hints or answers.
- API requests now have timeout and offline handling.
- Japanese IME composition is guarded from accidental submission.
- English/French/Japanese locale resources and browser-language detection are available.
- API error codes have a stable frontend mapping.
- Browser viewport smoke testing found no horizontal page scrolling from 320px through 1440px.
- Catalog and Solo mission content is localized for all six built-in missions. Native-speaker review is still pending.

## Guest Solo follow-up

The previous answer comparison recognized only the English canonical string. The French hint requested a French answer, and the Japanese museum prompt named the exhibit in Japanese. Both missions now have server-side answer aliases. Public catalog fields use an explicit allowlist. Correctness explanations are returned only after successful Solo validation.

The previous language handler redrew the catalog but skipped an open puzzle. The current game retains its state and updates the displayed language. The answer field becomes read-only during validation, and a response from a previously closed mission cannot replace a newer mission. The production SPA root now matches the Express 5 route. See the current evidence in TEST_REPORT.md.
