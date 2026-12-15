# Architecture decision log

Date: 2026-12-15. All decisions are accepted for Phase 0 design, pending owner review for implementation. Evidence labels refer to research, not deployment success.

## ADR-001 — TypeScript monorepo with minimal packages

Context: one developer, shared scoring/protocol, web+edge runtime. Decision: pnpm workspace, React+Vite frontend and Hono Worker. Pure engine package and protocol schemas shared when needed; defer UI package and empty application scaffolds. Alternatives: separate repos duplicate protocol changes; full Next.js SSR adds runtime/build complexity without a proven SEO requirement for private rooms. Consequence: explicit runtime boundaries, atomic cross-package changes, simple CI. Registry/toolchain and local Hono execution verified; frontend build deferred. See research/STACK_VALIDATION.md.

## ADR-002 — SQLite Durable Object per room

Context: ordered authority, guests and mobile reconnection on 0 VND. Decision: Workers Free + SQLite-backed DO + Hibernation WebSocket API, durable answer commits, server deadlines. Alternatives: hosted Node/ws requires a persistent server and separately validated free uptime; Firebase/Supabase realtime still needs an authoritative coordinator and different quotas; client-authoritative state fails integrity. Consequence: Cloudflare coupling and per-room single-thread throughput; no production capacity claim from local tests. Free-plan availability VERIFIED from provider docs; cloud deployment NOT RUN. Start production capacity target at30, not200. See INFRASTRUCTURE_COST.md and REALTIME_FEASIBILITY.md.

## ADR-003 — Immutable quiz version and bounded operational durability

Decision: validated immutable content+hash pinned to room; DO persists operational answers/receipts; D1 receives business metadata and idempotent final results only. Alternative D1 on every WS frame wastes row quota and increases latency; all-in-memory answers lose accepted state during hibernation/restart. Consequence: outbox/retry and deletion coordination required. PoC's whole-state serialization is not production storage design. No event-sourcing framework or queue until retry complexity proves necessary.

## ADR-004 — OIDC host sessions, anonymous scoped guests

Decision: Google OIDC authorization code + PKCE, opaque application session; no owned password database. Guest room capability, no registration. Alternative mandatory player accounts harm joining; host secret in invitation URL grants unauthorized control. Consequence: OAuth consent/setup/credential readiness and session-revocation tests required in Phase1; PoC random host token is synthetic local-only. Official OIDC flow documented; account setup NOT RUN.

## ADR-005 — No R2 or live payment integration in Phase 0

Decision: text-only quizzes, bundled original content later, D1 snapshots; no R2 subscription. Payment adapter/entitlement design only; manual bank transfer pilot after legal+owner readiness, payOS conditional candidate. Alternatives: media uploads and automated payments add billing activation, moderation, KYC and privacy burden before customer evidence. Consequence: no uploaded images/advanced branding in core; no paid-capacity promise. R2 checkout requirement VERIFIED; payOS owner eligibility and detailed tariff unresolved.

## ADR-006 — Conservative free-plan admissions and evidence gates

Decision: initial30-player cap, room/account/IP limits, hard TTL, quota monitoring, no auto-upgrade. Cost model includes incoming WS20:1 compute requests, unbilled outgoing frames, SQL writes/indexes, reconnects and hibernation sensitivity. Alternative treating every broadcast as a Worker invocation substantially misprices architecture; assuming hibernation is free at all times ignores handler duration/storage. Consequence: local load validates behavior only; Vietnamese WAN and recovery/hibernation tests gate expansion. 10,000 sessions/day exceeds modeled DO SQL writes even with low request counts.

## ADR-007 — Retain pinned Wrangler for disposable validation

Context: installed Wrangler4.173.1 reports cf1.0 is the new recommended CLI; current Hono docs show a newer cf starter with higher Node requirements. Decision: keep documented Wrangler path for Phase0; Node24.20.0 satisfies pinned Wrangler/Hono/Vitest engines. Do not migrate a disposable experiment or install a global CLI automatically. Alternatives: newer cf CLI requires separate setup and version compatibility validation. Consequence: toolchain modernity is not inferred from a banner; verify official migration/support guidance again at Phase1. Wrangler local execution and types are VERIFIED; cf path NOT RUN.
