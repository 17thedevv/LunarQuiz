import { createHash, randomBytes } from 'node:crypto';
import { createServer } from 'node:http';
import { exportJWK, generateKeyPair, SignJWT } from 'jose';

const issuer = 'http://127.0.0.1:8791';
const app = 'http://127.0.0.1:8788';
const redirect = app + '/api/v1/auth/callback';
const clientId = 'lunarquiz-local';
const keyId = 'local-test-key';
const lifetime = 3 * 60_000;
const accounts = new Map([['cloud', 'Mây Thử Nghiệm'], ['star', 'Sao Thử Nghiệm']]);
const pending = new Map();
const grants = new Map();
const keys = await generateKeyPair('RS256', { extractable: true });
const jwk = { ...await exportJWK(keys.publicKey), kid: keyId, use: 'sig', alg: 'RS256' };
const token = () => randomBytes(32).toString('base64url');
const randomField = /^[A-Za-z0-9_-]{43}$/;

function take(table, key) {
  const value = table.get(key);
  table.delete(key);
  return value && value.expires > Date.now() ? value : undefined;
}

function send(res, status, data, type = 'application/json') {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(type === 'application/json' ? JSON.stringify(data) : data);
}

async function readForm(req) {
  if (req.headers['content-type']?.split(';')[0] !== 'application/x-www-form-urlencoded') {
    throw new Error('Unsupported content type');
  }
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 4096) throw new Error('Form too large');
    chunks.push(chunk);
  }
  return new URLSearchParams(Buffer.concat(chunks).toString('utf8'));
}

function acceptAuthorization(params) {
  return params.get('client_id') === clientId &&
    params.get('redirect_uri') === redirect &&
    params.get('response_type') === 'code' &&
    params.get('scope') === 'openid profile' &&
    params.get('code_challenge_method') === 'S256' &&
    ['state', 'nonce', 'code_challenge'].every(key => randomField.test(params.get(key) ?? ''));
}

const server = createServer(async (req, res) => {
  res.setHeader('Content-Security-Policy', "default-src 'none'; form-action 'self' " + app + "; frame-ancestors 'none'; base-uri 'none'");
  res.setHeader('Referrer-Policy', 'same-origin');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.headers.host !== '127.0.0.1:8791') return send(res, 400, { error: 'invalid_host' });
  try {
    const url = new URL(req.url, issuer);
    if (req.method === 'GET' && url.pathname === '/.well-known/openid-configuration') {
      return send(res, 200, {
        issuer, authorization_endpoint: issuer + '/authorize', token_endpoint: issuer + '/token',
        jwks_uri: issuer + '/jwks', response_types_supported: ['code'],
        subject_types_supported: ['public'], id_token_signing_alg_values_supported: ['RS256'],
        token_endpoint_auth_methods_supported: ['none'], code_challenge_methods_supported: ['S256'],
      });
    }
    if (req.method === 'GET' && url.pathname === '/jwks') return send(res, 200, { keys: [jwk] });
    if (req.method === 'GET' && url.pathname === '/authorize') {
      if (!acceptAuthorization(url.searchParams)) return send(res, 400, { error: 'invalid_request' });
      for (const table of [pending, grants]) {
        for (const [key, value] of table) if (value.expires <= Date.now()) table.delete(key);
      }
      if (pending.size >= 100 || grants.size >= 100) return send(res, 429, { error: 'busy' });
      const flow = token();
      pending.set(flow, { params: url.searchParams, expires: Date.now() + lifetime });
      return send(res, 200, `<!doctype html><html lang="vi"><meta charset="utf-8">
        <meta name="viewport" content="width=device-width,initial-scale=1">
        <title>LunarQuiz · Local OIDC</title><main><h1>Danh tính thử nghiệm</h1>
        <p>Nhà cung cấp chỉ dành cho phát triển tại máy.</p>
        <form action="/authorize" method="post"><input type="hidden" name="flow" value="${flow}">
        <button name="account" value="cloud">Mây Thử Nghiệm</button>
        <button name="account" value="star">Sao Thử Nghiệm</button></form></main></html>`, 'text/html; charset=utf-8');
    }
    if (req.method === 'POST' && url.pathname === '/authorize') {
      if (req.headers.origin !== issuer) return send(res, 403, { error: 'invalid_origin' });
      const form = await readForm(req);
      const request = take(pending, form.get('flow'));
      const account = form.get('account');
      if (!request || !accounts.has(account)) return send(res, 400, { error: 'invalid_request' });
      const fault = process.env.LQ_IDP_TEST === '1' ? form.get('test_fault') : null;
      const code = token();
      grants.set(code, { ...request, account, fault });
      const callback = new URL(redirect);
      callback.searchParams.set('code', code);
      callback.searchParams.set('state', request.params.get('state'));
      res.writeHead(303, { Location: callback.href, 'Cache-Control': 'no-store' });
      return res.end();
    }
    if (req.method === 'POST' && url.pathname === '/token') {
      const form = await readForm(req);
      const grant = take(grants, form.get('code'));
      const verifier = form.get('code_verifier') ?? '';
      if (!grant || form.get('client_id') !== clientId || form.get('grant_type') !== 'authorization_code' ||
          form.get('redirect_uri') !== redirect || !randomField.test(verifier) ||
          createHash('sha256').update(verifier).digest('base64url') !== grant.params.get('code_challenge')) {
        return send(res, 400, { error: 'invalid_grant' });
      }
      const nonce = grant.fault === 'nonce' ? token() : grant.params.get('nonce');
      const signer = grant.fault === 'signature' ? (await generateKeyPair('RS256')).privateKey : keys.privateKey;
      const idToken = await new SignJWT({ nonce, name: accounts.get(grant.account) })
        .setProtectedHeader({ alg: 'RS256', kid: keyId })
        .setIssuer(issuer).setAudience(grant.fault === 'audience' ? 'other' : clientId)
        .setSubject(grant.account).setIssuedAt()
        .setExpirationTime(grant.fault === 'expired' ? Math.floor(Date.now() / 1000) - 300 : '3m')
        .sign(signer);
      return send(res, 200, { token_type: 'Bearer', access_token: token(), id_token: idToken, expires_in: 180 });
    }
    return send(res, 404, { error: 'not_found' });
  } catch {
    return send(res, 400, { error: 'invalid_request' });
  }
});
server.listen(8791, '127.0.0.1', () => console.log('Development OIDC provider listening on loopback.'));
