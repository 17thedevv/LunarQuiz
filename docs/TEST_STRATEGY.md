# Test strategy

Date: 2026-12-15. Status: strategy plus explicitly identified Phase0 executions. Tests should check user-visible invariants and important trust boundaries,not mirror implementation.

## Layers and ownership

| Layer | Tool / environment | High-value checks |
| --- | --- | --- |
| Engine | Vitest pure TypeScript | Integer time boundaries,ties,first-answer wins,immutable snapshot,deterministic golden orders,validation/property bounds |
| Protocol | Vitest plus actual local Worker harness | Strict schema,message-size/version handling,role boundaries,idempotency,payload no-leak,sequence/snapshot projection |
| Persistence | Wrangler local DO/D1 + migration fixtures | FK/unique constraints,version freeze,rehydration,atomic accepted receipt,outbox retries,deletion and quota-write accounting |
| Browser journeys | Playwright Chromium first,then mobile WebKit/Chrome | Create→Host→Join→Play→Results,guest no-account,refresh/slow network/save failure,solo,private-owner denial |
| Accessibility | Keyboard,screen reader,contrast/reflow and automated scan | Focus,semantic answers,status announcements,timing settings,reduced motion and Vietnamese text |
| Load/faults | Controlled real WS clients,then approved cloud+WAN | 10/30/100/200 sensitivity,bursty answers,reconnect storm,host loss,delayed alarms,storage failures |
| Security | Negative integration tests + manual artifact review | Cross-origin upgrade/CSRF,IDOR,token revocation,oversize/flood,private key leaks,payment replay when implemented |

No frontend/D1/Playwright/actual hibernation tests were executed in Phase0 because those production components do not exist. Do not replace missing integration coverage with a large set of mocks and call it cloud feasibility.

## Phase0 commands and pass conditions

```powershell
pnpm install --frozen-lockfile --ignore-scripts
pnpm typecheck
pnpm test
pnpm check:docs
pnpm costs
pnpm audit --json
$env:WRANGLER_SEND_METRICS='false'
pnpm poc:dev
# separate terminal:
pnpm poc:verify
```

Typecheck must exit0;Vitest must report2 scoring tests;doc checker must find all required meaningful documents and valid relative links;cost script emits12 deterministic assumption scenarios. Load harness validates accepted first answers,duplicate rejection,replayed ACK,changed-payload ID reuse,guest forbidden host control,forged score schema rejection,no key before close,three player reconnects,one host reconnect,final score bounds and alarm expiry. It intentionally withholds one participant's answer for the late-answer case,so accepted count=P−1,not a packet-loss claim. Failures remain in evidence alongside corrected runs. Ack latency is client round-trip across a serialized local room,not isolated Worker CPU or WAN latency.

## Future release exit checks

P0 live release requires30-player end-to-end completion,accepted-state recovery through forced DO rehydration,host disconnect120s grace,and no unauthorized command/key leak. D1 export retry after injected failure must produce exactly one result per player. Hard TTL and quota exhaustion must deny new admissions visibly without inventing successful ACKs. Force process restart/hibernation and different mobile networks; manual socket reconnect alone does not cover them.

P0 UX release requires5 observed new hosts,valid Vietnamese diacritics at360px/200%zoom,keyboard and screen-reader smoke tests,clear pending/accepted/late status and no forced guest registration. No numeric uptime or latency promise until measured in approved cloud staging from Vietnamese networks.

Monetization gate adds verified settlement,unique transaction grants,signature/amount/currency/merchant checks,duplicate/out-of-order refund events and CSV formula-injection controls. Domain/trademark/legal readiness is reviewed separately from automated tests.

## CI policy

GitHub Actions uses public standard Ubuntu runner,read-only contents permission,pinned action SHAs,Node24.20.0 andpnpm11.24.0. Run install(no scripts),typecheck,unit tests,doc checks and cost model. No deployment,secrets,paid runners,artifact upload or cache allocation. Local load evidence stays versioned;CI can later add bounded local WS tests when stable across hosts. CI execution status is read from actual GitHub checks after push;configuration alone is NOT RUN. Flaky checks are investigated,not bypassed;repeat testing only after changes/failures justify it.
