# Infrastructure, quotas and cost validation

Access date: **2026-12-15**. Status: official limits VERIFIED; workload/model ASSUMPTION; cloud usage, account eligibility and actual invoices NOT RUN. No Cloudflare account login, cloud creation, deployment, R2 subscription, paid plan or purchase occurred.

## Official limits and billing semantics

| Product | Free allowance / constraint relevant to LunarQuiz | Exhaustion and cost boundary |
| --- | --- | --- |
| Workers | 100,000 dynamic requests/day,10ms CPU/invocation,128MB/isolate; static asset requests free/unlimited | Free quota is a service limit, not permission to upgrade. Upgrade request counts once; WS frames routed through Worker do not each count. No Worker egress fee |
| SQLite Durable Objects | Free available with SQLite backend;100,000 compute requests/day,13,000GB-s/day,5m SQL rows read/day,100k rows written/day,5GB account storage | Exceeding Free limits may fail operations; daily reset00:00UTC. New SQLite classes via migrations.new_sqlite_classes; old KV backend is not the Free option |
| DO WS compute | Upgrade is a request; incoming application messages counted20:1 for compute request billing, outgoing frames uncharged; protocol pings not charged | This ratio is not a20× throughput allowance. Metrics show actual messages. Alarms count as requests; setAlarm also writes storage |
| DO duration | 128MB billing allocation, active/idle-but-not-hibernatable wall time; idle eligible hibernation excludes duration | Standard ws.accept or timers can pin600-second rooms; use ctx.acceptWebSocket, attachments and alarms. Event handlers still incur duration |
| DO platform | Single-thread per object, soft1,000 requests/sec;128MB isolate; received WS provider cap32MiB; SQLite10GB/object,Free5GB/account | App inbound cap4KiB and30-player initial policy are much smaller. DO docs list30s CPU default/configurable300s; do not apply Worker10ms blindly to DO handling |
| D1 | 5m rows read/day,100k written/day,5GB/account,10 DBs; Free max500MB/database,7-day Time Travel | On free daily exhaustion queries fail; storage exhaustion blocks growth. Indexes/deletes count writes; scans bill rows scanned; egress free |
| R2 | Standard10GB-month,1m ClassA,10m ClassB/month,free egress | Requires subscription checkout even with free allowance. DO NOT ACTIVATE. Current page announces rate transition:0.015USD/GB-month before2027 new-subscription change to0.0185; later recheck, no R2 model needed now |

Sources (A=official provider docs, accessed above date):

- I01 [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/), including paid minimum5USD/month; I02 [Workers limits](https://developers.cloudflare.com/workers/platform/limits/).
- I03 [DO pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/), I04 [DO limits](https://developers.cloudflare.com/durable-objects/platform/limits/), I05 [Hibernation guidance](https://developers.cloudflare.com/durable-objects/best-practices/websockets/).
- I06 [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/), I07 [D1 limits](https://developers.cloudflare.com/d1/platform/limits/).
- I08 [R2 pricing](https://developers.cloudflare.com/r2/pricing/), I09 [R2 activation](https://developers.cloudflare.com/r2/get-started/).

Keep the dated scope: some provider pages contain forward-looking or stale annotations (DO page still mentions storage billing starting January2026; R2 table shows upcoming rate). Use current allowance tables and effective-date narrative, and recheck before deploying. Pricing is not an SLA.

## Reproducible daily workload

Run `pnpm costs`; raw output: [cost-scenarios.json](../evidence/phase-0/cost-scenarios.json). Model is production-design estimation, **not** a billing measurement of the PoC's whole-state writes.

Inputs: S=player sessions/day (a human participation, not a WS frame); P=room size; R=ceil(S/P);10 questions;10-minute room;10% players reconnect once; heartbeat30s. Last room is modeled fully occupied, so100 sessions withP200 means200 modeled seats. Host isn't a player seat. Assume5ms non-heartbeat handler active wall time,128MB billed as0.128GB. Heartbeats use provider auto-response where eligible; every incoming application frame is still conservatively included in request model. No per-second answer-count broadcasts.

Per room model:

- Worker dynamic HTTP: `4P + 5 + ceil(0.1P)` for join,upgrade,batched analytics,result read plus create/auth/control allowance. Static files excluded from dynamic quota. Each reconnect repeats upgrade/auth; host API overhead is included, not unlimited.
- DO HTTP: `2P + 2 + ceil(0.1P)` for create,join,player+host upgrades. Incoming WS: `32P + 32` (10 answers,2 control/sync,20 heartbeats per player and32 host/control); alarms11.
- DO compute requests: HTTP + incoming/20 + alarms. Outgoing: `(P+1)×44 + incoming`; this tracks bandwidth/messages but does not add billable WS requests.
- DO writes: `24P + 52`, assuming accepted-answer receipt co-located with answer record, one index allowance, join/identity,host receipts,transitions,alarms and deletion allowance; reads2×writes. Actual Drizzle/DO SQL meta must calibrate this. Separate receipt/index choices can increase cost.
- D1 writes: `4P + 20`, final result+indexes,room/game and analytics. Reads: `4P + 100`, indexed metadata/snapshot/result allowance. This intentionally avoids10 answers×players in D1.
- Hibernation duration upper approximation `0.128 × min(600,(12P+43)×0.005)` GB-s/room. Handlers can overlap with broadcast work; this is assumed active wall time, not measured CPU. Pinned duration `600×0.128=76.8GB-s/room` for nonhibernating sensitivity.

## Scenarios

Rounded display only; full values, requests, inbound/outbound messages, reconnects, alarms, row operations and quota ratios remain in JSON.

| Sessions/day | Players/room | Rooms/day | Worker requests | DO compute requests | DO writes | D1 writes | DO GB-s hibernating / pinned |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 100 | 10 | 10 | 460 | 516 | 2,920 | 600 | 1.0 /768 |
| 100 | 30 | 4 | 512 | 503 | 3,088 | 560 | 1.0 /307 |
| 100 | 100 | 1 | 415 | 385 | 2,452 | 420 | 0.8 /77 |
| 100 | 200 | 1 | 825 | 755 | 4,852 | 820 | 1.6 /77 |
| 1,000 | 10 | 100 | 4,600 | 5,160 | 29,200 | 6,000 | 10.4 /7,680 |
| 1,000 | 30 | 34 | 4,352 | 4,271 | 26,248 | 4,760 | 8.8 /2,611 |
| 1,000 | 100 | 10 | 4,150 | 3,846 | 24,520 | 4,200 | 8.0 /768 |
| 1,000 | 200 | 5 | 4,125 | 3,773 | 24,260 | 4,100 | 7.8 /384 |
| 10,000 | 10 | 1,000 | 46,000 | 51,600 | 292,000 | 60,000 | 104.3 /76,800 |
| 10,000 | 30 | 334 | 42,752 | 41,951 | 257,848 | 46,760 | 86.1 /25,651 |
| 10,000 | 100 | 100 | 41,500 | 38,460 | 245,200 | 42,000 | 79.6 /7,680 |
| 10,000 | 200 | 50 | 41,250 | 37,730 | 242,600 | 41,000 | 78.2 /3,840 |

100 and1,000 sessions/day fit modeled free daily quotas assuming all other account use zero and storage/CPU are within limits. This means **0 VND provider spend is feasible as a hypothesis**, not verified cloud performance. At10,000/day every room-size scenario exceeds DO SQL writes. Free plan would reject operations; there is no authorized paid overflow. If hibernation fails,10/30-player room scenarios also exceed duration. Room200 is modeling sensitivity only, not an approved product capacity.

Retention sensitivity: assume512B retained result/player plus1KiB/game,30days → at10,000 sessions/day roughly154–184MB before database indexes,quiz versions,auth and reports. Reserve≤100MB for seed/versions initially and monitor actual DB bytes well before500MB. DO transient per-seat10 answers/receipts at~400B each plus256B member≈4.3KiB;24h retention at10,000/day≈43MB plus indexes/room overhead. These are assumptions, not provider storage measurements. Rewriting whole-state snapshots changes write/CPU costs dramatically; do not use PoC behavior for a production invoice estimate.

Hypothetical paid sensitivity (not activated): official Workers minimum5USD/month; model30-day DO requests can cross1m, e.g.10,000/day in10-player rooms≈1.548m, adding one rounded1m overage unit at0.15USD. Estimated5.15USD excluding tax,FX,CPU,retained storage and unrelated use; cases below1m remain5USD. Pinned-duration overage can add12.50USD per rounded million GB-s. No VND conversion is asserted without a dated exchange rate. Paid rows in the script are lower-bound sensitivities, not complete quotes.

## Bottlenecks and safeguards

First likely cost bottleneck under assumptions is DO SQL writes, around3,400–4,100 sessions/day depending room size; use **2,000/day planning trigger**, not a guaranteed capacity. Runtime CPU/broadcast serialization or burst throughput may fail earlier;100–200-player local evidence does not override that risk. Observe actual rows,handler duration,ACK latency and failure rate, then recalibrate.

Proposed thresholds: warn at50% daily quotas or300MB D1; stop discretionary analytics/new expanded rooms at70%; stop new room admission at80% with reserved headroom for active rooms/cleanup; do not write a row to D1 merely to count every attempted join. Initial host5 rooms/day,1 active room/host,global room concurrency10 and30 players/room,2h hard TTL,15min lobby idle,10commands/sec/player burst20. Bound snapshot/message sizes, guest resume attempts and writes. Use per-IP buckets cautiously on campus NAT. Owner can reduce caps without billing changes.

Stay on Free; no stored payment method/R2 activation in this work. Do not create multiple accounts to evade limits. Account-wide Workers/DO/D1 quotas include unrelated services. A spending email is not a hard cap, and a Workers-only paid spending limit does not cover every product. Any upgrade requires explicit owner approval with observed usage, revised budget and product-specific controls. No paid tier can be triggered automatically by this repo.

## Deployment and commercial-use readiness

Later deployment needs a Cloudflare account with appropriate free-product permissions,SQLite migration declaration,scoped deployment token and compatible date; no custom domain required for a workers.dev prototype. Actual availability/region/account readiness NOT RUN. [Cloudflare self-serve terms](https://www.cloudflare.com/terms/) and [Developer Platform terms](https://www.cloudflare.com/service-specific-terms-developer-platform/) were reviewed; no general non-commercial-only condition was found for this design, but content,card-handling,abuse and local legal obligations remain. Read STACK_VALIDATION.md for qualified licensing/commercial recommendation. Cloudflare terms announce a2027-01-15 revision; reverify before commercial release.
