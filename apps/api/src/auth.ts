import * as oidc from 'openid-client';
import { z } from 'zod';

export interface Settings {
  APP_ORIGIN?: string;
  OIDC_MODE?: string;
  OIDC_CLIENT_ID?: string;
  OIDC_CLIENT_SECRET?: string;
}

const localOrigin = 'http://127.0.0.1:8788';
const localIssuer = 'http://127.0.0.1:8791';
export const opaqueToken = /^[A-Za-z0-9_-]{43}$/;
export const identityClaims = z.object({
  sub: z.string().min(1).max(255),
  iss: z.string().min(1).max(255),
  name: z.string().trim().min(1).max(100).optional().catch(undefined),
});

export function originFor(settings: Settings, localEntry: boolean): string | null {
  if (localEntry && settings.OIDC_MODE === 'local' && settings.APP_ORIGIN === localOrigin) return localOrigin;
  if (settings.OIDC_MODE !== 'google' || !settings.APP_ORIGIN) return null;
  try {
    const origin = new URL(settings.APP_ORIGIN);
    return origin.protocol === 'https:' && origin.origin === settings.APP_ORIGIN ? origin.origin : null;
  } catch {
    return null;
  }
}

export function providerFor(settings: Settings, localEntry: boolean) {
  if (!originFor(settings, localEntry)) return null;
  if (localEntry && settings.OIDC_MODE === 'local') return 'local';
  return settings.OIDC_CLIENT_ID && settings.OIDC_CLIENT_SECRET ? 'google' : null;
}

export function discover(settings: Settings, localEntry: boolean) {
  const provider = providerFor(settings, localEntry);
  if (!provider) throw new Error('OIDC is unconfigured');
  if (provider === 'local') {
    return oidc.discovery(new URL(localIssuer), 'lunarquiz-local', undefined, oidc.None(), {
      timeout: 5,
      execute: [oidc.allowInsecureRequests, oidc.enableNonRepudiationChecks],
    });
  }
  return oidc.discovery(
    new URL('https://accounts.google.com'),
    settings.OIDC_CLIENT_ID!,
    settings.OIDC_CLIENT_SECRET!,
    oidc.ClientSecretPost(settings.OIDC_CLIENT_SECRET!),
    { timeout: 5, execute: [oidc.enableNonRepudiationChecks] },
  );
}

export async function digest(value: string): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
}

export const csrfFor = (sessionToken: string) => digest('lunarquiz:csrf:' + sessionToken);
export const sessionHash = (sessionToken: string) => digest('lunarquiz:session:' + sessionToken);
