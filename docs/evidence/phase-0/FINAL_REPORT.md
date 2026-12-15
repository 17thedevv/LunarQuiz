# LunarQuiz Phase 0 final report

Date: 2026-12-15, Asia/Bangkok. Target: v0.1.0. **Phase 0 is complete and submitted for owner review.** All 17 acceptance gates are met at their documented evidence scope; unresolved later cloud/commercial checks remain explicit. No production application, cloud deployment, real payment or next-phase implementation was performed.

## Repository and review boundary

Repository: https://github.com/17thedevv/LunarQuiz. Default branch: main. Actual empty state was verified before initialization. Baseline **b74daede5310a11ce5c9d1c277df4b5f7f03be2a** contains only a minimal README. Working branch: **phase-0/project-specification**. Existing history and unrelated work were preserved. Atomic commits separate governance, product, architecture, research, experiments and final evidence. Do not merge the PR or begin Phase 1 automatically.

## Deliverables and architecture decisions

The required documents cover PRD/personas/segment hypothesis, ten competitors with official sources and attributable feedback, architecture with six Mermaid diagrams, engine/protocol/database specifications, infrastructure calculation, executed local realtime PoC, threat model, business/payment validation, visual system and eleven UX wireframes, ten-phase roadmap, tests, risks, seven ADRs, persistent AGENTS.md and evidence. Extra artifacts include exact dependency pins/lockfile, public-runner validation-only CI, documentation/credential-pattern checker, registry evidence, dependency audit, cost calculator and load summary script. No empty production scaffolds were added.

Selected design: TypeScript/pnpm monorepo, React/Vite, Hono Worker, one SQLite Durable Object per room, Hibernation WebSocket API, D1/Drizzle for business data. The server owns identity, permissions, deadlines, accepted answers and scoring. An immutable version/hash isolates running games from quiz edits. Operational room durability remains in DO; D1 receives idempotent final results through an outbox/retry boundary. Production uses bounded per-record writes, not the PoC's whole-state JSON. Host OIDC sessions and scoped anonymous guests are specified; synthetic local tokens are not production auth. Start at 30 players, use CSS before Motion, defer R2, payments, UI package and advanced modes. Retain documented Wrangler workflow pending deliberate cf/toolchain revalidation in Phase 1.

## Verified facts and modeled cost

Official free quotas and WebSocket billing semantics were checked on 2026-12-15; sources and caveats are in INFRASTRUCTURE_COST.md. The script models 12 combinations of 100/1,000/10,000 player sessions per day and 10/30/100/200 players per room, with HTTP, upgrades, inbound/outbound frames, reconnects, alarms, duration and separate SQL quotas. At 100 and 1,000 sessions/day the assumptions fit daily quotas. At 10,000/day DO writes exceed the free allowance in every modeled room size. This is an estimate, not cloud usage or invoice evidence. Cloud CPU, storage overhead and actual hibernation remain unresolved and explicitly labeled.

Actual infrastructure expenditure in this work: **0 VND**. No R2 checkout, paid subscription, domain, billable infrastructure activation or 500,000 VND contingency use occurred. Payment/legal eligibility and detailed tariff confirmation remain commercial-launch gates.

## Actual local experiment results

Final run: 12/12 trials passed, three each at 10/30/100/200 simultaneous guests plus host. Native connection errors: zero. Pooled ACK p95: **37.62 / 97.91 / 387.10 / 565.91 ms**, respectively. Raw samples/counts are in realtime-load.json and realtime-summary.json. Checks cover duplicate/late rejection, same-ID replay, changed payload, forged score, guest-host boundary, no early key in observed payloads, repeated player and host reconnect, basic score bounds, increasing broadcast sequence and alarm expiry. Two scoring unit tests and strict typecheck passed.

Earlier failures are preserved: stale-ACK harness matching, a 200-player 1.5-second deadline case, and waiting for a close broadcast after a reconnect snapshot already showed closed state. Code review also found and fixed a broadcast seq overwrite; the final run includes the regression assertion. Local loopback performance does not prove hosted capacity. Forced DO hibernation/process restart, D1 integration, real mobile/WAN and multiple concurrent rooms were NOT RUN. The 200-player p95 exceeds the proposed 500 ms target even locally; no capacity expansion is recommended from this evidence.

## Gates, risks and recommendation

EVIDENCE_INDEX.md records G0-01 through G0-17 separately. The documentation/local-experiment gates are satisfied; G0-03/G0-08 remain qualified by explicitly documented unknowns, as permitted by the specification. G0-17 is satisfied by the observed push and open PR #1. Dependency audit returned zero known advisories at this point in time; no claim of vulnerability absence is made. Pattern scanning and manual review supplement each other.

Key unresolved issues: production cloud/WAN/recovery performance; complete frontend/D1/Drizzle/OIDC integration; actual customer demand; Vietnamese legal/privacy/online-game classification and seller obligations; owner bank/KYC and payment tariff; domain/trademark clearance; accessibility and moderation operation. These block relevant later releases, not the creation of honest Phase 0 specifications.

Recommendation: **CONDITIONAL GO for Phase 1 local foundation after owner review**. Revalidate the full stack in a small isolated build and D1/auth smoke test. Cloud configuration, expanded capacity and commercial selling need their own readiness gates and any required explicit authorization. Stop at this Phase 0 review boundary.

## Publication record

Push succeeded with `git push --set-upstream origin phase-0/project-specification`. Open review PR: **https://github.com/17thedevv/LunarQuiz/pull/1**, targeting main, not merged. Submission snapshot: **7ab29d2c9420bc5506fac096253bd540313c0eb7**. GitHub reported the actual push workflow completed successfully: [Phase 0 validation run 1](https://github.com/17thedevv/LunarQuiz/actions/runs/49511697042). A later documentation-only publication commit records this observed result; its final HEAD is supplied in the owner response and PR metadata. A file cannot embed its own commit SHA without changing that SHA. See PUBLICATION.md for remote evidence and VERIFICATION.md for local commands. Owner review remains pending; no merge or Phase 1 work was performed.
