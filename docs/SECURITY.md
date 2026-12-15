# Security, privacy and abuse threat model

Date: 2026-12-15. Status: threat model/specification complete; most production controls NOT IMPLEMENTED in Phase0. Local-only PoC is not a public deployment candidate. Owner is the initial security/moderation operator.

## Assets, actors and trust boundaries

Protect host ownership, private quiz/answer keys, accepted scores/results, guest capabilities, financial entitlements, provider secrets and0-VND budget. Attackers include invited cheating players, uninvited code enumerators, malicious creators, compromised hosts, automated bots and dependency attackers. Browsers, nicknames, invitation links, query strings, uploaded/imported content and payment callbacks are untrusted. API verifies identity/ownership; DO is the authority within its room; D1 business data and secret store are server-only. Payment service is a separate trust boundary. No client-computed score or role is trusted.

## Threats and required mitigations

| Threat | Attack and consequence | Required control / verification |
| --- | --- | --- |
| Unauthorized room control | Guest sends start/kick/end or spoofs internal host header | Verify host session+room ownership at upgrade/control; strip external identity headers; generation guard. Negative tests for every command |
| PIN enumeration | Bots scan8-digit PINs and disrupt games | Cryptographic random reservation+unique constraint, limited attempts, generic lookup errors, join lock/kick, no public listing, active-room new joins off; code is not an auth secret |
| Answer leakage | Full quiz snapshot,correctness in ACK or early score reveals key | Dedicated public schemas, snapshot allowlist, no preclose scores/correct key/explanation in any role's live view; payload assertions across snapshots,reconnect,errors and analytics |
| Score manipulation | Client sends score,playerId or artificial timestamp | Strict schema rejects unexpected fields, connection-bound identity, server clock and deterministic integer scoring |
| Replay / duplicates | Repeated answer or start creates extra credit/state | Durable first-answer unique key, principal-scoped message receipts+payload hash, host revision/action guard; dropped-ACK and duplicate alarm tests |
| Socket flooding / DoS | Large/binary frames,rapid sync/reconnect,broadcast amplification | 4KiB UTF-8 before JSON parse;10commands/sec burst20,1sync/sec,10reconnects/minute/principal; close1008/1009; bound outbound64KiB and message counts; protect all identities including host |
| Room-creation spam / budget exhaustion | Many empty rooms,unbounded retention | Host auth,5rooms/day,1active/host,global10active initial,30seats default,15min lobby idle,2h hard TTL; quota admission at80%,cleanup reserve; no auto-upgrade |
| XSS / malicious UGC | HTML/script in prompts,nicknames,explanations | Plain-text rendering,React escaping,no dangerouslySetInnerHTML; CSP without unsafe-inline where practical; no rich HTML/media uploads in P0 |
| SQL/command injection | User input becomes query or shell | Bound SQL parameters,Drizzle reviewed query APIs,no user-built identifiers or shell execution; import schema later with formula-injection-safe exports |
| Broken access control / IDOR | Host reads another private quiz/results by UUID | Scope every query by owner; authorize versionId and result export; test cross-owner read,edit,delete,create-room and share links |
| Session theft / CSRF / cross-origin WS | Stolen token or malicious site drives authenticated session | TLS,Secure HttpOnly SameSite cookies,allowed Origin+CSRF for mutations,OIDC state/nonce/PKCE,expiry/logout revocation; no tokens in URL/log/localStorage |
| Malicious quiz content | Harassment,copyright infringement,personal details | Content report route,host nickname moderation,owner quarantine/audit,source/license notes,review before public publishing; no claim automation can solve moderation |
| Entitlement fraud | Fake transfer screenshot,client redirect or forged callback | No real integration now. Later verify bank settlement or provider signature,amount,currency,merchant/order,external transaction uniqueness; atomic grant and refund/revoke audit |
| PII exposure | Guest email/phone/fingerprint or private answers in logs/share | Guest nickname only,room-scoped IDs,no default cross-room tracking,no raw full IP retention; redact tokens and private content; minimal share summary |
| Secret leakage | Keys in repo,evidence,CI logs or .env files | Ignore local vars,least-privilege provider secrets,staged+full-tree pattern scan and manual review,never print environment/credential stores; rotate exposed credentials and scrub history by approved procedure |
| Supply-chain attack | Unpinned packages/actions,unreviewed install scripts | Exact direct pins+lockfile,ignore install scripts,review allowed native binaries and release-age exception,pin CI actions to observed commit SHAs,read-only job token |

Initial limits are proposed and need usability/false-positive tests on shared campus NAT. Volumetric provider protection does not replace app-level quotas. Free quota exhaustion can still interrupt active rooms; maintain reserve and communicate service failure. Do not bypass a control to make a demo pass.

## Authentication and authorization rules

OIDC login grants host identity, not global moderator authority. Store issuer+subject,not email as key; request openid/profile and email only if support/consent requires it. No Google API refresh token is needed for login-only use. Validate ID-token signature,aud,iss,expiry,nonce via a vetted runtime-compatible library; never implement JWT crypto manually. Google account setup is NOT RUN. Sessions rotate on login; logout/revocation blocks future upgrades and control commands. Production must recheck host session/revocation for privileged commands,not rely on an hours-old socket attachment.

Guest capability is256-bit,scoped to room and participant,hashed at rest,revoked on kick/leave/expiry,not embedded in invitation QR. A nickname collision cannot recover another player's session. A host cannot silently impersonate a guest or edit accepted scores. Owner moderation route uses explicit admin allowlist,step-up sign-in when needed,audit record and no default public admin account. Guest access never requires personal contact information.

## Privacy, retention and moderation operations

Pilot adults18+ as a product policy while minor-specific consent/requirements are unresolved; do not claim this settles legal classification. Publish a privacy notice before real pilots describing nicknames,session cookies,aggregate analytics,Cloudflare processing,retention and contact/deletion route. Minimize data at capture; no advertising IDs,device fingerprints,precise location or health/card/bank identity information. No session replay analytics. Consent/essential-cookie basis and Vietnamese personal-data/cross-border obligations require owner-specific review before launch.

Retention/deletion is specified in DATABASE.md: guest detail30days by default,transient room state24h after export,aggregate90days,financial records separately determined. Restrict and redact security logs,allowlist fields,avoid freeform content; hashed/short-lived abuse identifiers still need privacy review. A report creates a private receipt,not a public accusation. Operator triages harmful/illegal content promptly,records decision/quarantine,and offers appeal through a designated support channel to be published at launch. Do not fabricate an active support address. Public publishing is gated on an actual moderation queue and deletion process.

## Release security gates and incident response

Before any public staging: cross-origin/CSRF,private IDOR,token revocation,room role checks,no-leak payload tests,rate/message/capacity/TTL limits and secret review pass. Before paid use: settlement replay/refund tests,entitlement ownership,legal readiness and observed cloud capacity. No acceptance of card numbers on Free-hosted app; use a future external provider page if needed.

Incident sequence: stop new admissions or quarantine affected content → preserve minimal redacted evidence → revoke/rotate affected sessions/secrets → assess accepted-state/result integrity → restore from tested backup/compatible deployment → notify affected users when required → document root cause and regression test. Owner must establish contact and backup/restore authority in Phase1. Do not publish exploitable details or personal evidence in public issues.

Phase0 checks: actual local guest-host denial,forged-score rejection,duplicate/idempotency/late handling,no early answer key in observed payloads,reconnect and expiry are in realtime-load.json. Strict production cookies/OIDC/Origin/rate limits/moderation/payment checks are NOT RUN. Dependency audit result is a point-in-time advisory scan,not proof of security. Full public-artifact scan and diff review are recorded in the final evidence; no production secrets were used.
