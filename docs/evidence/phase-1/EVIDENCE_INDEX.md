# Phase 1 evidence

- Review summary and limitations. [Final report](FINAL_REPORT.md) · [Acceptance checklist](ACCEPTANCE_CHECKLIST.md).
- Local D1 migration and actual Worker integration results. [Migration transcript](validation/migrations.txt) · [Integration scenarios](validation/integration.json).
- Real browser checks and payload. [Browser test results](validation/browser.json) · [Resource measurements](validation/performance.json) · [Computed contrast checks](validation/contrast.json).
- Production application home at [360](screenshots/home-360-dark.png), [390](screenshots/home-390-dark.png), [768](screenshots/home-768-dark.png), [1280](screenshots/home-1280-dark.png) and [1920](screenshots/home-1920-dark.png), plus the [English light variant](screenshots/home-1280-light.png).
- [Mobile navigation](screenshots/navigation-390.png), [login](screenshots/login-1280.png), [profile](screenshots/profile-1280.png) and [light settings](screenshots/settings-1280-light.png).
- [Loading](screenshots/loading-1280.png), [API error](screenshots/error-1280.png), [404](screenshots/not-found-1280.png) and [deferred host state](screenshots/unavailable-1280.png).
- Security, known gaps, and rollout/recovery. [Security review](SECURITY_REVIEW.md) · [Deployment readiness](DEPLOYMENT_READINESS.md).
- Publication and CI. [Remote evidence](validation/publication.json).
- Frozen install, build, unit/lint/types, costs, asset safety and dependency commands. [Actual local outputs](validation/local-checks.json) · [Inherited browser checks](validation/inherited-browser.json).

The browser outputs depict the built Phase 1 app on a local Worker. The implementing assistant inspected the screenshot matrix and opened mobile/desktop views at size. The review considered layout, asset rendering, text hierarchy, state labels and Nomi framing. Mobile results are simulated viewport checks. The 1920 layout retains intentional outer margins around a bounded desktop canvas.

The workspace uses exact pins on Node 24.20.0 and pnpm 11.24.0. Registry metadata recorded MIT for React 19.3.1, React Router 8.5.5, Vite 8.4.3, Tailwind 4.3.5, openid-client 6.9.1, jose 6.3.1 and Oxlint 1.98.0. Drizzle 0.45.4 is Apache-2.0. The frontend requires Node versions supported by Vite and React Router. Tailwind uses its Vite plugin. Drizzle uses its D1 driver. openid-client provides runtime-compatible code exchange and ID token verification. jose signs tokens solely in the isolated development provider. [Tailwind Vite integration](https://tailwindcss.com/docs/installation/using-vite) · [Drizzle D1 guide](https://orm.drizzle.team/docs/sqlite/connect-cloudflare-d1) · [OIDC client runtime support](https://github.com/panva/openid-client).
