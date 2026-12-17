# Deployment readiness

Phase 1 uses one Cloudflare Worker with same-origin Vite assets and one D1 database. Local workerd, the static asset binding and the Worker dry run passed. A live Google client, a real D1 identifier, a controlled HTTPS origin and owner deployment approval are pending.

| Item | Local | Production |
| --- | --- | --- |
| Entry | apps/api/src/local.ts | apps/api/src/index.ts |
| Worker config | apps/api/wrangler.local.jsonc | apps/api/wrangler.jsonc |
| App origin | http://127.0.0.1:8788 | Exact HTTPS origin in APP_ORIGIN |
| OIDC provider | Loopback port 8791, ephemeral signing key and two fictional identities | Google discovery at accounts.google.com |
| Credentials | Public local client and PKCE | OIDC_CLIENT_ID config value, OIDC_CLIENT_SECRET Worker secret |
| D1 | Local simulated database with ignored persistent state | Provisioned D1 bound as DB. Replace the all-zero ID before rollout |
| Static assets | Vite output via ASSETS | The same build output carried with the Worker version |
| Room infrastructure | Existing experiment only | Future SQLite Durable Object class and binding |

The production Worker disables workers.dev and preview URLs by default. An approved production route or Custom Domain must match the selected HTTPS origin. Register exactly APP_ORIGIN followed by /api/v1/auth/callback on the Google web client. Request openid and profile. Use the provider's approved consent configuration and access policy. Keep the secret in Cloudflare's secret store and the CI runner free of deployment credentials. [Google OIDC setup](https://developers.google.com/identity/openid-connect/openid-connect) · [Cloudflare Static Assets binding](https://developers.cloudflare.com/workers/runtime-apis/bindings/assets/).

## Local commands

~~~powershell
pnpm install --frozen-lockfile --ignore-scripts
pnpm db:migrate
pnpm dev
~~~

The dev command also applies pending migrations. Local state lives below apps/api/.wrangler. The integration command uses a fresh isolated persistence directory there and restarts the Worker against the same directory. Stop dev first for integration so the test can bind loopback ports 8788, 8791 and 8792.

## Rollout after approval

1. Confirm the target account, free-plan budget, route, Google callback and tested Git SHA. Configure D1 and enter its identifier in the approved production config. Use apps/api/wrangler.jsonc.
2. Set APP_ORIGIN and OIDC_CLIENT_ID in approved production configuration. Store OIDC_CLIENT_SECRET via the Cloudflare secret prompt.
3. Export and verify a backup of the target D1. List pending migrations and review the target identity and additive SQL before applying.
4. Build, confirm bindings and security gates, then deploy. Verify health/readiness, same-origin asset delivery, production cookie attributes, Google sign-in/logout, and a representative mobile browser.
5. Watch authentication errors, CPU and quota usage. Establish login admission and retention controls before broad traffic.

Approved operator commands from the repository root:

~~~powershell
pnpm --filter @lunarquiz/api exec wrangler secret put OIDC_CLIENT_SECRET --config wrangler.jsonc
pnpm --filter @lunarquiz/api exec wrangler d1 migrations list lunarquiz --remote --config wrangler.jsonc
pnpm --filter @lunarquiz/api exec wrangler d1 migrations apply lunarquiz --remote --config wrangler.jsonc
pnpm build
pnpm --filter @lunarquiz/api exec wrangler deploy --config wrangler.jsonc
~~~

Record the last compatible Worker version and D1 state before rollout. Roll back the Worker to that version with **wrangler rollback VERSION_ID --config wrangler.jsonc** from apps/api. An additive D1 migration remains applied. For damaged data, stop writes with owner authorization and recover from the verified export or a reviewed D1 Time Travel bookmark. Restoration may discard later writes and requires explicit owner approval. [D1 migrations](https://developers.cloudflare.com/d1/reference/migrations/) · [Worker rollbacks](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/) · [D1 recovery](https://developers.cloudflare.com/d1/reference/time-travel/).

## Cost assumptions

Project expenditure during Phase 1 is **0 VND**. The Free plan lists 100,000 Worker requests per day and 10 ms CPU per request. D1 Free lists five million rows read and 100,000 rows written per day across the account, with 5 GB total storage. Request, indexed write and CPU usage need hosted measurements before traffic commitments. Asset requests can invoke the Worker under the current run_worker_first policy, which applies shared security headers. [Workers limits](https://developers.cloudflare.com/workers/platform/limits/) · [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/).

Wrangler 4.173.1 is the existing exact pin and was exercised for local D1, Worker runtime and dry run. Cloudflare recommends its new cf CLI for account and platform work. The local evidence uses Wrangler and the existing workspace toolchain. [Cloudflare CLI](https://developers.cloudflare.com/cf/).
