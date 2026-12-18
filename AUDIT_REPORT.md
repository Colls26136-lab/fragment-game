# FRAGMENT — Initial Technical and Product Audit

**Audit date:** 2026-12-04  
**Scope:** Existing repository, specification, frontend, Express API, mission data, build configuration and tested behavior.  
**Status:** Initial Phase 1 audit

## 1. Executive summary

The repository is at an early MVP/prototype stage. It has a responsive Solo mission catalog and a small Express API, but it does not yet contain the authentication, database, multiplayer, profile, history, XP persistence or Mission Builder systems required by the approved specification.

The main immediate product risk is architectural: the current implementation is a browser SPA plus an in-process mock data API, not a server-authoritative multiplayer application. The main integrity risk is that the prototype answers and mission secrets are held directly in the Node.js process and are not separated behind authenticated, database-backed endpoints. This is acceptable for the current unauthenticated Solo demo only; it must not be reused as the multiplayer truth model.

No destructive or production changes have been made. This audit creates findings only and proposes a safe implementation sequence.

## 2. Repository and configuration

| Area | Finding | Severity |
|---|---|---|
| Git repository | The project directory is not inside a Git repository. No branch, uncommitted-change review or Git history was available. | High |
| Documentation | `SPECIFICATION.md` exists and is approved. No `README.md`, migration, deployment or test report exists. | Medium |
| Supabase | No Supabase client, Auth configuration, PostgreSQL migration, Realtime integration or RLS policy was found. | Critical |
| Render | No Render service configuration or deployment guide was found. | High |
| Environment | Only `.env.example` exists. No Supabase credentials or privileged keys are present in the reviewed workspace. | Medium |
| Dependencies | The stack is intentionally lightweight: Vite, vanilla JavaScript, CSS and Express. No framework or animation library has been added unnecessarily. | Positive |
| Build output | `dist/` is present and generated, but is ignored and may become stale unless rebuilt. | Low |

### Repository integrity impact

The absence of Git means existing developer work cannot currently be compared against a baseline. Before implementation batches, the project should be initialized and its first baseline/upgrade commit strategy should be agreed. This is a repository/setup action, not destructive.

## 3. Detailed findings

### FR-001 — Multiplayer and authentication are absent

**Severity:** Critical  
**Evidence:** The frontend has no login/profile state; the API exposes no authenticated identity or protected routes.  
**Likely cause:** The implementation stopped after the initial Solo/prototype vertical slice.  
**Impact:** Core approved MVP journeys cannot operate: account creation, rooms, lobby, private clues, multiplayer timer, history or XP.  
**Proposed solution:** Add Supabase Auth first, with verified JWT middleware and user/profile creation. Then add room/game database entities and server-authoritative transitions.

### FR-002 — Database entities and RLS do not exist

**Severity:** Critical  
**Evidence:** No SQL migrations, Supabase client, table definitions or RLS policies are present.  
**Likely cause:** The database phase was not started.  
**Impact:** There is no durable membership, room, game, clue assignment or XP integrity boundary.  
**Proposed solution:** Create a single reviewed migration defining profiles, missions, rooms, memberships, games, assignments, submissions and XP ledger. Enable RLS and test with at least two identities.

### FR-003 — Correct answers are held in server process data

**Severity:** High for multiplayer, currently confined to Solo  
**Evidence:** `server/missions.js` exports answer values in the same module used by the Express process. Public endpoints omit the answer and game-specific endpoints currently expose all Solo clues.  
**Likely cause:** The prototype was designed for an unauthenticated Solo-only implementation.  
**Impact:** This model cannot enforce per-player clue privacy or a multiplayer reveal lifecycle. It also makes answer configuration and multilingual missions harder to secure and maintain.  
**Proposed solution:** Move immutable mission secrets into database-only/server-only records. API responses must separate public metadata, caller-owned clues and terminal reveal payloads.

### FR-004 — Solo answer endpoint has no replay/idempotency or XP model

**Severity:** Medium  
**Evidence:** `POST /api/missions/:id/answer` only returns `{ correct }`; it has no authenticated user/run identity or XP result.  
**Likely cause:** Guest and authenticated Solo behavior are not yet separated.  
**Impact:** Signed-in XP cannot be awarded safely, and repeated requests cannot be distinguished.  
**Proposed solution:** Add an authenticated optional Solo run identifier and server-created XP ledger entry only for signed-in catalog wins. Keep guest runs stateless.

### FR-005 — CORS is not an authorization boundary

**Severity:** Medium  
**Evidence:** The API checks `Origin` but has no bearer-token verification or protected-route authorization.  
**Likely cause:** The prototype has not reached authentication.  
**Impact:** CORS does not prevent direct API requests or programmatic calls.  
**Proposed solution:** Add Supabase JWT verification and database membership checks. Retain CORS as a browser-hardening layer only.

### FR-006 — Room, timer and game state transitions do not exist

**Severity:** Critical  
**Evidence:** No room, lobby, deadline or game state code exists.  
**Impact:** Browser refresh, reconnection, duplicate starts/submissions and concurrent state changes remain undefined.  
**Proposed solution:** Use database state machines and atomic RPC/server transactions. Store `deadline_at` in PostgreSQL and use database/server time for resolution.

### FR-007 — The XP formula is not implemented

**Severity:** High  
**Evidence:** No result records or ledger exist.  
**Impact:** The approved +100/+25/+50 XP rules cannot be enforced and duplicate rewards are possible.  
**Proposed solution:** Centralize result validation and award creation server-side. Enforce a unique award source in PostgreSQL.

### FR-008 — Mission Builder and private drafts are absent

**Severity:** Medium  
**Evidence:** No Mission Builder route, builder UI or draft entities exist.  
**Impact:** The approved private-draft user journey is unavailable.  
**Proposed solution:** Implement text-only private drafts after multiplayer state and secret-clue authorization are stable.

### FR-009 — Internationalization is absent

**Severity:** High  
**Evidence:** User-visible strings are embedded in `src/main.js`, mission strings are embedded in `server/missions.js`, and there is no locale architecture or `lang` switching.  
**Impact:** The English/French/Japanese upgrade cannot be delivered safely by string replacements alone.  
**Proposed solution:** Introduce `src/i18n/index.js` and en/fr/ja resources, stable API error codes and localized mission records keyed by language-independent mission/question identifiers.

### FR-010 — Mission quality and localization are insufficient

**Severity:** Medium  
**Evidence:** Six missions are present, but the repository contains no native-reviewed translations, solution explanations or recorded playtest evidence.  
**Impact:** Missions could be ambiguous or culturally inappropriate across locales.  
**Proposed solution:** Separate clues, answer aliases and solution explanations from display copy. Document and playtest all English/French/Japanese mission text.

### FR-011 — API has incomplete loading and retry behavior

**Severity:** Medium  
**Evidence:** The frontend offers a catalog load error but no timeout/retry policy, stale-response protection or API request cancellation.  
**Likely cause:** First implementation lacked a shared fetch client.  
**Impact:** Slow networks and Render cold starts can leave unclear states or duplicate UI actions.  
**Proposed solution:** Add a centralized fetch wrapper with timeouts, abort support and error-code mapping. Retry only safe/idempotent reads.

### FR-012 — Frontend is a single growing DOM module

**Severity:** Medium  
**Evidence:** `src/main.js` owns markup, rendering, navigation and Solo logic. `src/style.css` is a large monolithic stylesheet.  
**Impact:** Authentication, lobby, game, localization and settings will make this structure harder to maintain and test.  
**Proposed solution:** Extract hash-routed views and lightweight state modules without adding a framework. Keep native DOM/CSS and reusable components.

### FR-013 — Accessibility needs broader manual validation

**Severity:** Medium  
**Evidence:** Core controls have labels/focus styles and responsive layout, but dynamic result, navigation and language announcements need testing.  
**Likely cause:** Accessibility was partly implemented in the initial Solo UI, not audited comprehensively.  
**Impact:** Screen-reader and keyboard behavior is not yet established across future routes/dialogs.  
**Proposed solution:** Add semantic landmarks, live regions, focus management and automated/manual WCAG-oriented checks.

### FR-014 — Mobile browser behavior requires device test coverage

**Severity:** Medium  
**Evidence:** CSS includes a 640px breakpoint and an earlier 360px smoke check reported no overflow, but no Playwright evidence exists for 320/390/430/768/1024/1440 or landscape.  
**Impact:** Long Japanese/French text and fixed game controls may overflow or become difficult to reach.  
**Proposed solution:** Build viewport and IME test coverage before implementing fixed countdown or answer controls.

### FR-015 — Answer normalization is narrow

**Severity:** Medium  
**Evidence:** The Solo answer normalizer only normalizes Unicode, whitespace and case. No aliases or multilingual answer rules exist.  
**Impact:** Future localized answers or Japanese input may be accepted inconsistently.  
**Proposed solution:** Store answer normalization and stable aliases explicitly per mission. Never validate against translated display text.

### FR-016 — Express trust and process architecture need production hardening

**Severity:** High  
**Evidence:** The server binds in-process state and has no rate limiting, request timeout policy, structured logging or health/readiness separation.  
**Impact:** Render restarts lose timers/rooms if state becomes in-process; abusive endpoints have no throttling.  
**Proposed solution:** Keep timers and game state in PostgreSQL. Add Helmet-equivalent secure headers, request limits, rate limiting and structured, secret-safe logging.

## 4. Positive observations

- The approved visual identity is already represented through the core palette and Space Grotesk/Manrope direction.
- Public Solo mission payloads do not include answer values.
- Solo answer normalization has initial unit coverage.
- The build is lightweight and responsive at the initial smoke-test width.
- The CORS middleware rejects a tested untrusted origin and prevents the API from reflecting an arbitrary origin.
- No privileged Supabase credentials or secrets were found in the reviewed project files.
- The workspace contains no unnecessary frontend framework or animation dependency.

## 5. Safe upgrade strategy

1. Initialize Git without destructive operations, create a baseline and document preserved work.
2. Stabilize the project structure and shared error/client utilities.
3. Add Supabase Auth and profile storage with migrations and RLS.
4. Implement the room/game database model and atomic server-authoritative transitions.
5. Add private clue assignment/reveal, 8-minute deadlines, reconnect grace and XP ledger.
6. Add Mission Builder private drafts.
7. Refactor the frontend into maintainable views and authenticated navigation.
8. Add English/French/Japanese resources and multilingual mission representation.
9. Add mobile, accessibility, security and localization regression coverage.
10. Update all required documentation and, only after approval, prepare deployment.

## 6. Implementation plan

### Immediate safe work

- Create project and developer documentation.
- Extract mission/API constants and stable error codes.
- Add a request wrapper with timeout and abort support.
- Add testable game-state and normalization helpers.
- Add an initial i18n shell that does not disturb current room/game state.

### Requires migration or credential approval

- Supabase project setup and environment variables.
- Database migrations and RLS.
- Supabase Auth URL/provider configuration.
- Realtime channel policies.
- Production Render configuration.

### Requires explicit product approval before implementation

- Any change to XP values or room timing already approved in `SPECIFICATION.md`.
- Public/community mission sharing.
- Any paid or external AI translation service.
- Production database migrations or destructive schema changes.
- Git commits and pushes.
- Production deployment.

## 7. Verification status

| Check | Status | Evidence |
|---|---|---|
| Unit tests | Passed | Existing 3 Node tests passed in the previous implementation phase. |
| Production build | Passed | Vite build produced `dist/`. |
| Six mission answer smoke test | Passed | All six correct answers accepted and a blank answer returned HTTP 400. |
| Public answer secrecy | Passed | Mission catalog payload omitted answer fields in smoke tests. |
| 360px overflow | Passed | Prior browser test showed no horizontal overflow at 360 CSS px. |
| Authentication | Not tested | No authentication implementation exists. |
| Multiplayer | Not tested | No room/game implementation exists. |
| Supabase/RLS | Not tested | No Supabase configuration or database exists in the workspace. |
| Reconnection | Not tested | No persisted game state exists. |
| English/French/Japanese | Not tested | No i18n resources exist. |
| 320/390/430/768/1024/1440px | Not tested | Viewport matrix has not been run. |
| Accessibility | Not tested | No automated/complete manual audit has been run. |
| Git integrity | Not tested | Workspace is not a Git repository. |

## 8. Remaining questions before broad implementation

The approved specification does not require further product decisions to begin. However, the implementation needs credentials and project configuration:

- Supabase project URL and anonymous/publishable key for development.
- Whether registration should require email confirmation.
- Render service/environment names.
- A preferred Git hosting repository once Git initialization is approved.

No privileged key should be provided in chat or source files. These values should be configured through environment variables and deployment secret settings.

## December 7 implementation baseline and priorities

Immediately before the dual-theme work, the repository had an unborn main branch, six public catalog missions, translated Solo payloads, four passing Node tests, a working Vite build and an existing deployment guide. There were no Supabase migrations or account/room routes. The baseline screenshot is in TEST_REPORT.md.

The implementation order was to correct localized answer validation and stale requests, establish theme tokens and pre-render selection, then revise discovery, gameplay and results. Browser checks covered locale, viewport and appearance combinations and informed a Japanese headline adjustment. The current verification report supersedes older test counts above.
