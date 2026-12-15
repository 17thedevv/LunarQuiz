# Phase 0 evidence index

Date: 2026-12-15, Asia/Bangkok. VERIFIED means directly observed source/command/artifact. PARTIALLY VERIFIED means important boundaries remain untested. ASSUMPTION means a proposed rule, model or hypothesis. NOT RUN means unexecuted. FAILED records an observed failed attempt. BLOCKED requires identified external readiness. Passing a documentation gate does not turn its assumptions into measurements.

## Acceptance gates

Paths below are relative to the repository root unless linked.

| Gate | Evidence and result | Evidence status |
| --- | --- | --- |
| G0-01 | BASELINE.md: empty remote verified; main baseline b74daede5310a11ce5c9d1c277df4b5f7f03be2a | VERIFIED |
| G0-02 | docs/PRD.md: vision, personas, P0/P1/P2, journeys and acceptance | VERIFIED artifact; demand ASSUMPTION |
| G0-03 | docs/research/MARKET_VALIDATION.md: ten platforms, 21 official URLs, attributable feedback and explicit gaps | PARTIALLY VERIFIED research; documentation gate met |
| G0-04 | docs/ARCHITECTURE.md and docs/DECISIONS.md: six diagrams, seven ADRs | VERIFIED artifacts; cloud NOT RUN |
| G0-05 | docs/specifications/QUIZ_ENGINE.md: entities, rules, versions, examples and tests | VERIFIED specification |
| G0-06 | docs/specifications/REALTIME_PROTOCOL.md: lifecycle, schemas, authority and recovery | VERIFIED specification |
| G0-07 | docs/specifications/DATABASE.md: ER, keys, indexes, queries, retention and deletion | VERIFIED design; actual D1 migration NOT RUN |
| G0-08 | docs/research/INFRASTRUCTURE_COST.md and cost-scenarios.json: official quotas and 12 assumption scenarios | PARTIALLY VERIFIED; gate explicitly permits unresolved items |
| G0-09 | docs/research/REALTIME_FEASIBILITY.md and raw measurements: 12 final local trials, failure history preserved | VERIFIED local execution |
| G0-10 | docs/SECURITY.md: threat model and production controls | VERIFIED artifact; most production controls NOT RUN |
| G0-11 | docs/BUSINESS_MODEL.md: pricing, payment, customer validation and growth | VERIFIED artifact; real demand/payment NOT RUN |
| G0-12 | docs/DESIGN_SYSTEM.md and docs/specifications/USER_EXPERIENCE.md: identity and eleven wireframes | VERIFIED artifacts; usability/domain/trademark unresolved |
| G0-13 | docs/ROADMAP.md, docs/TEST_STRATEGY.md and docs/RISK_REGISTER.md | VERIFIED artifacts |
| G0-14 | AGENTS.md: persistent product, code, evidence, cost and review rules | VERIFIED |
| G0-15 | No production credentials or paid activation; artifact pattern scan and manual diff review before push | VERIFIED within executed actions; scan not exhaustive |
| G0-16 | This index and FINAL_REPORT.md with raw evidence and explicit limits | VERIFIED artifacts |
| G0-17 | Atomic commits pushed; PR https://github.com/17thedevv/LunarQuiz/pull/1 open against main, not merged; PUBLICATION.md | VERIFIED |

## Evidence files and reproduction

| File | What it establishes |
| --- | --- |
| [BASELINE.md](BASELINE.md) | Repository state, initial SHA, tools, permissions and commands |
| [stack-registry.json](stack-registry.json) | Dated npm registry versions, engines, licenses, repository URLs and release timestamps |
| [cost-scenarios.json](cost-scenarios.json) | Reproducible workload assumptions, not actual billing |
| [dependency-audit.json](dependency-audit.json) | Point-in-time pnpm audit: zero known advisories across 220 lockfile entries |
| [realtime-load.json](realtime-load.json) and [console](realtime-console.txt) | Final raw trials, latency samples, counts, CPU/RSS and assertions |
| [realtime-summary.json](realtime-summary.json) | Pooled nearest-rank ACK percentiles; regenerate with node scripts/summarize-load.mjs |
| [Initial failed run](realtime-initial-failure.json) and [console](realtime-initial-failure.txt) | Stale-ACK harness defect, subsequently fixed |
| [1.5-second run](realtime-1500ms-load.json) and [console](realtime-1500ms-console.txt) | 10/30/100 pass; first 200-player trial fails the all-intended-answers assertion |
| [Snapshot wait failure](realtime-snapshot-wait-failure.json) and [console](realtime-snapshot-wait-failure.txt) | Reconnect snapshot already closed; harness incorrectly waited for another event |
| [Pre-sequence run](realtime-pre-sequence-load.json) and [console](realtime-pre-sequence-console.txt) | Earlier 12 functional trials before added broadcast ordering assertion/fix |
| [Process snapshot](process-snapshot.json) and [final runtime snapshot](process-final-snapshot.json) | OS process-level observations, not per-isolate CPU/memory or billing |
| [Install](install-verification.txt), [typecheck](typecheck.txt), [unit tests](unit-tests.txt) | Actual verification output; final command status recorded in verification report |
| [VERIFICATION.md](VERIFICATION.md), [PUBLICATION.md](PUBLICATION.md) | Local command review and observed push/PR/CI evidence |

Exact commands and limitations are in BASELINE.md, docs/TEST_STRATEGY.md, the experiment README and REALTIME_FEASIBILITY.md. Official URLs, access dates and evidence quality are in each research document. Source retrieval failures and unknown competitor/payment details are marked explicitly rather than replaced with invented facts. The full diff and public artifact checks are reviewed before push.

## Open boundaries

Cloud deployment, forced DO hibernation/process restart, real WAN/mobile tests, D1/Drizzle integration, frontend/Playwright/accessibility, OIDC account setup, customer interviews, real payments, owner-specific legal/KYC review, domain availability and trademark clearance remain NOT RUN or BLOCKED as documented. Phase 1 recommendations do not authorize spend, deployment or automatic continuation.
