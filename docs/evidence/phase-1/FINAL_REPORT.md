# LunarQuiz Phase 1 review

The application runs locally at http://127.0.0.1:8788 with **24/24 scoped delivery gates passed**. It serves the production React build from a Hono Worker and stores accounts and sessions in local D1. The Phase 0.6 direction carries into the app through the existing logo, Nomi, Be Vietnam Pro, responsive layouts, category illustrations, avatar and background variants. Vietnamese is the default, with English available in settings.

## Baseline and scope

Verified parent commit **652e875e2f7daad8e058e2ca689f16c506f9f3ac** on phase-0.6/art-direction-refinement. GitHub showed PRs #1, #2 and #3 open and unmerged. Phase 1 is on **phase-1/application-foundation**, targeting the Phase 0.6 parent in [draft PR #4](https://github.com/17thedevv/LunarQuiz/pull/4). [Publication evidence](validation/publication.json) records job steps at **090431b2c6fdb1dac8cd5649d8a7ae1f14023a63**, with the final handoff HEAD and subsequent CI linked in the PR.

Available routes are /, /join, /play, /host, /create, /discover, /login, /profile and /settings. The join form validates a room code locally and presents accurate availability. Host, play, create and discover have branded availability screens. Account work includes sign-in, profile access, logout and persistent settings. The Worker exposes liveness, D1 readiness and the authenticated account API.

## Executed checks

The isolated migration applied 0001_accounts.sql with eight statements. Its second application found no pending migration. Real workerd D1 verified foreign keys, uniqueness, indexed lookups, constraints and persistence across a restart. The local OIDC provider signed its own ID tokens during tests. The Worker verified state, nonce, PKCE, issuer, audience, expiry and signature. Browser and integration checks exercised session rotation, account isolation, expiration, logout and production rejection of local provider settings. Live Google and hosted Cloudflare checks are pending.

Vitest ran **8 tests**, including 2 inherited PoC tests. The Node integration suite passed **10 scenarios** on local workerd. Playwright passed **10 browser cases** across Chromium and Firefox. Actual screenshots cover five responsive widths and the account, navigation, theme, loading, error and availability states. Keyboard focus, dialog Escape, reduced motion, offline text, touch targets, and 18 palette role pairs were checked. Screen readers, physical phones, Safari and hosted latency remain NOT RUN.

The Vite build total is **780,646 bytes** including its manifest. Cold 1280 px Chromium requested **332,163 bytes of initial JavaScript**, **12,075 bytes of CSS**, **269,684 bytes of fonts**, and **36,918 bytes of images/background** in observed resource timing. The favicon is present in the build and outside that timing total. Account and settings route chunks loaded on navigation. Worker dry run measured **1,082.90 KiB upload**, **185.61 KiB gzipped**. These figures describe the build and local load. [Performance evidence](validation/performance.json) · [Browser evidence](validation/browser.json).

Local inherited checks covered Phase 0 unit and cost checks, the 290 production files, eight asset safety tests and Phase 0.6 evidence validation. The Phase 0.5 gallery regenerated 15 regression compositions and passed audio, theme, search and size checks. The Phase 0.6 browser regression passed with 82 captures. Both harness runs wrote to ignored output directories, preserving historical evidence. The Phase 0 realtime load harness was outside this phase because no realtime behavior changed. [Local command outputs](validation/local-checks.json) · [Inherited browser regression](validation/inherited-browser.json).

GitHub Actions completed Phase 1 foundation on both push and PR, and inherited Phase 0 validation and Visual asset validation on the PR. Fresh runner installation used the locked dependency graph with install scripts disabled. [Phase 1 CI](https://github.com/17thedevv/LunarQuiz/actions/runs/50166560445) · [Phase 0 CI](https://github.com/17thedevv/LunarQuiz/actions/runs/50166560384) · [Asset CI](https://github.com/17thedevv/LunarQuiz/actions/runs/50166560431).

## Review boundary

Actual project expenditure **0 VND**. Remote D1, Worker deployment, an HTTPS origin and Google settings require owner authorization. Approval for public traffic additionally depends on login admission controls, hosted verification, retention operations and security follow-up. [Security findings](SECURITY_REVIEW.md) · [Deployment and rollback](DEPLOYMENT_READINESS.md).

**CONDITIONAL GO** for Phase 2's local deterministic quiz engine after Phase 1 review. Engine, authoring, room admission, realtime gameplay, publishing, advanced modes, AI and monetization remain deferred. The next product milestone is Create → Host → Join → Play → Results.
