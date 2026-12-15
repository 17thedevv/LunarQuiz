# Database and persistence design

Date: 2026-12-15. Status: logical schema proposal; D1 migration/deployment NOT RUN. Use SQLite semantics, Drizzle D1 driver, explicit foreign_keys enforcement and migration verification. IDs are UUID TEXT unless noted; times integer UTC milliseconds; money integer VND. Do not use floating-point money or anonymous nicknames as foreign keys.

## Ownership and ER model

```mermaid
erDiagram
  USERS ||--o{ QUIZZES : owns
  USERS ||--o{ HOST_SESSIONS : authenticates
  QUIZZES ||--o{ QUIZ_VERSIONS : freezes
  QUIZ_VERSIONS ||--o{ QUESTIONS : contains
  QUESTIONS ||--|{ ANSWER_OPTIONS : contains
  QUIZZES }o--o{ CATEGORIES : tagged_by
  USERS ||--o{ ROOMS : hosts
  QUIZ_VERSIONS ||--o{ ROOMS : supplies_snapshot
  ROOMS ||--o| COMPLETED_GAMES : finalizes
  COMPLETED_GAMES ||--o{ PLAYER_RESULTS : records
  QUIZZES ||--o{ CONTENT_REPORTS : receives
  USERS ||--o{ ENTITLEMENTS : receives
  USERS ||--o{ TRANSACTIONS : pays
  TRANSACTIONS ||--o{ ENTITLEMENTS : grants
```

Quiz-category many-to-many is implemented by quiz_categories. Correct option cross-membership needs composite FK or validated immutable snapshot, not a lone unconstrained ID. Questions/options below describe immutable version content; mutable editor state lives in quizzes.draft_json with revision. This avoids a second mutable question hierarchy in P0.

## Tables, keys and constraints

| Table | Minimum columns and constraints | Access boundary |
| --- | --- | --- |
| users | id PK, oidc_issuer, oidc_subject, display_name, email nullable, created_at, deleted_at; UNIQUE(oidc_issuer,oidc_subject) | API session maps identity; email never primary identity or public field |
| host_sessions | id PK, user_id FK users, token_hash UNIQUE, created_at, last_seen_at, expires_at, absolute_expires_at, revoked_at | Server-only; throttle last_seen writes to once/hour |
| quizzes | id PK, owner_id FK users, title, locale, visibility CHECK private/public, draft_json, draft_revision INTEGER≥0, status CHECK active/quarantined/deleted, created_at, updated_at | Owner/private only; public visibility deferred |
| quiz_versions | id PK, quiz_id FK quizzes, version_number INTEGER>0, schema_version, engine_version, snapshot_json, content_hash, created_at; UNIQUE(quiz_id,version_number), CHECK length snapshot≤128 KiB at API | Insert-only immutable; never update answer keys in place |
| questions | id, version_id FK quiz_versions, position INTEGER≥0, type CHECK multiple_choice, prompt, time_limit_ms CHECK 5000–120000, difficulty, correct_option_id; PK(version_id,id), UNIQUE(version_id,position) | Private source; reconstruct snapshot deterministically |
| answer_options | version_id, question_id, id, position, text; PK(version_id,question_id,id), FK(version_id,question_id) questions, UNIQUE(version_id,question_id,position) | Public projection excludes correctness |
| categories | id PK, slug UNIQUE, label_key | Seed taxonomy only when discovery needed |
| quiz_categories | quiz_id FK quizzes, category_id FK categories; composite PK | Public query only on published active quizzes |
| rooms | id PK, code UNIQUE, host_user_id FK users, version_id FK quiz_versions, status, capacity CHECK 1–200, created_at, ready_at nullable, expires_at, code_reusable_after, idempotency_key; UNIQUE(host_user_id,idempotency_key) | Metadata/routing; no per-answer mutation in D1 |
| completed_games | id PK (same deterministic room-based ID), room_id UNIQUE FK rooms, version_id nullable FK quiz_versions, snapshot_hash, outcome CHECK completed/aborted, started_at, finished_at, participant_count, export_hash | Final summary inserted idempotently by trusted room |
| player_results | game_id FK completed_games, participant_id TEXT, nickname nullable, user_id nullable FK users ON DELETE SET NULL, score CHECK 0–50000, correct_count, incorrect_count, unanswered_count, rank; PK(game_id,participant_id) | Room-scoped participant, no device fingerprint; host sees permitted summary |
| content_reports | id PK, quiz_id nullable FK quizzes ON DELETE SET NULL, room_id nullable FK rooms ON DELETE SET NULL, reporter_user_id nullable FK users ON DELETE SET NULL, subject_type, subject_ref, reason_code, detail≤1000, status, created_at, resolved_at, reviewer_id nullable | Moderators; no public reporter identity; at least one target retained/snapshotted |
| entitlements | id PK, user_id FK users, kind, scope_room_id nullable FK rooms, capacity, starts_at, expires_at, transaction_id nullable FK transactions, grant_key UNIQUE, revoked_at | Server-enforced, Phase 7 only; manual grants audited |
| transactions | id PK, user_id nullable FK users ON DELETE SET NULL, provider, external_id, order_id UNIQUE, currency CHECK VND, amount CHECK≥0, offer_version, status, paid_at, refunded_at, created_at; UNIQUE(provider,external_id) | Payment adapter/admin only; no card/bank credentials or raw identity documents |
| analytics_daily | day, event_name, source_bucket, count; PK(day,event_name,source_bucket) | Allowlisted aggregate updates; deduplicated room export supplies counts |

Add composite FK `(version_id,id,correct_option_id)` in questions referencing `(version_id,question_id,id)` in answer_options, DEFERRABLE INITIALLY DEFERRED, or create through a validated staging transaction if migration tooling cannot represent the cyclic FK. Validate exactly one key through the ID reference and 2–6 options at API; uniqueness/FKs enforce membership and order at storage layer. Drizzle generated DDL must be reviewed and tested rather than assuming all SQLite constraints are expressible. Snapshot_json and normalized rows are created in one version transaction/batch, with canonical hash comparison; neither is editable. If maintaining both proves burdensome, ADR permits snapshot-only immutable versions with generated read views, but no silent divergence.

## Indexes and query patterns

| Query | Index / invariant |
| --- | --- |
| Host's recent quizzes | quizzes(owner_id,status,updated_at DESC); cursor on updated_at,id |
| Load latest saved version | quiz_versions(quiz_id,version_number DESC), UNIQUE already covers prefix |
| Public category browse (P1) | quiz_categories(category_id,quiz_id), quizzes(visibility,status,updated_at) |
| PIN lookup | UNIQUE rooms(code); do not scan by string substring |
| Find expired/pending reservations | rooms(status,expires_at) |
| Host's recent rooms | rooms(host_user_id,created_at DESC) |
| Results leaderboard | player_results(game_id,score DESC,participant_id); bounded rows, competition rank computed from score |
| Moderation queue | content_reports(status,created_at); details never in analytics |
| Active entitlement | entitlements(user_id,expires_at), filter revoked_at/starts_at and room scope |
| Provider replay prevention | UNIQUE transactions(provider,external_id), entitlements(grant_key) |

No full-table scans in gameplay. Keep queries under bound-parameter and 50 free-plan query/invocation limits; batch multi-statement inserts in bounded chunks, without assuming D1 supports arbitrary interactive transactions. Measure D1 `meta.rows_read`/`rows_written`, including indexes and deletes, then update cost model. COUNT and broad search can scan many rows; cursor pagination and small counters avoid expensive dashboards.

## Transient versus persistent state

DO SQLite owns sockets/attachments, roster, state revision, current question, accepted answers, score accumulator, idempotency receipts, deadlines and finalization outbox. It is durable operational state but short-lived, unlike business history. Production stores per-player/per-answer records; the Phase 0 whole-state JSON is intentionally disposable. Do not persist every broadcast, timer tick, heartbeat or intermediate mutation to D1. Room metadata is written on create/ready and finalization/expiry, not on every state change.

Active sessions use immutable snapshot hash+version; editing draft or deleting authoring visibility cannot rewrite a running game. Quarantine blocks new rooms; owner may explicitly terminate an unsafe active room. At completion, D1 batch upserts a deterministic game only if its export_hash matches, inserts results with unique participant keys, then DO marks exported. Different hash for same completed ID is a failure requiring investigation. Retry with bounded backoff/alarm; finalization is at-least-once delivery with idempotent effects, not a cross-database transaction.

## Migration, retention and deletion

Version SQL migrations in packages/database when Phase 1 starts. Local fixture DB first, validate foreign keys/EXPLAIN, run old+new API compatibility tests, export backup before approved cloud migration, use additive expand/migrate/contract. Down migrations are not always safe; retain previous compatible code and restore plan. Cloud D1 free recovery window must be checked before relying on it; local SQLite experiments do not verify D1 backup behavior.

Proposed operational retention: active room ≤2h; terminal resume state 15 minutes; purge transient answers/capabilities within 24h after successful export. Unexported outbox retries up to 7 days with visible operator alert, then retain only minimal failure record following owner-reviewed policy; never silently drop accepted paid results. Room PIN tombstones 24h. Player nicknames/results 30 days, then delete nicknames and retain aggregate totals; daily aggregates 90 days, raw allowlisted analytics max7 days if temporarily needed. Reports 90 days after resolution unless legal/security hold applies. Auth sessions idle7d/absolute30d; revoked/expired hashes purge within24h. Payment records need legally determined retention before integration, not the generic30-day game rule.

User deletion: verify identity, revoke sessions/capabilities, stop new hosting, mark quizzes hidden, terminate or let owned active rooms finish under explicit policy, delete drafts/versions when no retained game reference requires them. Cascade options/questions/quiz_categories in a controlled transaction, anonymize optional user links/results/report identity, remove OAuth profile data. Keep minimal financial records only under applicable obligations with access restriction and a declared retention reason. Backups age out on provider schedule; disclose that rather than promising immediate erasure from backups. Guests can request room-scoped result deletion using their capability while valid; later deletion requires a privacy-safe verification process. A deletion test must include ongoing room snapshot, completed references, reports and export retry. No schema or live personal data has been deployed in Phase 0.
