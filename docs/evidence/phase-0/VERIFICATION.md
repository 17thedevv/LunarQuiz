# Final local verification and review

Date: 2026-12-15. Experiment implementation commit: 3b70d6f (full SHA available from Git history). The later report/publication commits change documentation only unless explicitly recorded. This file records observed outcomes, not a planned checklist.

| Executed command / inspection | Actual outcome |
| --- | --- |
| pnpm install --frozen-lockfile --ignore-scripts | Exit 0; lockfile unchanged, already up to date; install-verification.txt |
| pnpm typecheck | Exit 0; strict tsc --noEmit, no diagnostics; typecheck.txt |
| pnpm test | Exit 0; one file, two tests passed; unit-tests.txt |
| pnpm poc:verify | Exit 0 in final run; all 12 controlled local trials passed; realtime-console.txt and realtime-load.json |
| node scripts/summarize-load.mjs | Exit 0; three passed trials per size, pooled percentiles; realtime-summary.json |
| pnpm costs | Exit 0; 12 deterministic scenarios; cost-scenarios.json |
| pnpm audit --json | Exit 0; zero known info/low/moderate/high/critical advisories; dependency-audit.json |
| pnpm check:docs | Exit 0; all 22 required documents meaningful, relative links valid, six architecture diagrams, no matching credential patterns; document-check.txt |
| git diff --cached --check | Passed after trimming a trailing blank line from captured unit-test output; no measurement altered |
| Manual proposed-artifact review | Reviewed source, schemas/configuration, complete file inventory, generated measurement structure, dependency URLs, specs/research, CI and final reports; no production secrets, bank credentials, private tokens, paid bindings or deployment commands included |

Failed experiment attempts are preserved separately and explained in REALTIME_FEASIBILITY.md. No output was replaced with a hypothetical success. Captured text logs may normalize CRLF/EOF for Git; raw numerical samples remain in JSON. Pattern scanning is limited to recognizable private-key/GitHub/AWS/JWT formats and does not prove absence of all secrets. No production credentials were needed or printed. Raw guest/host capabilities are not emitted by the load harness or persisted in public measurement artifacts; local DO state is ignored by Git.

`git ls-remote` resolved official action v4 tags to checkout 11d5960a326750d5838078e36cf38b85af677262 and setup-node 49933ea5288caeca8642d1e84afbd3f7d6820020; CI pins these SHAs. It uses standard public Ubuntu compute, no cache/artifact allocation, read-only contents token and no deployment or Cloudflare secrets. Actual remote success for submission snapshot 7ab29d2 is recorded in PUBLICATION.md; this is separate from the local commands above.

Unexecuted boundaries: production cloud, forced hibernation/restart, real D1/Drizzle migration, React/Tailwind/browser/E2E/a11y, real mobile network, provider auth setup, customer interviews and payments. See RISK_REGISTER.md for the minimum next actions and later release gates.
