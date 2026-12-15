# Repository and environment baseline

Access date: 2026-12-15 (Asia/Bangkok). Status: VERIFIED unless stated otherwise.

The provided workspace was empty and not a Git repository. `git ls-remote --symref https://github.com/17thedevv/LunarQuiz.git` returned no refs. GitHub connector `get_repo` returned public visibility, size 0, default branch main and push/admin permissions; `get_user_login` returned 17thedevv. No existing files or commits were overwritten.

The connector created only README.md on main, message `docs: initialize LunarQuiz baseline`. Baseline SHA: **b74daede5310a11ce5c9d1c277df4b5f7f03be2a**. Then executed:

```powershell
git clone https://github.com/17thedevv/LunarQuiz.git .
git switch -c phase-0/project-specification
git rev-parse HEAD
git status --short --branch
```

Result: baseline SHA above; clean new branch. Remote origin: https://github.com/17thedevv/LunarQuiz.git. Branch was based on main. No worktree was needed because the workspace was empty.

| Tool / environment | Observed |
| --- | --- |
| OS | Windows 11 Home Single Language, 10.0.26200, x64 |
| CPU | Intel Core i5-12450H, 12 logical processors |
| RAM | Approximately 16 GB |
| Node | v24.20.0 |
| pnpm | 11.24.0; retained, not automatically upgraded |
| npm | 11.19.0 |
| Git | 2.45.2.windows.1 |
| gh | NOT AVAILABLE; GitHub connector used for PR operations |
| global Wrangler | NOT AVAILABLE; project pins Wrangler 4.173.1 |
| Cloudflare authentication | NOT RUN; no login or account configuration needed for local-only work |

Git author name is configured. The configured author email was inspected for commit readiness but intentionally excluded from this evidence document. `git config --get user.name`, `git config --get user.email`, tool version commands and Get-CimInstance OS/CPU inspection were executed. Authenticated connector access is not proof that command-line Git can push; remote publication is recorded separately in the final report.

Initial install used `pnpm install --ignore-scripts`. One transitive deprecation warning: node-domexception@1.0.0. pnpm automatically added a minimumReleaseAgeExclude entry for the explicitly pinned Workers types published the previous day; this narrow type-only exception was reviewed and is visible in pnpm-workspace.yaml. No global tool installation or cf CLI migration was performed.
