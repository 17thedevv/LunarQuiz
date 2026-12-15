# LunarQuiz system architecture

Date: 2026-12-15. Status: design selected for Phase 1 review, not production implementation. See [decision log](DECISIONS.md), [stack validation](research/STACK_VALIDATION.md) and [local feasibility](research/REALTIME_FEASIBILITY.md).

## System context

```mermaid
flowchart LR
  Host[Host or creator] --> LQ[LunarQuiz]
  Guest[Guest player] --> LQ
  Owner[Owner moderator] --> LQ
  LQ --> Identity[Google OIDC identity provider]
  LQ -. Phase 7 only .-> Payments[Manual reconciliation or payment provider]
```

## Container architecture

```mermaid
flowchart TB
  Browser[React and Vite web app]
  Assets[Cloudflare static assets]
  API[Hono API Worker]
  Room[One SQLite Durable Object per room]
  DB[(D1 business data)]
  Browser --> Assets
  Browser -->|HTTPS same origin REST| API
  Browser <-->|WebSocket upgrade and frames| Room
  API -->|binding and verified identity| Room
  API --> DB
  Room -->|immutable snapshot load and final result batch| DB
```

This is one modular application, not microservices. A room DO is a provider-required coordination primitive with serialized state, not a separately operated service. Same-origin frontend/API avoids cross-site session complexity. Static assets use asset-first routing; /api and /ws invoke the Worker. The browser's WS upgrade reaches the API first; the diagram's Room edge represents the logical ongoing channel.

## Component architecture

```mermaid
flowchart LR
  Routes[REST routes] --> Auth[Session and authorization]
  Routes --> Creator[Quiz Creator service]
  Creator --> Repo[Database module]
  Routes --> RoomFactory[Room creation and quota checks]
  RoomFactory --> RoomActor[Room state machine]
  RoomActor --> Engine[Pure quiz engine]
  RoomActor --> Protocol[Protocol schemas and public projections]
  RoomActor --> Repo
  Routes --> Reports[Report and moderation module]
  Routes --> Analytics[Minimal funnel aggregation]
  Routes -. deferred .-> Entitlements[Payment and entitlement boundary]
```

Web modules: entry/navigation, editor, host, join/lobby, player, solo/results, settings. Quiz engine is pure TypeScript with no DOM, Worker globals, network, clock or persistence imports. Protocol owns wire schemas and discriminated unions, not database records. Database module owns queries/migrations; API owns business authorization. No dependency on packages/ui until shared components are actually repeated. Avoid service layers that only forward a call.

## Responsibilities and boundaries

| Module | Responsibility and invariant |
| --- | --- |
| Creator | Authenticated ownership, bounded drafts, optimistic revision, validated immutable versions; no active-room mutation |
| REST API | Session verification, input/size/rate limits, code reservations, private access, entitlement enforcement and safe errors |
| Room | Sole authority for membership, state, deadline, first accepted answer and score; one canonical sequence |
| Engine | Deterministic scoring/order/mode rules given versioned content, seed and server events |
| Auth | Google OIDC Authorization Code + PKCE, verified signature/issuer/audience/expiry/nonce, state binding; opaque application session |
| Session | HttpOnly Secure SameSite=Lax host cookie; hashed session token in D1, rotation on login, 7-day idle / 30-day absolute proposal; logout revokes |
| Guest identity | Random room-scoped capability delivered through secure cookie/session exchange; no guest PII; server attachment binds socket identity |
| Content | D1 relational authoring records plus immutable version snapshot/hash; original bundled content in content/ later; text-only MVP; no R2 |
| Analytics | Allowlisted coarse events aggregated per room/day, deduplicated, no answer text/tokens/full IP stored; voluntary feedback separate |
| Moderation | Reports, owner queue, quarantine public visibility, host kick/lock; every admin action audited; no public chat in MVP |
| Payments | Adapter boundary only; verified settlement creates entitlement; cannot be called from client scoring or gameplay |

OIDC credentials, consent-screen publishing requirements and specific provider setup are NOT RUN. Never introduce a home-grown password store to avoid provider setup. See [Google's server flow](https://developers.google.com/identity/protocols/oauth2/web-server) and [OIDC guidance](https://developers.google.com/identity/openid-connect/openid-connect), accessed 2026-12-15. Provider verification and consent policies are a Phase 1 setup check.

## Data flow

```mermaid
sequenceDiagram
  participant H as Host browser
  participant A as API Worker
  participant D as D1
  participant R as Room DO
  participant P as Guest browser
  H->>A: Save private draft and create version
  A->>D: Ownership check and immutable version
  H->>A: Create room with versionId
  A->>D: Reserve room code and metadata
  A->>R: Initialize snapshot and host principal
  A-->>H: Lobby link and PIN
  P->>A: Join with code and nickname
  A->>R: Validated join and capacity check
  R-->>P: Scoped session then WS snapshot
  H->>R: Start authenticated command
  R-->>P: Public question and server deadline
  P->>R: Answer option and messageId
  R->>R: Validate, persist accepted answer, score
  R-->>P: Durable ACK
  R-->>P: Reveal only after close
  R->>D: Idempotent completed-game and results batch
```

Room creation uses a small saga: reserve unique code → initialize DO idempotently with roomId → mark ready. Failed initialization leaves a pending record which expires; join refuses pending rooms. A client idempotency key maps repeated room creation to the same result. Never grant duplicate rooms through retries. Quiz snapshot ownership and size are validated before reservation.

## Live room lifecycle

```mermaid
stateDiagram-v2
  [*] --> CREATED
  CREATED --> LOBBY: initialized
  LOBBY --> STARTING: host start
  STARTING --> QUESTION_ACTIVE: server opens question
  QUESTION_ACTIVE --> QUESTION_CLOSED: server deadline
  QUESTION_CLOSED --> REVEAL: close committed
  REVEAL --> LEADERBOARD: host advance
  LEADERBOARD --> QUESTION_ACTIVE: next question
  LEADERBOARD --> FINISHED: final question
  FINISHED --> EXPIRED: result retention window
  LOBBY --> EXPIRED: idle or hard TTL
  QUESTION_CLOSED --> EXPIRED: host grace exhausted
```

Hard TTL can expire any nonexpired state, even if not drawn on every node. Protocol defines all transition guards. A single storage alarm targets the earliest question deadline, host-grace deadline, room hard TTL or retry/cleanup task. Incoming handlers independently enforce deadlines; an alarm running late never extends the answer window.

## Persistence and recovery

Durable room state lives in the DO's SQLite storage: version snapshot, configuration, state revision, players, accepted answers, scores, scoped receipts and pending finalization. WebSocket Hibernation API with serializable socket attachments rebinds identity after wake. No periodic setInterval or long-lived promise holds rooms awake. Auto-response heartbeat must use provider API where appropriate. State rehydration must handle alarm wake, duplicate alarm and closed sockets.

D1 holds users, authoring, version history, code metadata, completed results, reports and later entitlements. Do not stream every WS event to D1. Finalization uses a deterministic game ID and UNIQUE(game_id, participant_id), idempotent D1 batch and a DO retry marker. Failures retain a pending outbox in DO; clients can see result pending. A retry never overwrites a different completed payload hash. Retention deletion waits for export or an explicitly recorded failure policy. Local PoC uses whole-state persistence to simplify inspection; production must use bounded per-record transactions to avoid O(N²) serialization/write amplification.

## Deployment architecture

```mermaid
flowchart LR
  PR[GitHub pull request] --> CI[GitHub Actions validation only]
  CI --> Review[Owner review boundary]
  Review -. future approved deployment .-> Worker[Free API Worker and static assets]
  Worker --> DO[SQLite room namespace]
  Worker --> D1[(D1)]
  Local[Local Wrangler and workerd] --> LocalDO[(Local SQLite DO)]
```

Phase 0 has no cloud deployment job, credentials, account IDs or R2 binding. Phase 1 should deploy to a separate free staging environment only after owner authorization/account readiness. Later deployment uses least-privilege scoped token, explicit migrations, release health check and rollback to previous Worker version; migration rollback requires compatible schema and backup drill. Observe provider quotas before accepting new rooms. Assets remain viewable if API quota is exhausted, but active room reliability cannot be guaranteed under account-wide hard limits.

## Repository structure

Current: docs/, scripts/, experiments/realtime-poc/, .github/ and root toolchain. Do not create empty production scaffolds in Phase 0. Proposed Phase 1: apps/web, apps/api; packages/quiz-engine, packages/protocol, packages/database as code becomes shared; content/ for licensed original seed quizzes; tests/ for cross-app flows; scripts/ for operations. Co-locate unit tests. Defer packages/ui and standalone workers/queues until justified. Portable engine/protocol and SQL snapshots reduce lock-in; replacing DO requires a persistent actor/WebSocket server and is not a one-line adapter.
