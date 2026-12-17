# LunarQuiz agent instructions

## Product and scope
LunarQuiz is a Vietnamese-first social quiz game. Pillars: Play, Host, Create, Discover; Host and Create have commercial priority. Target v0.1.0. Read docs/PRD.md and relevant specifications before implementation. Complete Create → Host → Join → Play → Results before community and advanced modes. AI is an accelerator, not the core product.

## Structure and architecture
Phase 0 contains docs/, scripts/, and disposable experiments/realtime-poc/. Future applications: apps/web and apps/api; shared packages only when used: quiz-engine, protocol, database. Defer packages/ui until duplication warrants it. One API Worker and one SQLite Durable Object per room; D1 holds business records. Never make D1 a per-event realtime log. Pure deterministic engine; immutable quiz versions; server owns time, scoring, identity and host permissions.

Phase 0.5 adds assets/, original generators in scripts/assets/, rejected concepts in design/explorations/, and a review-only tools/asset-gallery/. Read ART_DIRECTION.md and ASSET_GUIDELINES.md before changing artwork. Generated exports must be changed through their source, rebuilt, visually inspected and validated; all production files need manifest/provenance/license entries. No external SVG resources, scripts or font-dependent text. Do not implement deferred modes or production frontend behavior in the gallery.

## Code and dependencies
Phase 0.6 is a visual review proposal under docs/design/phase-0.6 and tools/asset-gallery/experience. Preserve the 206 Phase 0.5 exports. New selected exports use edition phase-0.6 and documented AI source prompts or original vector generators. Do not regenerate AI sources in builds. Run experience:test against the local 4176 review server, inspect actual captures, then experience:validate; keep screenshots and source hashes current. Owner art approval remains distinct from technical checks. Do not start production frontend, multiplayer, authentication, discovery or publishing from prototype fixtures.

Use English identifiers and technical documentation; TypeScript strict mode, pnpm workspace, exact direct dependency versions and committed lockfile. Validate untrusted boundaries with schemas, bound inputs, use parameterized SQL. Prefer simple modules over frameworks or speculative generalization. Verify official compatibility, license and security evidence before adding dependencies. Do not silently update the toolchain or execute unreviewed install scripts.

## Git workflow
Preserve unrelated changes and existing history. Phase 0 branch: phase-0/project-specification, target main. Small meaningful commits; review full diff, secrets, tests and status before pushing. Do not force-push shared work. Open a PR for review; never merge your own PR. Do not start Phase 1 automatically. Local commits and remote submission are separately evidenced.

Phase 0.5 branch: phase-0.5/visual-assets. If Phase 0 remains unmerged, use reviewed HEAD 3dfff4c3c63c963e5d36f80c06df3f38920c8f64 and target phase-0/project-specification in a stacked PR; otherwise branch from updated main. Recheck merge status before submission. Asset checks: pnpm assets:test, pnpm assets:validate, optional local pnpm assets:validate:visual after sheets, and gallery browser checks after gallery changes. Keep heavy intermediate files in ignored assets/.render-cache and preserve actual review PNGs under docs/evidence/phase-0.5.

## Tests and evidence
Phase 1 application code lives in apps/web and apps/api. Keep the localhost identity provider in scripts/phase-1 and use apps/api/wrangler.local.jsonc for HTTP development. The production entry uses Google OIDC and HTTPS configuration. Version D1 migrations under packages/database/migrations. Run pnpm build, pnpm lint, pnpm typecheck, pnpm test, pnpm test:integration and pnpm test:e2e for foundation changes. Integration tests own ports 8788, 8791 and 8792 during execution. Keep new evidence in docs/evidence/phase-1.

Run pnpm typecheck, pnpm test, pnpm check:docs and pnpm costs for changes affecting their inputs. Run pnpm poc:verify with local Wrangler for realtime changes. Test unauthorized commands, duplicate/late answers, replay, reconnection, expiry and recovery. Record exact commands, versions, output and limitations under docs/evidence/phase-0. Never claim a command passed unless executed. Local load simulation is not production capacity evidence. Document intended behavior and measured behavior separately.

## Security and privacy
No real passwords, private tokens, account identifiers, banking details or production secrets in Git. Inspect all staged artifacts before public commits. No correct answers in live client payloads before close. Host session/ownership checks on every privileged action. Guest identities are server-issued scoped capabilities; nicknames are plain text. Default 30 players; 4 KiB messages; rate and room creation limits; enforce expiry. No unneeded guest PII. See docs/SECURITY.md for required controls. Disposable PoC credentials are synthetic, local-only and must never become production auth.

## Costs
Initial infrastructure/development budget: 0 VND. The 500,000 VND contingency is NOT spending authority. No purchases, paid plans, domains, billable activation, R2 subscription, cloud deployment or account configuration change without explicit owner approval. Local emulation and read-only official research are allowed. Quota exhaustion must fail closed; never auto-upgrade.

## Definition of Done and blockers
Verify assumptions against code and authoritative docs. Continue autonomously on reversible decisions; fix in-scope defects; do not conceal failures or bypass checks. Update affected specs, decisions and evidence. Mark claims VERIFIED, PARTIALLY VERIFIED, ASSUMPTION, NOT RUN, FAILED or BLOCKED. On a blocker, finish independent work, preserve reproducible artifacts and commits, state exact failing command and minimum next action. Do not call a phase complete with mandatory gates unresolved. Stop at the current phase review boundary.
