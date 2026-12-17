# Phase 1 acceptance checklist

PASS refers to the stated delivery scope. Production Google sign-in and remote provisioning are separately pending.

| Gate | Status | Concrete evidence |
| --- | --- | --- |
| P1-01 Baseline and branch | PASS | Verified open PRs #1–3 and stacked branch from 652e875 |
| P1-02 Reproducible install | PASS | Frozen pnpm install with scripts ignored and committed lockfile |
| P1-03 React builds and runs | PASS | Vite production output, Worker delivery and actual Playwright tests |
| P1-04 Phase 0.6 identity | PASS | Manifest-checked selection and actual home/theme captures |
| P1-05 Responsive shell | PASS | Five widths in Chromium and Firefox, mobile menu, main focus and loading/error/404 |
| P1-06 Hono Worker local | PASS | Actual local readiness and liveness with D1 |
| P1-07 D1 migrations | PASS | Eight statements on an isolated database, second application has no pending migration |
| P1-08 Constraints and isolation | PASS | D1 FK, unique, timestamp and index checks, two accounts isolated |
| P1-09 Local auth lifecycle | PASS | Signed OIDC round trips, rejection cases, expiry/revocation and persistence after restart |
| P1-10 No silent synthetic auth in production | PASS | Production workerd entry rejects forced local settings |
| P1-11 CSRF, Origin, protected routes | PASS | API negative cases and actual profile redirect/logout |
| P1-12 Vietnamese and English | PASS | Matching translation keys, preference replay, real browser text and locale formatting |
| P1-13 Light and dark | PASS | Real settings, screenshot evidence, 18 computed CSS role checks |
| P1-14 Keyboard and reduced motion | PASS | Focus, Escape and reduced-motion computed style in both browser engines |
| P1-15 Realtime boundary | PASS | REALTIME_BOUNDARY.md plus isolated existing PoC and verified account API seam |
| P1-16 Unit and integration | PASS | Vitest 8 passing and 10 passing workerd integration scenarios |
| P1-17 Browser tests | PASS | 10 passing cases across Chromium and Firefox |
| P1-18 Build and performance | PASS | Local build and cold resource timing with lazy route chunks |
| P1-19 Inherited regressions | PASS | Phase 0 unit and cost checks, asset checks, two inherited gallery browser reruns |
| P1-20 Deploy and rollback | PASS | Deployment readiness runbook and actual Worker dry run |
| P1-21 Remote CI | PASS | Phase 1 push and PR runs plus Phase 0 and visual asset PR runs completed successfully. Publication record contains exact tested SHA and steps |
| P1-22 Spend and deployment | PASS | 0 VND project expenditure and local execution only |
| P1-23 Evidence and docs | PASS | Evidence index, tests, migration, screenshots, security and runbook |
| P1-24 Commit, push, PR | PASS | Pushed Phase 1 branch and open draft PR #4 stacked on PR #3 |

External Google verification, hosted load tests, and external deployment remain NOT RUN. Owner authorization is required for provisioning and live configuration.
