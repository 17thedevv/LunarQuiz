# Realtime protocol — lq.v1

Date: 2026-12-15. Status: normative design for production work; Phase 0 PoC implements a deliberately smaller local dialect, documented in its README.

## Transport, authentication and room creation

HTTPS REST creates a room with authenticated host session, owner-authorized immutable quiz version, capacity from server entitlement and Idempotency-Key. D1 reserves an 8-digit cryptographically random numeric PIN with UNIQUE constraint; retry collision up to 8 times then return temporary capacity error. No sequential PINs or code reuse within 24 hours of expiration. Room ID is a separate UUID and maps to DO idFromName. PIN/link is an invitation, never host authority. All join attempts pass per-IP/account and global creation admission controls.

Guest POST `/api/rooms/join` takes PIN + plain-text nickname (1–24 Unicode code points); server returns roomId and sets random 256-bit room-scoped resume capability in a Secure HttpOnly cookie (scoped room path, max age room TTL). Store only its hash where persisted, send no secret in URL. Same-origin WS upgrade requires allowlisted Origin and session cookie; Worker validates host session/ownership or guest capability and supplies a verified principal through internal-only forwarding. Strip any client-supplied internal identity headers. Native browser WS cannot set an arbitrary Authorization header. Do not assume a protocol subheader alone authenticates a production host. Cookie and CSRF checks apply to REST mutations.

Use `Sec-WebSocket-Protocol: lq.v1` for version negotiation. A second simultaneous connection for the same principal supersedes the first with close 4001; an epoch/generation guard rejects commands arriving from the superseded socket. Guests can reconnect during active play but new participants join only in LOBBY by default. Disconnected seats remain reserved through game end/grace; repeated reconnect never creates new players or resets score. Optional leave tombstones the participant and closes capability; kicked guests cannot resume.

## Room transitions and timers

| State | Entry / allowed operations | Exit |
| --- | --- | --- |
| CREATED | Snapshot loaded and code reserved; no joins until initialization completes | LOBBY or EXPIRED on setup failure |
| LOBBY | Join/leave, nickname edit, host kick/lock/settings; at least one player to start | STARTING by host; EXPIRED after 15-minute idle |
| STARTING | Persist seed/orders/roster lock; 3-second countdown | QUESTION_ACTIVE at server time |
| QUESTION_ACTIVE | First valid answer per player; host may end room but cannot reveal early in v1 | QUESTION_CLOSED at deadline |
| QUESTION_CLOSED | Persist final answer set/score and close revision; no further answers | REVEAL after close commit |
| REVEAL | Send correctness/explanation/points; authenticated host advances | LEADERBOARD |
| LEADERBOARD | Stable equal-rank display; host advances | next QUESTION_ACTIVE, or FINISHED after final question |
| FINISHED | Durable aggregate export pending/complete; read summary and share redacted results | EXPIRED after 15-minute resume window |
| EXPIRED | Reject joins/answers/control, revoke capabilities; cleanup data after export policy | Terminal; no resurrection |

Hard maximum TTL is 2 hours after creation in every state. Active question closes without host; no host election. Host-disconnect grace is 120 seconds, measured server-side and persisted. If grace expires during ACTIVE, close at min(question deadline, hard TTL), then expire/record aborted game; no new question without host. If FINISHED, export normally. Host reconnect must revalidate session/ownership and clear grace using current epoch. Alarm scheduled at earliest deadline/grace/TTL/export retry; duplicate alarms idempotent; handlers recheck server now even if alarm delayed. Disconnect detection is best-effort; heartbeat/transport failure detection must not extend hard TTL.

## Envelopes and schemas

Client command common fields: `v:1`, `id:UUID`, `type` discriminant, `expectedRevision?:nonnegative integer` for host controls, payload. Unknown fields rejected. Max incoming UTF-8 4 KiB, no binary frames, 10 commands/sec with burst 20 and sustained answer budget per question. All timestamps are integer Unix milliseconds. Server derives principal from connection; no playerId, role, client score or claimed answer time accepted.

| Client type | Payload | Permission / result |
| --- | --- | --- |
| hello | lastSeq integer | Both; authoritative snapshot, not arbitrary event replay |
| sync | empty | Both; bounded snapshot request, 1/sec |
| start | expectedRevision | Host, LOBBY only |
| answer | questionId, optionId | Player, active question, server time before deadline |
| advance | expectedRevision | Host, REVEAL/LEADERBOARD only |
| kick | participantId, expectedRevision | Host, current room only; target is data, not caller identity |
| lock | locked boolean, expectedRevision | Host, LOBBY |
| leave | empty | Own player; closes connection/capability |
| end | expectedRevision | Host, confirms abort or finish semantics |

Server envelope: `v`, `type`, `serverTime`; broadcast state events also `seq` and `roomId`. ACK includes `id`, `code`, `revision` and optionally retryAfterMs. ACK does not contain pre-close correctness or score. Types: snapshot, lobby.updated, game.starting, question.opened, question.closed, answer.revealed, leaderboard.updated, game.finished, room.expired, host.disconnected, host.reconnected, ack, error. Public snapshots never contain keys or other players' answers while active. Self projection may include accepted choice and receipt status; no answer key. Server outbound cap 64 KiB; send top 30 leaderboard + own row if expanded rooms would exceed it. Bound snapshot members by admitted capacity and text limits.

```json
{"v":1,"id":"92390d8a-90ba-4f8a-a760-f2ad3382cc9e","type":"answer","questionId":"q3","optionId":"b"}
```

```json
{"v":1,"type":"question.opened","roomId":"room-uuid","seq":14,"serverTime":1797300000000,
 "question":{"id":"q3","prompt":"2 + 2 = ?","options":[{"id":"a","text":"3"},{"id":"b","text":"4"}]},
 "openedAt":1797300000000,"deadline":1797300020000}
```

```json
{"v":1,"type":"ack","id":"92390d8a-90ba-4f8a-a760-f2ad3382cc9e","code":"OK","revision":14,"serverTime":1797300004000}
```

```json
{"v":1,"type":"answer.revealed","roomId":"room-uuid","seq":16,"serverTime":1797300020005,
 "questionId":"q3","correctOptionId":"b","self":{"optionId":"b","points":900,"total":2400}}
```

The self reveal is personalized; do not broadcast one player's private self projection to everyone. Public reveal can carry aggregate distribution only after close. Points follow engine receivedAt, not when UI animation completed.

## Ordering, durability and idempotency

One DO serializes semantic mutations in a transaction/critical section; do not hold a lock across external network calls. Increment persisted seq once per public state transition, not per private ACK. Ordered WS delivery applies to one connection, not across reconnects. Client discards stale seq, detects a gap and requests snapshot; a snapshot at S replaces all local state, subsequent events with seq>S apply. Snapshot and subscription binding must be atomic relative to state commits so no event is skipped. ACK revision is a reference and need not advance seq.

Server persists accepted answer and receipt before OK ACK. Unique `(roomId,questionId,participantId)` prevents duplicate score even when message receipt cache expires. Receipt key `(principal,id)` includes canonical payload hash; replay same ID+payload returns original ACK, changed payload returns ID_REUSE. Retain up to 256 recent receipts per principal through room lifetime, bounded by capacity and TTL; replay of evicted host command still uses state/revision guard and durable action key. A new ID for a second answer returns ALREADY_ANSWERED, zero score change. Host commands require expectedRevision; stale commands return STALE_REVISION and current snapshot. No full event log in D1. State commit and durable result outbox make alarm retries/restarts safe.

## Failure and error policy

| Code / condition | Client action / server invariant |
| --- | --- |
| INVALID_MESSAGE / unsupported version | Show update/retry advice; close 1002 after bounded invalid messages |
| UNAUTHENTICATED / FORBIDDEN | Reauthenticate host or show room access failure; never promote guest |
| NOT_FOUND / EXPIRED / ROOM_FULL / LOCKED | Actionable message; no automatic new identity in active game |
| WRONG_QUESTION / INVALID_OPTION | Reject without score; resync if state stale |
| ALREADY_ANSWERED / LATE_ANSWER | Keep accepted receipt or show late; never retry with changed timestamp |
| RATE_LIMITED | Respect retryAfterMs; repeated flooding closes 1008 |
| Message too large | Close 1009 before parse; no DB write |
| STORAGE_UNAVAILABLE / quota exhausted | No OK before durability; bounded retry same ID, visible failure; stop new admissions |
| Host disappears | Active deadline remains; wait within grace; expire/abort transparently |
| Mobile switches Wi-Fi to 4G / background suspension | Backoff with jitter, same resume identity, snapshot; no catch-up score or duplicate seat |
| ACK lost after commit | Resend same ID; return original durable receipt |
| Reconnect repeatedly opens overlapping sockets | New generation wins; close old and reject stale commands |
| Deployment or DO hibernation | Rehydrate SQLite+socket attachments, schedule overdue transitions, deduplicate export |

No offline queue can override deadline. Reconnection budget proposal: 10 attempts/minute per principal plus IP/global admission gates; shared campus NAT requires distinct per-session buckets and careful false-positive testing. Tests must include malformed/binary frames, stolen/invalid token, cross-origin upgrade, guest control, repeated start, simultaneous duplicate answers, late alarm, dropped ACK, repeated host/player refresh, D1 export failure and hard TTL.
