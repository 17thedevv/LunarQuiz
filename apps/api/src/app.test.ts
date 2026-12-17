import { describe, expect, it } from 'vitest';
import { createApp } from './app';
import { csrfFor, originFor, providerFor, sessionHash } from './auth';
import { absoluteWindow, idleWindow, sessionTimes } from './db';

describe('foundation API and authentication boundaries', () => {
  it('returns a stable error envelope without a query or exception and disables caching', async () => {
    const response = await createApp().request('/api/unknown?secret=discard');
    expect(response.status).toBe(404);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(await response.json()).toEqual({
      ok: false, error: { code: 'NOT_FOUND' }, requestId: response.headers.get('X-Request-Id'),
    });
  });

  it('requires the local entry plus its exact origin for synthetic identity', () => {
    const settings = { OIDC_MODE: 'local', APP_ORIGIN: 'http://127.0.0.1:8788' };
    expect(providerFor(settings, true)).toBe('local');
    expect(providerFor(settings, false)).toBeNull();
    expect(providerFor({ ...settings, APP_ORIGIN: 'http://localhost:8788' }, true)).toBeNull();
    expect(originFor({ OIDC_MODE: 'google', APP_ORIGIN: 'https://example.test/path' }, false)).toBeNull();
    expect(providerFor({ OIDC_MODE: 'google', APP_ORIGIN: 'https://example.test' }, false)).toBeNull();
  });

  it('uses separate digests for session lookup and CSRF', async () => {
    const sample = 'synthetic-test-token';
    expect(await sessionHash(sample)).toMatch(/^[a-f0-9]{64}$/);
    expect(await csrfFor(sample)).not.toBe(await sessionHash(sample));
    expect(await sessionHash(sample)).toBe(await sessionHash(sample));
  });

  it('bounds rolling idle expiry by the original absolute expiry', () => {
    const start = 1_000;
    const first = sessionTimes(start);
    expect(first.expiresAt).toBe(start + idleWindow);
    expect(first.absoluteExpiresAt).toBe(start + absoluteWindow);
    expect(sessionTimes(first.absoluteExpiresAt - 1, first.absoluteExpiresAt).expiresAt).toBe(first.absoluteExpiresAt);
  });
});
