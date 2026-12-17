import { and, eq, gt, isNull, sql } from 'drizzle-orm';
import { Hono, type Context } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import * as oidc from 'openid-client';
import { z } from 'zod';
import { csrfFor, digest, discover, identityClaims, opaqueToken, originFor, providerFor, sessionHash, type Settings } from './auth';
import { absoluteWindow, cleanAuthRecords, database, flows, readSession, resolveAccount, sessions, sessionTimes } from './db';

interface Env extends Settings {
  DB: D1Database;
  ASSETS: Fetcher;
}
type AppEnv = { Bindings: Env; Variables: { requestId: string } };
type RequestContext = Context<AppEnv>;
type FailureStatus = 400 | 401 | 403 | 404 | 413 | 415 | 500 | 503;

const routes = new Set(['/', '/join', '/play', '/host', '/create', '/discover', '/login', '/profile', '/settings']);
const emptyBody = z.strictObject({});
const callbackPath = '/api/v1/auth/callback';
const flowWindow = 5 * 60;

function ok<T>(c: RequestContext, data: T) {
  return c.json({ ok: true as const, data, requestId: c.get('requestId') });
}

function fail(c: RequestContext, status: FailureStatus, code: string) {
  return c.json({ ok: false as const, error: { code }, requestId: c.get('requestId') }, status);
}

export function createApp(localEntry = false) {
  const app = new Hono<AppEnv>();
  const prefix = localEntry ? 'lq_local_' : '__Host-lq_';
  const sessionCookie = prefix + 'session';
  const flowCookie = prefix + 'flow';
  const cookie = { httpOnly: true, secure: !localEntry, sameSite: 'Lax' as const, path: '/' };

  app.use('*', async (c, next) => {
    c.set('requestId', crypto.randomUUID());
    c.header('X-Request-Id', c.get('requestId'));
    c.header('X-Content-Type-Options', 'nosniff');
    c.header('X-Frame-Options', 'DENY');
    c.header('Referrer-Policy', 'no-referrer');
    c.header('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    c.header('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
    if (!localEntry) c.header('Strict-Transport-Security', 'max-age=31536000');
    await next();
  });

  app.use('/api/*', async (c, next) => {
    c.header('Cache-Control', 'no-store');
    await next();
    // Route template only. Callback query strings and browser data stay out of logs.
    console.info(JSON.stringify({
      requestId: c.get('requestId'),
      method: c.req.method,
      status: c.res.status,
    }));
  });

  app.onError((_error, c) => {
    console.error(JSON.stringify({ requestId: c.get('requestId'), event: 'request_failed' }));
    return fail(c, 500, 'INTERNAL_ERROR');
  });

  const limit = bodyLimit({ maxSize: 1024, onError: c => fail(c, 413, 'BODY_TOO_LARGE') });
  app.on('POST', '/api/*', limit, async (c, next) => {
    const origin = originFor(c.env, localEntry);
    if (!origin || new URL(c.req.url).origin !== origin || c.req.header('Origin') !== origin) {
      return fail(c, 403, 'ORIGIN_REJECTED');
    }
    if (c.req.header('X-LunarQuiz-Intent') !== 'account') return fail(c, 403, 'CSRF_REJECTED');
    if (c.req.header('Content-Type')?.split(';')[0]?.trim().toLowerCase() !== 'application/json') {
      return fail(c, 415, 'UNSUPPORTED_CONTENT_TYPE');
    }
    const value: unknown = await c.req.json().catch(() => null);
    if (!emptyBody.safeParse(value).success) return fail(c, 400, 'INVALID_BODY');
    await next();
  });

  app.get('/api/health', c => ok(c, { status: 'alive' }));
  app.get('/api/ready', async c => {
    try {
      // Compile a statement referencing every foundation table without scanning rows.
      await database(c.env.DB).get(sql`SELECT
        (SELECT id FROM users LIMIT 0),
        (SELECT id FROM host_sessions LIMIT 0),
        (SELECT binding_hash FROM oidc_flows LIMIT 0)`);
      return ok(c, { status: 'ready', database: true });
    } catch {
      return fail(c, 503, 'DATABASE_UNAVAILABLE');
    }
  });
  app.get('/api/v1/auth/config', c => ok(c, { provider: providerFor(c.env, localEntry) }));

  app.post('/api/v1/auth/start', async c => {
    const origin = originFor(c.env, localEntry);
    if (!origin || !providerFor(c.env, localEntry)) return fail(c, 503, 'AUTH_UNAVAILABLE');
    const config = await discover(c.env, localEntry);
    const now = Date.now();
    const db = database(c.env.DB);
    const binding = oidc.randomState();
    const state = oidc.randomState();
    const nonce = oidc.randomNonce();
    const verifier = oidc.randomPKCECodeVerifier();
    await cleanAuthRecords(db, now);
    const previous = getCookie(c, flowCookie);
    if (previous && opaqueToken.test(previous)) {
      await db.delete(flows).where(eq(flows.bindingHash, await digest(previous)));
    }
    await db.insert(flows).values({
      bindingHash: await digest(binding), state, nonce, verifier, expiresAt: now + flowWindow * 1000,
    });
    const url = oidc.buildAuthorizationUrl(config, {
      redirect_uri: origin + callbackPath,
      scope: 'openid profile',
      code_challenge_method: 'S256',
      code_challenge: await oidc.calculatePKCECodeChallenge(verifier),
      state,
      nonce,
    });
    setCookie(c, flowCookie, binding, { ...cookie, maxAge: flowWindow });
    return ok(c, { authorizationUrl: url.href });
  });

  app.get(callbackPath, async c => {
    const origin = originFor(c.env, localEntry);
    const binding = getCookie(c, flowCookie);
    const denied = () => c.redirect('/login?status=failed', 303);
    if (!origin || !providerFor(c.env, localEntry) || new URL(c.req.url).origin !== origin) {
      return fail(c, 503, 'AUTH_UNAVAILABLE');
    }
    deleteCookie(c, flowCookie, cookie);
    if (!binding || !opaqueToken.test(binding) || c.req.url.length > 4096) return denied();

    const db = database(c.env.DB);
    const flow = await db.delete(flows).where(and(
      eq(flows.bindingHash, await digest(binding)), gt(flows.expiresAt, Date.now()),
    )).returning().get();
    if (!flow) return denied();
    let claims: z.infer<typeof identityClaims>;
    try {
      const config = await discover(c.env, localEntry);
      const result = await oidc.authorizationCodeGrant(config, new URL(c.req.url), {
        expectedState: flow.state,
        expectedNonce: flow.nonce,
        pkceCodeVerifier: flow.verifier,
        idTokenExpected: true,
      });
      claims = identityClaims.parse(result.claims());
    } catch {
      return denied();
    }

    const now = Date.now();
    const account = await resolveAccount(db, {
      issuer: claims.iss, subject: claims.sub, displayName: claims.name ?? null,
    }, now);
    if (!account) return denied();
    const token = oidc.randomState();
    const newSession = db.insert(sessions).values({
      id: crypto.randomUUID(),
      userId: account.id,
      tokenHash: await sessionHash(token),
      createdAt: now,
      ...sessionTimes(now),
    });
    const previous = getCookie(c, sessionCookie);
    if (previous && opaqueToken.test(previous)) {
      await db.batch([
        db.update(sessions).set({ revokedAt: now }).where(and(
          eq(sessions.tokenHash, await sessionHash(previous)), isNull(sessions.revokedAt),
        )),
        newSession,
      ]);
    } else {
      await newSession;
    }
    setCookie(c, sessionCookie, token, { ...cookie, maxAge: absoluteWindow / 1000 });
    return c.redirect('/profile', 303);
  });

  app.get('/api/v1/me', async c => {
    const token = getCookie(c, sessionCookie);
    if (!token || !opaqueToken.test(token)) return fail(c, 401, 'UNAUTHENTICATED');
    const current = await readSession(database(c.env.DB), await sessionHash(token), Date.now());
    if (!current) return fail(c, 401, 'UNAUTHENTICATED');
    return ok(c, { account: current.account, csrf: await csrfFor(token) });
  });

  app.post('/api/v1/auth/logout', async c => {
    const token = getCookie(c, sessionCookie);
    if (!token || !opaqueToken.test(token)) return fail(c, 401, 'UNAUTHENTICATED');
    if (c.req.header('X-CSRF-Token') !== await csrfFor(token)) return fail(c, 403, 'CSRF_REJECTED');
    const hash = await sessionHash(token);
    const db = database(c.env.DB);
    const now = Date.now();
    const current = await readSession(db, hash, now);
    if (!current) return fail(c, 401, 'UNAUTHENTICATED');
    await db.update(sessions).set({ revokedAt: now }).where(eq(sessions.id, current.session.id));
    deleteCookie(c, sessionCookie, cookie);
    return ok(c, { signedOut: true });
  });

  app.all('/api/*', c => fail(c, 404, 'NOT_FOUND'));
  app.get('*', async c => {
    const path = new URL(c.req.url).pathname;
    if (!routes.has(path) && !c.req.header('Accept')?.includes('text/html')) {
      return c.env.ASSETS.fetch(c.req.raw);
    }
    if (path.startsWith('/assets/')) return c.env.ASSETS.fetch(c.req.raw);
    const shell = await c.env.ASSETS.fetch(new Request(new URL('/index.html', c.req.url)));
    const headers = new Headers(shell.headers);
    headers.set('Cache-Control', 'no-cache');
    return new Response(shell.body, { status: routes.has(path) ? shell.status : 404, headers });
  });
  app.notFound(c => fail(c, 404, 'NOT_FOUND'));
  return app;
}
