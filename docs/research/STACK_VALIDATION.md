# Proposed stack validation

Access date: 2026-12-15. Status: PARTIALLY VERIFIED overall. Package registry facts are preserved in [stack-registry.json](../evidence/phase-0/stack-registry.json), generated with `pnpm stack:verify` from the npm registry. A package's published date/license metadata is evidence of a release, not a security or maintenance guarantee.

| Technology | Latest registry observation / license | Recommendation and verification |
| --- | --- | --- |
| TypeScript | 7.0.2 / Apache-2.0 | Adopt strict types; pinned version actually typechecked PoC |
| pnpm | latest12.29.0 / MIT; installed11.24.0 | Retain11.24.0 and lockfile for reproducibility; avoid unrelated global upgrade |
| React | 19.3.1 / MIT | Adopt proposed SPA; browser build NOT RUN in Phase0 |
| Vite | 8.4.3 / MIT | React supported by official templates; Node24.20 satisfies documented engines; actual frontend integration deferred |
| Tailwind CSS | 4.3.5 / MIT | Adopt if useful; browser support must match mobile target; no runtime dependency needed for CSS; full UI NOT RUN |
| Motion | 15.0.2 / MIT | Optional, defer; CSS transitions adequate initially, reduced motion required |
| Workers / Wrangler | Wrangler4.173.1 / MIT OR Apache-2.0 | Backend compatible; pinned local dev ran; hosted Workers terms are separate from Wrangler's license |
| Hono | 5.0.3 / MIT | Official Workers path; actual route/DO forwarding verified locally |
| Durable Objects / WebSocket | Hosted service | SQLite namespace and Hibernation API selected; local DO/WS verified; actual hibernation and cloud latency NOT RUN |
| D1 | Hosted service | Free SQL business store fits initial model; actual D1 migrations/integration NOT RUN |
| Drizzle ORM | 0.45.4 / Apache-2.0 | Official D1 driver exists; current docs show v1 RC examples, so pin stable0.45.4 unless a reviewed upgrade is justified; ORM/D1 smoke test Phase1 |
| Zod | 4.6.7 / MIT | Strict bounded WS schema executed locally |
| R2 | Hosted service | Defer; subscription checkout is incompatible with automatic0-VND activation policy |
| Vitest | 5.1.2 / MIT | Two actual pure score tests executed; no claim of Worker-runtime Vitest plugin compatibility |
| Playwright | @playwright/test1.66.0 / Apache-2.0 | Adopt for future browser tests; no UI exists, so E2E NOT RUN |
| GitHub Actions | Hosted service | Standard public-repository runners free under current billing docs; no larger runner, deployment, artifact/cache storage use |

Node24.20.0 meets the observed engines of Wrangler(≥22.19), Hono(≥22.12), Vitest(^22.12 or ^24 or ≥26) and Vite(^20.19 or ≥22.12). Pinning types to a release from the previous day required a narrow reviewed pnpm release-age exception. A transitive node-domexception deprecation warning is retained as a maintenance risk; do not infer it is a vulnerability. See the actual dependency audit artifact for findings and limitations.

## Official compatibility and maintenance sources

- [Hono Workers guide](https://hono.dev/docs/getting-started/cloudflare-workers): Workers support and retained Wrangler route. Its current cf starter has different Node requirements; we did not run that starter.
- [Vite guide](https://vite.dev/guide/): React template and Node compatibility. Build system does not require a commercial subscription.
- [Drizzle D1 driver](https://orm.drizzle.team/docs/sqlite/connect-cloudflare-d1): D1 environment supported, documentation currently favors RC examples; stable/RC drift requires attention.
- [DO WebSocket guidance](https://developers.cloudflare.com/durable-objects/best-practices/websockets/): Hibernation API and socket attachment recovery. Local compatibility does not demonstrate production rehydration.
- [GitHub Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions): public standard runner compute free, storage/larger runners separate.

Release timestamps, repository URLs and engine fields for every package are in the registry evidence; they establish recent publishing on the access date. No project is claimed abandoned solely from version numbers. Supply-chain monitoring and revalidation remain ongoing obligations.

## Licensing and commercial use

MIT and Apache-2.0 permit commercial software use subject to their notice/redistribution obligations; retain upstream notices and Apache NOTICE where supplied. Check actual shipped dependency/license files at release; registry labels alone are not a complete transitive legal review. Sources: [MIT license text](https://opensource.org/license/mit) and [Apache2.0](https://www.apache.org/licenses/LICENSE-2.0). No dependency license forces LunarQuiz itself to be open-sourced under these observed direct licenses. Owner has not chosen a LunarQuiz project license; none was invented.

Cloudflare hosted products are governed by [self-serve agreement](https://www.cloudflare.com/terms/) and [Developer Platform terms](https://www.cloudflare.com/service-specific-terms-developer-platform/). Reviewed terms do not state a general non-commercial-only restriction for this proposed quiz app. This is conditional compatibility, not blanket legal clearance: provider may limit abusive load, customer owns content rights, Free services prohibit collecting/processing card information. Keep card handling off-site, do not resell platform access, do not evade quotas. A revised agreement is announced effective2027-01-15; recheck before launch. No cloud contract/account configuration was changed.

## Decision

Retain proposed stack, with CSS before Motion, no R2, no universal UI package and no payment SDK in Phase0. Do not replace working Wrangler merely to follow a banner; verify cf migration deliberately in Phase1. Full React/Tailwind/D1/Drizzle/Playwright combination remains PARTIALLY VERIFIED until an isolated Phase1 build+SQL+browser smoke test. The local backend does not imply all stack components were installed or tested.
