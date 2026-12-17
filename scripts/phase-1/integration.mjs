import assert from 'node:assert/strict';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { apiDirectory, environment, nodeProcess, stop, waitForHttp, wrangler } from './processes.mjs';

const origin = 'http://127.0.0.1:8788';
const issuer = 'http://127.0.0.1:8791';
const localConfig = ['--local', '--config', 'wrangler.local.jsonc'];
const workspace = resolve('apps/api/.wrangler');
await mkdir(workspace, { recursive: true });
const persistence = await mkdtemp(join(workspace, 'phase-1-integration-'));
const evidence = resolve('docs/evidence/phase-1/validation');
await mkdir(evidence, { recursive: true });
const events = [];
const baseHeaders = { 'Content-Type': 'application/json', 'X-LunarQuiz-Intent': 'account', Origin: origin };

function cli(...args) {
  return spawnSync(process.execPath, [wrangler, ...args, ...localConfig, '--persist-to', persistence], {
    cwd: apiDirectory, env: environment, encoding: 'utf8', windowsHide: true,
  });
}

function sql(statement, expectedSuccess = true) {
  const run = cli('d1', 'execute', 'lunarquiz-local', '--json', '--command', statement);
  if (expectedSuccess) {
    assert.equal(run.status, 0, run.stderr);
    return JSON.parse(run.stdout).flatMap(item => item.results ?? []);
  }
  assert.notEqual(run.status, 0, 'Unexpected successful invariant violation');
  assert.match(run.stderr + run.stdout, /constraint|cannot store/i);
}

const get = (path, headers) => fetch(origin + path, { headers, redirect: 'manual' });
const post = (path, headers = baseHeaders, body = '{}') =>
  fetch(origin + path, { method: 'POST', headers, body, redirect: 'manual' });
const cookie = (response, name) => response.headers.getSetCookie().find(line => line.startsWith(name + '='));
const pair = raw => raw?.split(';')[0];
const auth = cookiePair => ({ Cookie: cookiePair });

async function flow(account = 'cloud', fault) {
  const started = await post('/api/v1/auth/start');
  assert.equal(started.status, 200, await started.clone().text());
  const bind = cookie(started, 'lq_local_flow');
  assert.match(bind, /HttpOnly/i);
  assert.match(bind, /SameSite=Lax/i);
  const authorization = (await started.json()).data.authorizationUrl;
  const response = await fetch(authorization);
  assert.equal(response.status, 200);
  const hidden = (await response.text()).match(/name="flow" value="([A-Za-z0-9_-]+)"/)?.[1];
  assert(hidden);
  const fields = new URLSearchParams({ flow: hidden, account });
  if (fault) fields.append('test_fault', fault);
  const decision = await fetch(issuer + '/authorize', {
    method: 'POST', headers: { Origin: issuer }, body: fields, redirect: 'manual',
  });
  assert.equal(decision.status, 303);
  return { callback: new URL(decision.headers.get('Location')), bind: pair(bind) };
}

async function finish({ callback, bind }, previous) {
  return get(callback.pathname + callback.search, auth([bind, previous].filter(Boolean).join('; ')));
}

async function authenticated(account, previous) {
  const response = await finish(await flow(account), previous);
  assert.equal(response.status, 303);
  assert.equal(response.headers.get('Location'), '/profile');
  const session = cookie(response, 'lq_local_session');
  assert.match(session, /HttpOnly/i);
  assert.match(session, /SameSite=Lax/i);
  assert.doesNotMatch(session, /; Secure/i);
  const sessionPair = pair(session);
  const me = await get('/api/v1/me', auth(sessionPair));
  assert.equal(me.status, 200);
  return { session: sessionPair, ...((await me.json()).data) };
}

function worker(config = 'wrangler.local.jsonc', port = '8788', more = []) {
  return nodeProcess(wrangler, ['dev', '--local', '--config', config, '--ip', '127.0.0.1',
    '--port', port, '--persist-to', persistence, '--log-level', 'error', ...more],
  { cwd: apiDirectory, stdio: 'inherit' });
}

test('actual local Wrangler Worker, D1 and isolated OIDC provider', { timeout: 180_000 }, async t => {
  const provider = nodeProcess('scripts/phase-1/idp.mjs', [], {
    env: { ...environment, LQ_IDP_TEST: '1' }, stdio: 'inherit',
  });
  let api = worker();
  let production;
  let cloud;
  let star;
  const run = (name, work) => t.test(name, async () => {
    try { await work(); events.push({ name, status: 'PASS' }); }
    catch (error) { events.push({ name, status: 'FAIL' }); throw error; }
  });
  try {
    await waitForHttp(issuer + '/jwks');
    await waitForHttp(origin + '/api/health');
    await run('liveness works while readiness awaits schema', async () => {
      assert.equal((await get('/api/health')).status, 200);
      const response = await get('/api/ready');
      assert.equal(response.status, 503);
      assert.equal((await response.json()).error.code, 'DATABASE_UNAVAILABLE');
    });
    await run('fresh D1 migration and repeated migration', async () => {
      const first = cli('d1', 'migrations', 'apply', 'lunarquiz-local');
      const second = cli('d1', 'migrations', 'apply', 'lunarquiz-local');
      assert.equal(first.status, 0, first.stderr);
      assert.match(first.stdout, /0001_accounts\.sql/);
      assert.equal(second.status, 0, second.stderr);
      assert.match(second.stdout, /no migrations/i);
      await waitForHttp(origin + '/api/ready');
      await writeFile(join(evidence, 'migrations.txt'),
        (first.stdout + '\n' + second.stdout).replace(/\r\n/g, '\n')
          .replaceAll(persistence, '<isolated local persistence>')
          .replace(/\x1b\[[0-9;]*m/g, '').split('\n').map(line => line.trimEnd()).join('\n').trimEnd() + '\n');
    });
    await run('D1 rejects foreign-key, duplicate issuer/subject and invalid timestamp', () => {
      assert.equal(sql('PRAGMA foreign_keys')[0].foreign_keys, 1);
      sql("INSERT INTO host_sessions VALUES ('bad','missing',printf('%064d',1),0,0,1,2,NULL)", false);
      sql("INSERT INTO users (id,oidc_issuer,oidc_subject,created_at) VALUES ('bad','fixture','invalid',-1)", false);
      sql("INSERT INTO users (id,oidc_issuer,oidc_subject,created_at) VALUES ('fixture','urn:fixture','fixture',0)");
      sql("INSERT INTO users (id,oidc_issuer,oidc_subject,created_at) VALUES ('fixture2','urn:fixture','fixture',0)", false);
      const names = sql("SELECT name FROM sqlite_master WHERE type='index'").map(row => row.name);
      for (const index of ['sessions_by_owner', 'sessions_by_expiry', 'sessions_by_revocation', 'oidc_flows_by_expiry']) {
        assert(names.includes(index));
      }
      sql("DELETE FROM users WHERE id='fixture'");
    });
    await run('contract validation rejects unauthorized, cross-origin, CSRF, MIME, malformed and oversized input', async () => {
      assert.equal((await get('/api/v1/me')).status, 401);
      assert.equal((await post('/api/v1/auth/start', { ...baseHeaders, Origin: issuer })).status, 403);
      assert.equal((await post('/api/v1/auth/start', { ...baseHeaders, 'X-LunarQuiz-Intent': '' })).status, 403);
      assert.equal((await post('/api/v1/auth/start', { ...baseHeaders, 'Content-Type': 'text/plain' })).status, 415);
      assert.equal((await post('/api/v1/auth/start', baseHeaders, '{')).status, 400);
      assert.equal((await post('/api/v1/auth/start', baseHeaders, '{"next":"https://example.test"}')).status, 400);
      assert.equal((await post('/api/v1/auth/start', baseHeaders, ' '.repeat(1025))).status, 413);
      const headers = (await get('/api/health')).headers;
      assert.match(headers.get('Content-Security-Policy'), /frame-ancestors 'none'/);
      assert.equal(headers.get('Cache-Control'), 'no-store');
    });
    await run('callback rejects wrong state, nonce, audience, expiry, signature and browser binding', async () => {
      const wrong = await flow();
      wrong.callback.searchParams.set('state', 'wrong');
      assert.match((await finish(wrong)).headers.get('Location'), /status=failed/);
      for (const fault of ['nonce', 'audience', 'expired', 'signature']) {
        assert.match((await finish(await flow('cloud', fault))).headers.get('Location'), /status=failed/, fault);
      }
      const correct = await flow();
      assert.match((await finish({ ...correct, bind: 'lq_local_flow=wrong' })).headers.get('Location'), /status=failed/);
      const accepted = await finish(correct);
      assert.equal(accepted.headers.get('Location'), '/profile');
      assert.match((await finish(correct)).headers.get('Location'), /status=failed/);
    });
    await run('provider rejects a code exchange using the wrong PKCE verifier', async () => {
      const { callback } = await flow();
      const response = await fetch(issuer + '/token', { method: 'POST', body: new URLSearchParams({
        grant_type: 'authorization_code', client_id: 'lunarquiz-local',
        redirect_uri: origin + '/api/v1/auth/callback', code: callback.searchParams.get('code'),
        code_verifier: 'a'.repeat(43),
      }) });
      assert.equal(response.status, 400);
      assert.equal((await response.json()).error, 'invalid_grant');
    });
    await run('account isolation, stable issuer+subject and session rotation', async () => {
      cloud = await authenticated('cloud');
      star = await authenticated('star');
      assert.notEqual(cloud.account.id, star.account.id);
      assert.notEqual(cloud.csrf, star.csrf);
      const old = cloud;
      cloud = await authenticated('cloud', old.session);
      assert.equal(cloud.account.id, old.account.id);
      assert.equal((await get('/api/v1/me', auth(old.session))).status, 401);
      assert.equal((await get('/api/v1/me?userId=' + star.account.id, auth(cloud.session))).status, 200);
      assert.equal((await (await get('/api/v1/me?userId=' + star.account.id, auth(cloud.session))).json()).data.account.id, cloud.account.id);
      assert.deepEqual(sql('SELECT length(token_hash) AS size FROM host_sessions').map(row => row.size), [64, 64, 64, 64]);
    });
    await run('persisted account and session survive Worker restart', async () => {
      stop(api);
      await new Promise(resolve => api.once('close', resolve));
      api = worker();
      await waitForHttp(origin + '/api/ready');
      const response = await get('/api/v1/me', auth(cloud.session));
      assert.equal((await response.json()).data.account.id, cloud.account.id);
    });
    await run('rejected cross-account CSRF, logout revocation and expired-session denial', async () => {
      const path = '/api/v1/auth/logout';
      const request = { ...baseHeaders, ...auth(cloud.session) };
      assert.equal((await post(path, { ...request, 'X-CSRF-Token': star.csrf })).status, 403);
      assert.equal((await post(path, { ...request, 'X-CSRF-Token': cloud.csrf })).status, 200);
      assert.equal((await get('/api/v1/me', auth(cloud.session))).status, 401);
      assert.equal((await get('/api/v1/me', auth(star.session))).status, 200);
      sql("UPDATE host_sessions SET created_at=0, last_seen_at=0, expires_at=1 WHERE user_id=(SELECT id FROM users WHERE oidc_subject='star')");
      assert.equal((await get('/api/v1/me', auth(star.session))).status, 401);
    });
    await run('production entry denies development identity even with explicit local variables', async () => {
      production = worker('wrangler.jsonc', '8792', [
        '--var', 'OIDC_MODE:local', '--var', 'APP_ORIGIN:http://127.0.0.1:8788',
      ]);
      const endpoint = 'http://127.0.0.1:8792/api/v1/auth/config';
      await waitForHttp(endpoint);
      const response = await fetch(endpoint);
      assert.equal((await response.json()).data.provider, null);
      assert.equal(response.headers.get('Strict-Transport-Security'), 'max-age=31536000');
      assert.equal((await fetch('http://127.0.0.1:8792/api/v1/auth/start', {
        method: 'POST', headers: { ...baseHeaders, Origin: 'http://127.0.0.1:8792' }, body: '{}',
      })).status, 403);
    });
  } finally {
    if (production) stop(production);
    stop(api);
    stop(provider);
    await writeFile(join(evidence, 'integration.json'), JSON.stringify({
      runtime: 'Wrangler 4.173.1 local workerd D1 on fresh isolated disk persistence',
      status: events.length === 10 && events.every(event => event.status === 'PASS') ? 'PASS' : 'FAIL',
      events,
    }, null, 2) + '\n');
  }
});
