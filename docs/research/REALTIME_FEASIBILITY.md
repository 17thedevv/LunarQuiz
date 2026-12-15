# Realtime feasibility experiment

Date: 2026-12-15. Status: **VERIFIED local execution**, **NOT RUN cloud/WAN/forced hibernation**. This is a disposable proof of concept, not production code or evidence of Cloudflare production capacity.

## Environment and exact commands

Windows11 10.0.26200 x64; Intel Core i5-12450H,12 logical CPUs,approximately16GB RAM. Node24.20.0,pnpm11.24.0,Wrangler4.173.1,Hono5.0.3,Zod4.6.7,TypeScript7.0.2,Vitest5.1.2. Loopback127.0.0.1:8787 with Wrangler local workerd and a SQLite-backed DO migration. One room at a time,one question,one host plus specified number of guests,three trials per size. All client and server processes shared this machine with background applications. No WAN delay,packet loss or browser rendering was simulated.

```powershell
pnpm install --frozen-lockfile --ignore-scripts
pnpm typecheck
pnpm test
$env:WRANGLER_SEND_METRICS='false'
pnpm poc:dev
# Second terminal at repository root:
pnpm poc:verify > docs/evidence/phase-0/realtime-console.txt 2>&1
node scripts/summarize-load.mjs
```

To reproduce the shorter-window sensitivity: set `$env:POC_QUESTION_MS='1500'` before the harness,then remove that environment variable for default5000ms. This overwrites the main measurements;copy to a distinct evidence filename when preserving previous runs. No production credentials,Cloudflare login or billable service were needed. The experiment README lists all differences from the production protocol.

## Final measured results

Final run includes the corrected broadcast-sequence logic and assertion. Pooled nearest-rank ACK percentiles across three trials; ACK samples include accepted/rejected/replayed commands. They measure client send→new matching ACK received,including local queueing/storage,not Worker CPU time.

| Concurrent guests (+1 host) | Trials passed | Native connection errors | ACK samples | p50 ms | p95 ms | Maximum ms | WS sent / received | Workload HTTP POSTs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 10 | 3/3 | 0 | 54 | 12.91 | 37.62 | 40.43 | 57 /336 | 39 |
| 30 | 3/3 | 0 | 114 | 32.79 | 97.91 | 106.37 | 117 /876 | 99 |
| 100 | 3/3 | 0 | 324 | 125.45 | 387.10 | 458.17 | 327 /2,766 | 309 |
| 200 | 3/3 | 0 | 624 | 292.65 | 565.91 | 643.70 | 627 /5,466 | 609 |

Each trial intentionally withholds one answer until after close. Accepted counts across three trials are27,87,297,597 respectively:1008 accepted of1020 player slots,with12 deliberate late submissions. These are synthetic participants,not acquired real players. Workload POST counts exclude the initial health probe and WS upgrades. Each successful trial opensP+6 WS connections including initial host/guests,three guest reconnects,one host reconnect and one expiry-room host; final run therefore exercised1092 upgrade connections. Received JSON counts are client observations,not Cloudflare billed requests or all protocol frames.

All12 final trials verified: guest cannot start; forged score field rejected; all observed active payloads omit correctOptionId; first valid answer accepted; new-ID second answer rejected; same-ID replay returns same receipt; changed payload with same ID rejected; three reconnects retain player ID and accepted choice; host reconnect retains room control; a snapshot can recover already-closed state; late answer rejected; reveal/leaderboard/finish scores are bounded and onlyP−1 players have points; broadcast sequences strictly increase; alarm expiration produces EXPIRED and later join410.

## CPU and memory observations

Harness CPU summed over each three-trial group:453ms(10),596ms(30),1234ms(100),3172ms(200). Maximum sampled post-trial harness RSS:approximately67.6,81.0,132.3,205.0MiB respectively. RSS samples are not precise peak allocation; raw before/after values are retained. Harness stores received messages/raw samples,so memory includes test instrumentation and accumulates across trials. It is not a game-client production budget.

Windows process snapshots record workerd CPU seconds/working set and parent processes. Initial snapshot observed two workerd processes with approximately167MiB and126MiB working sets; these are runtime-process observations,not per-isolate memory or the provider's128MB billing allocation. Other Node processes were included in the first snapshot and cannot be attributed to this experiment. The final workerd-only snapshot has process/parent IDs and cumulative CPU/RSS. No reliable sampled CPU utilization percentage or Cloudflare billed CPU/duration was obtained. Do not infer the hosted memory limit was exceeded from OS process RSS.

## Failed attempts and corrections

1. **FAILED initial harness,10 players:** command waiter matched an old ACK already buffered under the same message ID,so changed-payload replay appeared OK without awaiting the new response. Fixed by matching only frames received after each command starts. Original failure JSON/text retained.
2. **FAILED short window,200 players:** after three successful trials each at10/30/100,the first200-player trial with1500ms deadline did not accept every intended answer. This is a real sensitivity result for this serialized local implementation. No deadline was silently widened in that record; a separately labeled5000ms scenario was run.
3. **FAILED recovery waiter,200 players at5000ms:** reconnect occurred after question close and snapshot already had QUESTION_CLOSED,while harness waited only for a future closed broadcast. Fixed to accept an authoritative closed snapshot. Source/logs support this diagnosis; no assumption that reconnect must replay all missed events remains.
4. **Code-review defect:** spreading publicState after envelope fields could overwrite an incremented broadcast seq with the previous snapshot seq on reveal/leaderboard/finish. Fixed envelope field precedence and added a strict sequence assertion. A previous12-trial functional run is retained as pre-sequence evidence; the final12-trial run above verifies the fix.

Failure artifacts are linked in EVIDENCE_INDEX.md. They must remain visible alongside successful results. No failed production cloud test is implied; none was run.

## Limits and decision

The PoC persists whole state for each command,serializes mutations under blockConcurrencyWhile,and uses synthetic capabilities. Production should use bounded per-record SQLite transactions,proper sessions,rate limits,Origin/CSRF controls,normalized accepted answers and an idempotent D1 result outbox. The local implementation does not purge expired disk rows automatically or implement production host grace. Scope differences are explicit in experiments/realtime-poc/README.md.

Using the Hibernation API proves API compatibility,not that the object actually hibernated/recovered in a forced test. Process restart,real D1,cloud deployment,real devices,shared campus NAT,packet loss,rapid network switches,multiple simultaneous rooms and long-running retention tests are **NOT RUN**. Cloud tests would require account readiness/configuration outside this phase's zero-spend local execution boundary. No account changes were attempted.

Recommendation: sufficient local feasibility to propose Phase1 and a30-player live vertical slice;**do not sell100/200-player events or advertise cloud latency from these results**. Gate larger rooms on approved cloud/WAN testing,actual SQLite-write accounting,forced recovery and measured failure rates. The200-player p95 also exceeds the proposed500ms target,even locally; it is not evidence to raise the initial cap.
