# Foundation security review

Account keys are the verified issuer/subject pair. The app requests a profile display name and leaves optional email empty. openid-client validates an authorization-code response using state, nonce, PKCE and signed ID token checks against issuer metadata and JWKS. The callback consumes a D1 transaction row in one statement. A five-minute opaque binding cookie pins the transaction to its originating browser. Redirects after authentication go to fixed local routes. OAuth tokens, the PKCE verifier and authorization codes are absent from client application storage and structured logs.

Local tests verified missing and wrong browser binding, replay, incorrect state and nonce, wrong audience, expired and incorrectly signed ID tokens, and PKCE rejection. The first expiry fixture aged the ID token by only one second, within the library's clock tolerance. The test now uses a token expired by five minutes. The first browser run also found a local provider referrer setting that suppressed the expected Origin on form submission. The provider now uses same-origin referrer handling and continues to enforce exact form Origin.

Session tokens are random, opaque and stored only as a domain-separated SHA-256 hash in D1. Login revokes the previous browser session when present. Valid sessions have a seven-day idle window and a 30-day absolute expiry. Idle refresh writes at most hourly per session. Logout verifies the session's derived CSRF value before revocation. Account queries derive the owner from the cookie and ignore supplied account identifiers. Revoked, expired and soft-deleted account sessions are rejected by lookup. Expired records are cleaned in bounded batches during login start.

Production cookie names use the __Host- prefix. Cookies are Secure, HttpOnly, SameSite=Lax and host-only. The Lax mode permits the top-level authorization redirect. Local HTTP omits Secure, uses distinctly named cookies and accepts synthetic identity only through the dedicated loopback entry. The production entry was run on local workerd with incompatible local variables and rejected the local provider. Live Google tenant and HTTPS cookie behavior remain NOT RUN.

## HTTP boundaries

API success contains ok=true, data and requestId. Failure contains ok=false, error.code and requestId. The server issues independent request IDs and writes method, status and ID without query strings, identity data, cookie values or exception internals. API responses use no-store. Shell HTML uses no-cache. CSP restricts resources and connections to the app origin, blocks inline scripts and frames, and is combined with no-sniff, restrictive permissions, no-referrer and production HSTS.

Account mutations require exact Origin, an application intent header, JSON content type and an empty JSON object. Body limit is 1 KiB. Logout additionally requires a matching session CSRF value returned only by the authenticated same-origin account endpoint. There is no CORS grant.

| Status | Error code |
| --- | --- |
| 400 | INVALID_BODY |
| 401 | UNAUTHENTICATED |
| 403 | ORIGIN_REJECTED, CSRF_REJECTED |
| 404 | NOT_FOUND |
| 413 | BODY_TOO_LARGE |
| 415 | UNSUPPORTED_CONTENT_TYPE |
| 500 | INTERNAL_ERROR |
| 503 | DATABASE_UNAVAILABLE, AUTH_UNAVAILABLE |

Health is liveness. Readiness compiles a D1 query referencing the three required tables and returns 503 without them. Provider discovery and credentials are outside readiness. Callback failures redirect to a generic sign-in error.

## Follow-up before a real pilot

- Verify approved Google client, deployment origin, Secure cookie behavior, callback observability and consent configuration.
- Add and measure login-start rate limits and quotas for the deployment before broad traffic. Present cleanup is bounded and opportunistic. Establish an operations job and retention verification before retaining real account data.
- Confirm incident contact, deletion and retention ownership, and backup restoration readiness. Account deletion and provider token revocation are outside the current UI.
- Test provider failure and available CPU in the hosted Worker Free environment. Local pnpm audit reported no advisories for the installed graph at the time of the check. The inherited node-domexception deprecation notice remains visible.
- Run screen-reader and real hardware checks before public accessibility claims. See the browser report for tested roles and viewport limitations.

References: [openid-client runtime support](https://github.com/panva/openid-client), [signature verification](https://github.com/panva/openid-client/blob/main/docs/functions/enableNonRepudiationChecks.md), [Google OIDC](https://developers.google.com/identity/openid-connect/openid-connect), [D1 bindings](https://developers.cloudflare.com/d1/worker-api/).
