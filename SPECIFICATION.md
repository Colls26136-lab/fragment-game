# FRAGMENT — Product and Engineering Specification

**Status:** Approved for implementation — 2026-12-03  
**Product:** FRAGMENT  
**Tagline:** Nobody knows everything.  
**Concept:** Different clues. Different minds. One solution.

This document defines a focused first release for FRAGMENT, a browser-based collaborative puzzle game for university students and educators. It is a product and implementation specification, not application code. Decisions confirmed in discussion are recorded as requirements; any remaining implementation details are not authorization to begin coding.

## 1. Product vision review

FRAGMENT's core mechanic is a strong, teachable differentiator: each player sees only part of the evidence, so a team must communicate and reason together to solve a shared mission. The product should make this mechanic understandable within the first round and reward collaboration rather than speed or individual knowledge alone.

The strongest MVP is a polished, reliable loop supported by a small, tested mission set—not a broad content platform. The project is suitable for a university software engineering project because it demonstrates authentication, role-based access, relational data, realtime updates, server-side validation, responsive UI, testing, and deployment without requiring AI or a large content pipeline.

The visual identity should feel playful and distinctive while keeping clues readable and the active game calm. Use the specified palette, Space Grotesk headings, Manrope interface/body text, geometric avatars, and responsive Bento-inspired layouts. Avoid copying any named product's interface. Prioritize keyboard operation, clear focus indicators, readable contrast, and reduced-motion behavior over decorative effects.

## 2. Decisions and working assumptions

### Decisions from discussion

- Multiplayer rooms support **2–6 players**.
- The MVP Mission Builder creates **simple private drafts** containing a title, category, prompt, answer, and clue fragments.
- Accounts are required for multiplayer, XP, and saved history. **Guest Solo** play is allowed.
- An **Express API** is authoritative for multiplayer state, answer validation, and scoring. Supabase provides Auth, PostgreSQL, Realtime, and Row Level Security (RLS).
- Multiplayer rounds last **8 minutes**.
- XP awards are **+100 per player for a multiplayer win**, **+25 per player for a multiplayer loss/timeout**, and **+50 for an authenticated Solo win**. Guests earn no persistent XP.
- A disconnected multiplayer player has **5 minutes** to reconnect and reclaim their seat; the game timer continues during disconnection.

### Working assumptions

- A player can play a private mission draft in Solo preview. Drafts are not published to the public catalog or joinable in multiplayer in the MVP.
- The host selects a catalog mission before a round. A room has one active round at a time.
- Any active player may submit the team's single final answer. The server accepts at most one final submission per round.
- Solo play is untimed by default; multiplayer uses the confirmed 8-minute, server-controlled round deadline.
- The server awards the confirmed XP amounts only for validated results and records each award idempotently. The XP award is per eligible player and game; abandoned games do not count as wins or losses and receive no multiplayer result award.
- MVP avatars are selected from a small set of built-in geometric options. User-uploaded avatar images and Supabase Storage are unnecessary for the first release.
- The initial catalog contains a small, curated set of missions. A recommended target is six missions spanning at least four categories; each must be playtested before release.

## 3. MVP definition

### In scope

1. Sign up, sign in, sign out, and authenticated profile management through Supabase Auth.
2. Editable unique username and built-in geometric avatar selection.
3. Public catalog browsing with mission title, category, short description, and supported player count.
4. Solo play for catalog missions, plus Solo preview of the signed-in user's private drafts. Guest Solo sessions are not persisted and do not award saved XP or history.
5. Private multiplayer rooms with an unguessable join code, authenticated joining, a 2–6 player capacity, and a lobby.
6. Host mission selection and round start after the minimum player count is met.
7. Private, per-player clue assignment; a team discussion phase; a shared final answer; and a reveal after success, timeout, or end of round.
8. Server/database-authoritative round deadlines, answer checking, and XP awards.
9. Personal game history and XP totals for signed-in users.
10. A simple private Mission Builder: create, edit, preview, and delete drafts with title, category, prompt, answer, and clue fragments. Drafts are not published or used in multiplayer.
11. Responsive desktop and smartphone layouts, keyboard navigation, visible focus, accessible labels, and reduced-motion support.
12. Deployment of the Vite frontend and Express API, with Supabase as the managed backend.

### Out of scope for MVP

- Team Battle, Classroom mode, daily challenges, community rankings.
- Advanced Mission Builder, public/community mission publishing, moderation workflow.
- AI-generated missions or any required external AI integration.
- Progressive Web App/offline play, advanced avatar customization, and user-uploaded media.
- Voice/video chat, direct messaging, public matchmaking, tournament play, and multi-round campaigns.
- Complex ranking, anti-cheat analytics, or competitive matchmaking.

## 4. Player roles and permissions

| Role | Permissions |
|---|---|
| Guest | Browse public catalog and play Solo. Cannot create/join multiplayer rooms, create saved drafts, earn persistent XP, or view saved history. |
| Signed-in player | Manage own username/avatar; play Solo; create and manage own private drafts; create rooms and join with a valid code; see only their own assigned clues before reveal; submit the team's final answer; view own history and XP. |
| Room host | Signed-in player who created the room. In the lobby, select a mission, start when valid, and close the room. May remove a player only while the room is in the lobby. Cannot view another player's private clue or change a running round's mission, deadline, answer, or score. |
| Room member | Signed-in player in the room. May mark ready/unready, view lobby state and their own assigned clue, participate in discussion, submit the one team answer if none has been accepted, and reconnect to their active game. Cannot change host-only lobby settings or inspect another member's clue. |
| System/API | Verifies identity and membership, enforces capacity and state transitions, assigns clues, controls deadlines, validates submissions, reveals content at the appropriate phase, and records XP/history. |

The room host has no special access to secret clues or answers. During an active game, host disconnection does not stop the round. If a host leaves in the lobby, transfer hosting to the earliest-joined remaining member; if none remain, close the room.

## 5. Multiplayer game lifecycle

1. **Room creation:** An authenticated user creates a private room. The server generates a high-entropy, non-sequential join code, stores the host membership, and returns the code once the room exists.
2. **Lobby:** Other authenticated users join using the code. The server checks that the room is open and below capacity. Members can ready/unready. The host chooses a published catalog mission.
3. **Start validation:** The host starts only when 2–6 members are present, all members are ready, the mission supports the player count, and the room is still in the lobby. The server creates the game record and records a deadline using database/server time.
4. **Clue assignment:** The server assigns fragments according to the mission's tested allocation rules. Every player receives only their own fragment(s), through an authorized response. Realtime messages may announce phase/status changes, but must not contain private clues or answers.
5. **Active collaboration:** The server is the source of truth for phase and deadline. Clients display a countdown derived from the stored deadline; they do not decide whether time remains.
6. **Team submission:** Any active member may submit one final answer. The server authenticates the player, verifies membership and active state, checks the authoritative deadline, normalizes input according to that mission's explicit answer rules, and atomically accepts at most one submission for the game.
7. **Resolution:** A correct answer resolves the game as a win. An incorrect accepted answer or an expired deadline resolves it as a loss. The MVP has one final team submission, not iterative guessing.
8. **Reveal:** After resolution, all room members may see the correct answer and all fragments. Reveal content is unavailable before this phase.
9. **Rewards and history:** The server writes the result, eligible participants, and XP ledger entries transactionally/idempotently. Clients receive the finalized result and can open their history.
10. **Disconnect/reconnect:** Membership and game state persist in the database, not process memory. A returning member re-authenticates and rejoins the same game within the 5-minute grace period. A disconnected member's seat remains reserved until the grace period expires. The timer continues regardless of client connectivity. If fewer than two players remain connected, the round still resolves by its deadline; do not silently pause or extend it.

Room lifecycle states: `lobby`, `in_progress`, `completed`, `closed`. Game states: `active`, `won`, `lost`, `abandoned`. State changes must be validated as legal transitions on the server/database.

## 6. Main user journeys

### A. First-time guest Solo player

1. Opens the landing/catalog experience and understands that clues are split between players.
2. Chooses a catalog mission and starts Solo.
3. Sees the prompt and all fragments, enters an answer, and receives a result and reveal.
4. Is offered account creation to save progress; playing Solo does not require accepting.

### B. Signed-in multiplayer host

1. Creates an account, chooses a username/avatar, and signs in.
2. Creates a room and shares the join code outside the application.
3. Selects a mission after players join; waits for readiness; starts the round.
4. Reads only their own clue, collaborates through the team's chosen external communication, and submits the final answer.
5. Sees the shared outcome, full reveal, XP result, and saved history.

### C. Multiplayer member

1. Signs in, enters a room code, and joins the lobby.
2. Marks ready and waits for the host to start.
3. Receives only their own clue and collaborates without seeing others' private content.
4. May submit the final answer once if no teammate has already done so.
5. Sees the reveal and result; can reconnect to the same active round after a transient disconnect.

### D. Mission author

1. Signs in and opens Mission Builder.
2. Creates a private draft with title, category, prompt, answer, and clue fragments.
3. Receives validation feedback for missing fields, invalid content, or too few/many fragments.
4. Previews the draft in Solo; edits or deletes it.
5. Draft remains private and is never returned by public catalog or multiplayer endpoints.

### E. Returning player

1. Signs in and views their profile, XP total, and paginated game history.
2. Opens a completed game to review its answer and all clues.
3. Cannot use history access to retrieve another player's private profile or unrevealed game content.

## 7. Data model proposal

Use UUID primary keys, foreign keys, timestamps, constrained status values, and database uniqueness constraints for integrity. Exact column names are implementation details unless they affect an API contract.

| Entity | Purpose and key relationships |
|---|---|
| `profiles` | One-to-one with Supabase `auth.users`; unique normalized username, built-in avatar key, created/updated timestamps. A user can own drafts and join games. |
| `missions` | Catalog metadata: title, category, description, publication status, supported player range, and version. Public read is limited to published metadata/content that is safe to show. |
| `mission_secrets` | Protected answer and answer-normalization policy, separated from publicly readable mission metadata. Accessible only to trusted server logic until reveal. |
| `mission_fragments` | Ordered clue fragments linked to a mission/version. Not directly readable by clients before assignment/reveal. |
| `mission_drafts` | Owner-linked private mission draft fields: title, category, prompt, answer, and status. RLS restricts access to the owner; drafts are not catalog missions. |
| `draft_fragments` | Fragment text and order linked to a draft. Readable only by the owner. |
| `rooms` | Join-code hash, host user, selected mission, status, capacity, creation/expiry timestamps. Never expose internal secrets or unnecessary user data. |
| `room_members` | Room/user relationship, role, ready state, join order, connection/reconnect metadata. Unique `(room_id, user_id)`; capacity and role changes are server-enforced. |
| `games` | One round linked to a room and immutable mission version; state, started time, authoritative `deadline_at`, resolved time, and result. |
| `game_members` | Snapshot of each participant for a game, including participation status and reconnect grace expiry. Prevents room membership changes from rewriting completed history. |
| `game_clue_assignments` | Maps game members to fragment IDs. Private reads are limited to the assigned user before reveal; server may access for assignment and reveal. |
| `game_submissions` | At most one accepted team answer per game, with submitter, safe submission/result metadata, and timestamp. Enforce unique `game_id`; never expose the correct answer before reveal. |
| `xp_ledger` | Append-only award records linked to user and game/solo run, with reason and amount. Enforce idempotency/uniqueness for the award source. |
| `solo_runs` | Optional persisted record for signed-in Solo results and private draft previews. Guest runs remain client-session-only and earn no persistent XP. |

Use a private mission version snapshot for each game so an edit to a catalog mission cannot alter an active or historical round. Store answer secrets and clue text so direct client queries cannot bypass the API's phase and assignment checks.

## 8. Security, privacy, and integrity requirements

- Verify Supabase access tokens on every authenticated API request; derive user identity from the verified token, never from a client-supplied user ID.
- Use RLS as defense in depth for profiles, room membership, drafts, game participation, private clue assignments, submissions, and XP/history. Test policies with different users and unauthenticated access.
- Do not ship Supabase service-role credentials or other privileged secrets to the browser. Keep secrets in deployment environment configuration.
- Prefer user-scoped database access for ordinary reads/writes. Any privileged server operation must independently enforce identity, membership, allowed state transitions, and authorization because elevated Supabase credentials bypass RLS.
- Never include answers or unassigned clues in frontend bundles, public catalog payloads, room-wide Realtime events, logs, or pre-reveal responses.
- Use the API to fetch the caller's assigned clue after confirming authenticated game membership. Reveal endpoint checks terminal game state before returning all clues and answer.
- Store deadlines in the database and compare with database/server time during state-changing requests. Do not rely on browser clocks, client timer events, in-memory Node timers, or process uptime.
- Make start, answer submission, resolve, and XP award operations atomic or safely idempotent. Reject duplicate submissions and duplicate awards using database constraints as well as API checks.
- Use cryptographically secure room codes; store a hash where feasible; enforce expiry, join limits, per-user/per-IP rate limits, and generic invalid-code errors that do not disclose whether a room exists.
- Validate all mission fields server-side: length limits, allowed categories, fragment count, player support, and safe plain text. Render user content as text, never as trusted HTML.
- Limit public profile exposure to fields required by the game. Do not expose email addresses to other room members.
- Apply request-size limits, CORS allow-listing, secure headers, and rate limits on authentication-adjacent, room-create/join, and submission endpoints.
- Define deletion/retention behavior for user data and completed game history before release; do not promise permanent deletion semantics that the implementation does not provide.

## 9. UX and visual requirements

- Use the agreed Midnight `#17182B`, Electric Lime `#C9F45D`, Digital Purple `#A998FA`, Energy Orange `#FF8159`, Cyber Blue `#73D9EE`, and Soft White `#F5F3EB` palette with tested foreground/background combinations.
- Use Space Grotesk for headings and Manrope for body/interface text, with readable system fallbacks. Avoid making essential text depend on a remote font loading successfully.
- Build responsive layouts for narrow smartphone and desktop widths; no horizontal page overflow at supported viewport sizes.
- Clearly distinguish public clues, the current player's private clue, timer state, lobby readiness, submission state, and final reveal. Do not use color alone to convey meaning.
- Support keyboard-only navigation, semantic headings/landmarks, labeled form controls, visible focus, and accessible names for avatar choices and icon buttons.
- Respect `prefers-reduced-motion`; transitions must not delay gameplay or conceal state changes. Provide a non-animated equivalent for meaningful motion.
- Use loading, empty, success, and error states. Explain rejected room codes, full rooms, invalid submissions, session expiry, and reconnect outcomes without exposing sensitive data.
- Keep collaboration in the MVP text-free: players coordinate through their own voice/chat channel. In-app chat is not required.

## 10. Proposed technical architecture

- **Frontend:** Vite, semantic HTML5, CSS3, and vanilla JavaScript modules. Keep dependencies minimal and do not introduce a frontend framework without a separately approved reason.
- **API:** Node.js and Express deployed as a Render Web Service. API owns room/game transitions, clue authorization, answer validation, deadlines, and XP awards.
- **Identity/data:** Supabase Auth and PostgreSQL. Express verifies Supabase JWTs. Database constraints/RLS protect records; privileged keys remain server-only.
- **Realtime:** Supabase Realtime communicates safe room/game status changes. Treat notifications as hints to refetch authorized state, not as the source of truth. Do not broadcast private fragments or answer values.
- **Time and recovery:** Persist `deadline_at` in PostgreSQL and evaluate it against database time. On service restart, the API can derive the correct state from persisted game data; no timer depends on in-memory state.
- **Hosting:** Render Static Site for the Vite client and Render Web Service for Express; Supabase is managed separately. Configure production origins, health checks, and secrets through environment settings.
- **External AI:** Not part of MVP; no external AI credentials or integrations are required.
- **Storage:** Supabase Storage is not required while avatars are built-in selections and user missions are text-only.

## 11. Acceptance criteria

### Functional

1. A user can register, sign in/out, choose a unique username and built-in avatar, and recover a useful error when an operation fails.
2. A guest can complete a catalog Solo puzzle without an account; guest results do not create persistent history or XP.
3. A signed-in user can browse published missions, play Solo, and view their own persisted history and XP.
4. A curated mission catalog is available. The proposed initial target is six missions across at least four categories; each mission must have a documented solution, valid clue allocation for supported player counts, and recorded playtest/test results before release.
5. A room supports 2–6 authenticated members, rejects a seventh member, and cannot start below two members or while a member is not ready.
6. Only the host can select the mission/start/close the lobby; non-host attempts are rejected by the server, not merely hidden in the UI.
7. A valid round gives every participant only their assigned fragment(s). Realtime updates do not reveal secret content.
8. An accepted answer can be submitted only once per game. Correct, incorrect, expired, and invalid-state cases resolve to the specified result with clear UI feedback.
9. The displayed timer is derived from the persisted deadline, and a late submission is rejected even if a client clock is wrong.
10. After resolution, every participant can view the answer and all fragments; before resolution, unauthorized access is denied.
11. XP is computed server-side, has a documented formula, and is awarded at most once per eligible user/game or user/solo-run source.
12. A signed-in user can create/edit/delete private drafts, validate required fields and fragment limits, and preview a draft in Solo. Other users and the public catalog cannot read that draft.
13. A reconnecting member can recover the same authorized game state during the agreed grace period; the game deadline does not reset.

### Security and integrity

1. Automated authorization tests prove that an unauthenticated user cannot call multiplayer operations and a non-member cannot read room/game data.
2. Tests with two distinct player identities prove that player A cannot retrieve player B's clue before reveal, including through direct database/RLS access and API endpoints.
3. Automated checks prove that correct answers and unassigned clues are absent from static frontend assets and pre-reveal API/Realtime payloads.
4. Tests prove that only a terminal game permits the reveal endpoint and that client-supplied user IDs, scores, timestamps, or game states cannot grant access or rewards.
5. Concurrent duplicate submissions produce no more than one accepted team answer; retries/restarts do not duplicate XP ledger entries.
6. A service restart during an active round does not pause, extend, or reset the persisted deadline.
7. Room-code creation/joining is rate-limited and codes cannot be trivially enumerated; invalid/full/expired room paths return safe errors.
8. Mission content is length/type validated and rendered as inert text; an HTML/script payload cannot execute in another player's browser.
9. Production build and deployment configuration contain no privileged Supabase key or other secret in client-visible files.

### Usability and accessibility

1. A first-time tester can start a guest Solo game and understand the goal without external instructions.
2. A host and two-player team can create, join, start, play, submit, and reach the reveal without moderator intervention.
3. Core journeys work at 360 CSS pixels wide and at a desktop viewport without horizontal overflow or inaccessible controls.
4. All core journeys can be completed using keyboard only; focus order is logical and focus remains visible.
5. Automated accessibility checks report no critical/serious violations on the landing/catalog, lobby, active game, and Mission Builder screens; manual checks verify labels, focus, contrast, and reduced motion.
6. Loading, empty, error, success, and timeout states are present and understandable; reduced-motion mode avoids non-essential animation.

### Deployment and operations

1. A clean deployment can build and serve the frontend and API using documented environment variables, without local-only configuration.
2. The deployed frontend can authenticate against Supabase and call the deployed API only from allowed origins.
3. A health endpoint reports service readiness without exposing secrets or user data.
4. Database migrations/schema setup are repeatable in a fresh Supabase project, and RLS is enabled on every user-facing table.
5. A smoke test in the deployed environment covers sign-in, room create/join, one full multiplayer round, reveal, and XP/history persistence.
6. Logs contain enough request/game identifiers to diagnose failures but never log access tokens, passwords, answers before reveal, or private clue text.

## 12. Simplifications and delivery guidance

- Start with one round type, one team answer, fixed room capacity limits, and a fixed round duration. Avoid configurable rules and multiple modes until the core loop is reliable.
- Use built-in avatar choices, not image uploads. Keep the Mission Builder private and Solo-only.
- Launch with six carefully tested missions rather than generating a large catalog. Use deterministic clue assignment and explicit supported player counts so every clue remains useful.
- Avoid in-app chat, voice/video, public matchmaking, ranking, and AI. These add moderation, privacy, reliability, and scope costs without proving the core mechanic.
- Keep frontend state a presentation of server state. Realtime events should prompt a state refresh; they should not authorize an action.
- Build and test authorization and game-state boundaries early. The primary technical risk is accidental leakage of answers/clues through broad database reads, Realtime payloads, logs, or client assets.
- Test mission quality with actual groups: every clue must be necessary or meaningfully helpful, the answer must be unambiguous, and the puzzle must be solvable within the proposed round duration.

## 13. Principal risks

| Risk | Mitigation |
|---|---|
| Private clue or answer leakage | Separate secret records, narrow API responses, RLS tests with multiple identities, no secret-bearing Realtime events or client bundles. |
| Race conditions in start/submit/resolve/reward | Use database constraints and atomic/idempotent operations; test concurrent duplicate requests. |
| Render restart or clock mismatch breaks timer | Persist deadline; compare against database time; reconstruct state after restart. |
| Puzzle is unsolvable, trivial, or unfair at some player counts | Define supported counts per mission, balance clue allocations, and playtest with groups before catalog publication. |
| Room-code abuse or enumeration | High entropy, hashed storage where feasible, expiry, rate limits, capacity checks, and non-revealing errors. |
| Scope expands through custom content and social features | Keep drafts private and Solo-only; keep future features explicitly out of MVP. |
| Accessibility and visual effects conflict | Make motion non-essential, test reduced-motion and keyboard flows, and prioritize text legibility over effects. |

## 14. Definition of MVP complete

The MVP is complete when the in-scope journeys work in the deployed environment; all functional, security, usability, and deployment acceptance criteria above pass; the curated missions have documented playtest results; and no unresolved critical/high-severity issue allows private clue/answer leakage, unauthorized state changes, or duplicate rewards. No feature listed as future work is a release blocker.

## 15. Approval gate

This specification was explicitly approved by the product owner on 2026-12-03. Any change to these requirements should be surfaced for review rather than silently introduced.
