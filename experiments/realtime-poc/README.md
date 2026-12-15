# Disposable local realtime proof of concept

Status: Phase0 feasibility experiment only. Do not deploy publicly or reuse its authentication as production security. No production app,UI,D1,payment or Cloudflare account configuration is present.

## Run from repository root

```powershell
pnpm install --frozen-lockfile --ignore-scripts
pnpm typecheck
pnpm test
$env:WRANGLER_SEND_METRICS='false'
pnpm poc:dev
# In a second terminal at the root:
pnpm poc:verify
node scripts/summarize-load.mjs
```

Wrangler4.173.1 binds127.0.0.1:8787 and uses a local SQLite-backed Durable Object namespace declared by new_sqlite_classes. Client harness uses Node24 native WebSocket,so no ws dependency. It refuses nonlocalhost POC_URL. Stop Wrangler with Ctrl+C. Repeat runs create new synthetic room IDs; local state is under ignored .wrangler and expires logically via alarms. Disk purge is intentionally manual; do not retain it as business data.

## What it implements

Hono routes create a UUID room and synthetic random host capability,issue guest IDs/capabilities,then upgrade authenticated host/guest WebSockets. Protocol offers start,answer,advance,sync;server deadline/scoring;first-answer lock;persisted receipts;replay and changed-payload detection;strict schema and4KiB frame cap. ctx.acceptWebSocket and serializable identity attachments use the hibernation-capable API. State is restored from DO storage in constructor. No correct key is projected before REVEAL. Server alarm closes question and expires room. Three advances take closed→reveal→leaderboard→finished. Default30-player product policy is not enforced here;experimental cap200 allows sensitivity testing.

Local dialect differences from normative protocol: random host UUID token rather thanOIDC;guest creation unauthenticated;capability in WS subprotocol header for Node testing;UUID room ID instead of public8-digit PIN;one hardcoded question/four options;250–5000ms experimental question windows;1–120second roomTTL;no host120s grace,rate limiter,Origin/CSRF handling,D1 export,token hash at rest,normalized SQL,cleanup job,public sharing or production moderation. Initialization and per-message state persist a wholeJSON object under oneSQLite-backed storage key for inspectability,with receipt cache bounded2000 globally. This inflates serialization/write costs;do not use it to estimate production SQL billing. Local hostname restriction and workers_dev:false are safeguards,not a deployment security boundary.

## Harness behavior and evidence

Default5-second question,three trials at10,30,100,200 concurrent guests plus host. All but one guest submit correct answer concurrently;last guest intentionally submits after close. Check duplicate answer,new-ID duplicate,same-ID replay,changed payload ID_REUSE,forged score field,guest start denial,preclose key absence,repeated guest reconnect,host reconnect,score bounds,strictly increasing broadcast sequence and expiry. Native connection errors are counted separately from assertion/timeouts. The HTTP counter counts workload POSTs including final expired join attempt;it excludes the initial health probe and WS upgrades. Total upgrades can be derived per successful trial asP+6 (initialP+host,three guest reconnects,one host reconnect,one expiry-room host).

Raw latencies are client command-send→matching new ACK receive;replay must wait for a new frame rather than read old history. Pooled percentiles use nearest-rank over command ACK samples,including negative commands;not server processing time. Received frames are observed clients' frames,not a provider billing counter. Counters settle at the moment each result is recorded;late socket-close frames are not JSON messages. Harness CPU/RSS are measured in the load process;Windows process snapshots include other Node processes and cannot be called Worker-isolate memory.

Initial failures are preserved under docs/evidence/phase-0:stale-ACK harness bug,200-player1.5-second deadline sensitivity,and recovery snapshot wait bug. A later final run also verifies broadcast sequence after fixing payload-spread order. Final evidence includes these failures;there is no claim that all attempted runs passed. Cold-start,jitter,scheduler/background load andwhole-state persistence affect results. No forced hibernation,process restart,WAN impairment or production cloud load test was run.
