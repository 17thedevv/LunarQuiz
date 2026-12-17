# LunarQuiz

Play. Create. Connect.

A Vietnamese-first social quiz gaming platform. Host and Create lead the commercial scope; guests join without accounts. Target: v0.1.0.

**Phase 1 runs locally** as a Vietnamese-first React application with a Hono Worker, D1 account storage and an isolated development OIDC provider. Review the [Phase 1 report](docs/evidence/phase-1/FINAL_REPORT.md).

From the repository root with Node 24.20.0 and pnpm 11.24.0:

~~~powershell
pnpm install --frozen-lockfile --ignore-scripts
pnpm dev
~~~

Open [LunarQuiz on loopback](http://127.0.0.1:8788/). The command builds the frontend, applies pending local D1 migrations, and starts the Worker and the loopback OIDC provider. Select **Tài khoản → Đăng nhập thử trên máy → Mây Thử Nghiệm** for a local test account. Settings store language and theme preferences on the browser. Use Ctrl+C to stop the processes. Rerun the dev command after frontend source changes to rebuild the served bundle.

Run **pnpm build**, **pnpm typecheck**, **pnpm lint**, **pnpm test** and **pnpm check:docs**. With the dev server stopped, run **pnpm test:integration** for a fresh, isolated D1 and OIDC lifecycle check. For browser tests, use **pnpm exec playwright install chromium firefox**, set the PowerShell variable **$env:LQ_FIREFOX='1'**, and run **pnpm test:e2e**. **pnpm db:migrate** applies pending migrations independently. The [deployment runbook](docs/evidence/phase-1/DEPLOYMENT_READINESS.md) documents production setup and rollback.

Phase 0 specifications and the disposable realtime experiment remain available in their [original evidence](docs/evidence/phase-0/EVIDENCE_INDEX.md).

Phase 0.5 adds the original **Orbit & Spark** visual identity, Nomi mascot and reusable asset collection. See [visual report](docs/evidence/phase-0.5/FINAL_REPORT.md), [asset guidelines](docs/ASSET_GUIDELINES.md) and [manifest](assets/manifest.json). Owner visual approval remains separate from technical validation.

Phase 0.6 proposes **Cozy Cosmic Arcade**: a painted crescent Nomi, 84 selected exports and ten interactive local review screens. Start with the [art direction](docs/design/phase-0.6/ART_DIRECTION.md), [review report](docs/evidence/phase-0.6/FINAL_REPORT.md) and [before/after sheet](docs/evidence/phase-0.6/contact-sheets/before-after.png). This is a visual proposal awaiting owner approval.

```powershell
# Separate terminal, repository root; keep this server running for browser checks.
$env:ASSET_PORT='4176'
node scripts/assets/serve.mjs
```

Open [Phase 0.6 experience](http://127.0.0.1:4176/tools/asset-gallery/experience/index.html) or [selected asset review](http://127.0.0.1:4176/tools/asset-gallery/experience/assets.html). The screen selector covers all ten experiences; the motion dialog demonstrates ten finite effects. Fixtures are fictional and session-only. Discovery and publishing are labelled P1 research. The preserved Phase 0.5 gallery remains available for comparison.

Phase 0.6 WebP validation requires Pillow. Use the reviewed **13.0.0 isolated decoder** and commands in [toolchain review](docs/evidence/phase-0.6/TOOLCHAIN_REVIEW.md); do not silently replace the recorded generation environment. Browser checks use `pnpm experience:test` with the local 4176 server running. `pnpm experience:validate` verifies committed evidence against current UI inputs, with CRLF normalized to LF for Git checkout portability.

## Review the actual assets

```powershell
pnpm install --frozen-lockfile --ignore-scripts
pnpm assets:validate
pnpm assets:gallery
```

Open http://127.0.0.1:4175/. The gallery supports theme/surface/size previews, search, audio and five static desktop/mobile compositions. It is a development review tool with no real gameplay, auth or database. [Rendered contact sheets](docs/evidence/phase-0.5/contact-sheets/brand.png) and [composition overview](docs/evidence/phase-0.5/contact-sheets/compositions.png) can be inspected without running it. Original generation/optimization/contact-sheet commands are documented in the guidelines. No paid infrastructure or Phase 1 implementation is included.

## Start here

- [Product requirements](docs/PRD.md), [business model](docs/BUSINESS_MODEL.md), [roadmap](docs/ROADMAP.md).
- [Architecture](docs/ARCHITECTURE.md), [decisions](docs/DECISIONS.md), [security](docs/SECURITY.md).
- [Quiz engine](docs/specifications/QUIZ_ENGINE.md), [realtime protocol](docs/specifications/REALTIME_PROTOCOL.md), [database](docs/specifications/DATABASE.md).
- [Market research](docs/research/MARKET_VALIDATION.md), [cost validation](docs/research/INFRASTRUCTURE_COST.md), [realtime feasibility](docs/research/REALTIME_FEASIBILITY.md).
- [Design system](docs/DESIGN_SYSTEM.md), [UX wireframes](docs/specifications/USER_EXPERIENCE.md), [test strategy](docs/TEST_STRATEGY.md), [risks](docs/RISK_REGISTER.md).

## Reproduce Phase 0

Node 24.20.0, pnpm 11.24.0. No Cloudflare login is required for local emulation.

```powershell
pnpm install --frozen-lockfile --ignore-scripts
pnpm typecheck
pnpm test
pnpm check:docs
pnpm costs
$env:WRANGLER_SEND_METRICS='false'
pnpm poc:dev
# In a second terminal at the repository root:
pnpm poc:verify
```

The load harness only permits localhost, creates synthetic short-lived rooms and rewrites measurements under docs/evidence/phase-0. Stop Wrangler with Ctrl+C. See the experiment README for limits. Registry refresh (`pnpm stack:verify`) is an optional network operation that changes its dated evidence file; it is not needed for repeatable tests.

## Boundaries

Infrastructure budget is **0 VND**. No paid services, domains, cloud deployment or payments were activated. The 500,000 VND contingency requires explicit owner approval. Do not merge the Phase 0 PR or begin the next phase automatically. Agent requirements are in [AGENTS.md](AGENTS.md). No project-wide open-source license has been selected by the owner; public visibility alone grants no additional license. Dependency licenses are recorded separately.
