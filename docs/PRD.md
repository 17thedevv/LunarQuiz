# LunarQuiz product requirements — v0.1.0

Status: proposed product specification; owner review required at the Phase 0 boundary. Date: 2026-12-15. Commercial statements are hypotheses, not market results.

## Vision and positioning

LunarQuiz helps a host turn a group gathering into a social quiz game on participants' phones. Four pillars: Play, Host, Create, Discover. Host and Create take priority. The first complete product journey is Create → Host → Join → Play → Results. Vietnamese language, fast guest joining and transparent event limits are the initial focus. This is a social game, not an examination or proctoring system. AI may help development and draft content, but humans verify content and no inference occurs during gameplay.

## People and first segment hypothesis

| Group / persona | Job and setting | Accessibility / willingness to pay / acquisition cost hypothesis |
| --- | --- | --- |
| Friends / Linh, game-night host | Make a gathering fun in 10–20 minutes | Easy personal referrals; low spend; low cash acquisition cost |
| University students / An, class representative | Run a casual class challenge on phones | Reachable campus groups; limited budgets; peer referrals |
| Student clubs / Minh, activity organizer | Prepare a reliable 20–30 person meetup | Repeat events and a named organizer; modest event budget; warm club introductions |
| Streamers / Vy, small creator | Engage remote viewers without spoilers | Distribution potential, but moderation and stream latency raise complexity |
| Small event organizers / Huy | Brand a one-off birthday or community event | Higher willingness to pay plausible; reliability expectations and acquisition effort higher |
| Teachers / Lan | Run a review activity | Accessible communities but crowded category, school policy and minor privacy requirements |
| Small businesses / Mai, team lead | Add a light team activity | Budget plausible; security/procurement and support expectations increase cost |

Start with **Vietnamese university student-club organizers running recurring 10–30 person social events**, using existing personal connections where available. Access to such connections is unknown. Score this hypothesis through interviews, not fabricated market sizing. If warm access is absent, use friend-group hosts as a discovery channel; do not pretend they have the same willingness to pay. See BUSINESS_MODEL.md for falsification criteria.

## Primary journeys

1. Authenticated host creates a private quiz, enters 3–20 multiple-choice questions, marks one correct choice, chooses a time per question, previews and saves a version.
2. Host selects saved quiz, checks room capacity and starts a lobby. Copy PIN/link; QR is a convenience view of the link when included. Display clear limits before creation.
3. Guest opens link or enters PIN, chooses a nickname, joins without email, password, phone number or account. A full, expired or locked room has a specific recovery message.
4. Host starts. Every client receives the same question and server deadline. A guest chooses once, sees pending then accepted status; correct answers remain hidden until close.
5. Host advances reveal and leaderboard, then sees final results. Guests can share a result link containing no private quiz content or personal identity. Becoming a host is optional after results.
6. On network loss, guest sees reconnecting, retries with bounded backoff, receives authoritative snapshot and keeps the accepted answer and score. No score reset or duplicate credit.
7. Solo player chooses a bundled or authorized private quiz, plays Classic locally, sees results and replays. Local solo scores are untrusted and cannot earn live rankings or paid entitlements.

## Functional requirements and acceptance

| ID | Priority | Requirement and observable acceptance |
| --- | --- | --- |
| FR-01 | P0 | Responsive web at 360 px–1440 px; no horizontal page scroll, usable portrait answer buttons and host landscape layout |
| FR-02 | P0 | Solo Classic MCQ, configurable 5–120 second limits, integer score and final correct/incorrect summary; same input gives same engine output |
| FR-03 | P0 | Host creates/edits private quizzes, validates 2–6 options and exactly one correct answer, saves draft and immutable playable version; refresh preserves saved work |
| FR-04 | P0 | Host authentication, logout and server-side ownership checks; another host cannot read private quiz keys or create a room with them |
| FR-05 | P0 | Live room, host dashboard, lobby, PIN/link sharing, guest joining; default free capacity 30 pending cloud validation; 31st join is refused without disturbing players |
| FR-06 | P0 | Server state machine, server deadline and scoring, ordered events, duplicate/late answer rejection, reveal then live leaderboard; clients cannot grant points |
| FR-07 | P0 | Reconnect and host recovery within grace periods; persisted accepted answers survive DO rehydration; expired session cannot resume |
| FR-08 | P0 | Minimal funnel analytics with event deduplication, reports for content/nicknames, host kick/lock and abuse limits |
| FR-09 | P0 | Basic invitation and privacy-safe result sharing; no private answer keys in URLs, previews or analytics |
| FR-10 | P1 | Public publishing/discovery only after moderation, ownership/license and reporting controls; challenge friends through shared sessions, not a social graph |
| FR-11 | P1 | Survival, Daily Challenge, teams, CSV/Excel import, branding, result export, Event Pass and further question types; independently gated |

P2 excluded: native apps, voice chat, public matchmaking, social friend network, marketplace, live AI inference, complex subscription billing, advanced economies and large-scale recommendations. Creator Pro pricing research does not authorize subscription implementation.

## Non-functional requirements

| ID | Target (not a measured SLA) | Release acceptance |
| --- | --- | --- |
| NFR-01 | 0 VND initial infrastructure | Explicit free-only deployment review; no billing activation; quota safeguards and graceful rejection |
| NFR-02 | Guest join <30 seconds; host prepares 5 questions <10 minutes | Observe at least 5 first-time hosts and 10 guest joins; publish actual counts, devices and outcomes |
| NFR-03 | Answer ACK p95 <500 ms for 30 players on tested Vietnamese mobile networks | Cloud + WAN test; local results alone do not satisfy this target |
| NFR-04 | No lost accepted answer through refresh/reconnect; explain any rejection | Browser refresh, duplicate message, hibernation and network-switch scenarios pass |
| NFR-05 | Avoid promises of uptime during beta | Show service state, preserve results, document outage/restore drill and support route |
| NFR-06 | Accessibility target WCAG 2.2 AA | Keyboard, screen-reader smoke test, contrast and reflow checks; timing adjustments in host setup |
| NFR-07 | Privacy and safe private content | No mandatory guest PII, owner isolation and deletion procedures verified |

## Accessibility and localization

Controls have visible focus and accessible names. Answers use text, letters and optional icons, never color alone. Announce transitions and answer acceptance through restrained live regions; do not announce every timer tick. Touch targets at least 44×44 CSS px; support 200% zoom, reduced motion, high contrast and safe-area insets. Host can choose longer timing; future untimed/accessibility mode must be explicit before game start so scoring remains consistent. Vietnamese copy is the default; extract UI messages to keyed dictionaries from Phase 1. Use UTF-8, vi-VN formatting, integer VND, UTC storage and user-local display. Quiz content locale is independent from UI locale. Defer English translation but preserve long labels and diacritics correctly.

## Measurement and success

First validation targets: 10–20 independent hosts, 100 real players, first genuine 10,000–20,000 VND revenue, then 1,000 players. Long-term 3,000,000 VND/month is an aspiration. A real player is a consenting human participant, excluding agents, tests and the owner. Count independent hosts separately from owner demonstrations. Track distinct room-scoped participants; persistent unique-person counts require explicit consent or conservative manual deduplication. Never equate anonymous browser IDs with unique humans.

Funnel: host_created_draft → quiz_saved → room_created → guest_joined → game_started → game_finished → guest_clicked_create → new_host_first_game. Deduplicate by event ID and session/room. Metrics: completed/started rooms, accepted join attempts/valid attempts, successful recoveries/recovery attempts, independent repeat hosts within 14 days, genuine net revenue after refunds. Targets do not imply a conversion probability. No ads planned in MVP; an ad-free Event Pass is not a meaningful differentiator while Free is also ad-free.

## MVP exit gate

All FR P0 paths pass at 30 players; security tests and accessible mobile flow pass; at least one real host runs the full workflow without developer intervention; cloud/WAN and quota evidence is recorded. An unresolved commercial hypothesis is allowed in a beta plan; unknown answer leakage, authorization, recovery or billing behavior is not. Phase 0 specifies these gates and does not claim the MVP has been built.
