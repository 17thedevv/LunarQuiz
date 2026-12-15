# Risk register

Date: 2026-12-15. Owner for all initial actions: project owner/solo developer. Qualitative severity only; no fabricated probabilities.

| ID | Risk / evidence state | Impact and trigger | Mitigation / next action / gate |
| --- | --- | --- | --- |
| R01 | No verified demand or willingness to pay;NOT RUN | Build time without paid use;10qualified hosts decline pilot/purchase | Interview10hosts,observe5editors;change offer before advanced modes;commercial phase gate |
| R02 | Free quotas interrupt games;official limits VERIFIED,model ASSUMPTION | DO writes projected>100k/day at10k sessions;account shared use | Observe rows,set admission reserve,2k/day planning review,no auto-upgrade;cloud/beta gate |
| R03 | Large-room serialized state/WS pressure;local failures preserved | 200-player1.5s workload has late answers;burst ACK latency rises | Start30;normalized DO rows;measure WAN/CPU/hibernation before larger paid rooms |
| R04 | Recovery design incomplete in production;PARTIALLY VERIFIED | Accepted answer lost after eviction/deploy or host disappears | Durable per-answer commit,attachments,forced hibernation/restart+outbox failure tests;Phase3 exit |
| R05 | Private keys or host authority leak;local subset VERIFIED | Shared private snapshot,stale socket command,IDOR | Public projection,ownership/session recheck,generation guard,negative tests;release blocker |
| R06 | Auth/provider account readiness;NOT RUN | OIDC consent/credentials/redirect setup unavailable | Validate official flow and local callback inPhase1;never invent password fallback or expose tokens |
| R07 | Brand/domain conflicts;limited search PARTIALLY VERIFIED | Existing mark/registry unavailable when marketing starts | Official registry/IP diligence,no registration/spend now;marketing gate |
| R08 | Vietnam payment/legal/game classification;BLOCKED for commercial launch | Owner eligibility,tax/notification/privacy/game obligations unresolved | Qualified owner-specific review before accepting money;no assumption providerKYC is legal clearance |
| R09 | Payment fee/settlement mismatch;PARTIALLY VERIFIED | payOS marketing vs tariff/free allocation,unsupported bank | Confirm written current terms and owner's bank;manual verified pilot only after legal readiness |
| R10 | UGC abuse/copyright and minors;NOT RUN production | Offensive nickname/private info,unlicensed quiz bank | Text-only,report/kick/quarantine,adult pilot,source attribution,moderation gate before public publishing |
| R11 | Stack major-release/tooling drift;registry VERIFIED,full buildNOT RUN | Hono5/TS7/cf migration/DrizzleRC examples differ | Exact pins,fresh isolated build+D1driver smoke,avoid speculative upgrades;Phase1 exit |
| R12 | Dependency compromise or license omissions;point-in-time scan | New advisory,release-age exception,missing redistribution notice | Lockfile and pinned actions,ignore scripts,audit/review actual shipped licenses;release gate |
| R13 | Solo scores confused with live competitive results | Device tampering used for prizes/entitlements | Separate untrusted local results;never grant paid benefits from client score |
| R14 | Accessibility/mobile failure;design only | Timer,contrast,keyboard,old phone or sharedNAT limits exclude users | Manual usability/WAN/a11y testing and adjustable timing;beta gate |
| R15 | Solo developer support/over-scope | Moderation and operations exceed available time | One complete core loop,small PRs,explicitP1/P2deferral,no SLA;phase reviews |
| R16 | Local measurements overinterpreted | Loopback numbers advertised as cloud capacity | Label environment/failed runs/raw measurements;cloud testsNOT RUN;expanded capacity gate |
| R17 | Public repo evidence leaks secrets | Logs accidentally include keys,bankdetails,identitydata | No production credentials used;pattern scan+manual full diff before commit/push;G0-15 |

Review at every phase exit and on a material failure,provider price change,new advisory or first paid event. A risk can be accepted only with a named decision and bounded scope;it does not disappear because documentation exists. Phase0 completion can coexist with explicitly deferred cloud/payment/brand validation,as long as its acceptance gate allows unresolved evidence and no production/commercial claim is made.
