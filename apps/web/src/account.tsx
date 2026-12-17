import { useState } from 'react';
import { redirect, useLoaderData, useNavigate, useSearchParams, type LoaderFunctionArgs } from 'react-router';
import { accountResponse, authConfigResponse } from '@lunarquiz/contracts';
import { art } from './art';
import { dateLabel } from './messages';
import { usePreferences } from './preferences';
import { Action, Confirm, Panel } from './ui';

const intent = { 'Content-Type': 'application/json', 'X-LunarQuiz-Intent': 'account' };

export async function loginLoader({ request }: LoaderFunctionArgs) {
  const response = await fetch('/api/v1/auth/config', { signal: request.signal });
  if (!response.ok) throw new Error('Authentication configuration unavailable');
  return authConfigResponse.parse(await response.json()).data;
}

export async function profileLoader({ request }: LoaderFunctionArgs) {
  const response = await fetch('/api/v1/me', { signal: request.signal });
  if (response.status === 401) throw redirect('/login?status=required');
  if (!response.ok) throw new Error('Profile unavailable');
  return accountResponse.parse(await response.json()).data;
}

function validAuthorizationUrl(value: unknown, provider: 'local' | 'google') {
  if (typeof value !== 'string') throw new Error('Invalid authorization URL');
  const url = new URL(value);
  if (provider === 'local' && location.origin === 'http://127.0.0.1:8788' &&
      url.origin === 'http://127.0.0.1:8791' && url.pathname === '/authorize') return url.href;
  if (provider === 'google' && url.origin === 'https://accounts.google.com') return url.href;
  throw new Error('Invalid authorization destination');
}

export function Login() {
  const { t } = usePreferences();
  const { provider } = useLoaderData<typeof loginLoader>();
  const [search] = useSearchParams();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(search.get('status') === 'failed');
  async function signIn() {
    if (!provider || pending) return;
    setPending(true);
    setError(false);
    try {
      const response = await fetch('/api/v1/auth/start', { method: 'POST', body: '{}', headers: intent });
      if (!response.ok) throw new Error('Sign-in unavailable');
      const responseBody = await response.json();
      location.assign(validAuthorizationUrl(responseBody.data?.authorizationUrl, provider));
    } catch {
      setError(true);
      setPending(false);
    }
  }
  return <Panel><h1>{t('login')}</h1>
    <p>{t(search.get('status') === 'required' ? 'signInFirst' : 'loginCopy')}</p>
    {provider === 'local' && <p className="help">{t('localNote')}</p>}
    {provider === null && <p role="status">{t('authUnavailable')}</p>}
    {error && <p className="error-text" role="alert">{t('authError')}</p>}
    <div className="actions">
      {provider && <button className="button primary" disabled={pending} onClick={() => void signIn()}>
        {t(pending ? 'loading' : provider)}
      </button>}
      <Action to="/">{t('goHome')}</Action>
    </div>
  </Panel>;
}

export function Profile() {
  const { locale, t } = usePreferences();
  const { account, csrf } = useLoaderData<typeof profileLoader>();
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  async function logout() {
    setConfirm(false);
    setPending(true);
    setError(false);
    try {
      const response = await fetch('/api/v1/auth/logout', {
        method: 'POST', body: '{}', headers: { ...intent, 'X-CSRF-Token': csrf },
      });
      if (!response.ok && response.status !== 401) throw new Error('Sign-out unavailable');
      await navigate('/login', { replace: true });
    } catch {
      setError(true);
      setPending(false);
    }
  }
  return <Panel>
    <div className="profile-heading"><img src={art.avatar} width="72" height="72" alt="" />
      <div><p>{t('profile')}</p><h1>{account.displayName ?? t('guestName')}</h1></div>
    </div>
    <dl className="account-details"><dt>{t('joined')}</dt><dd>{dateLabel(account.createdAt, locale)}</dd></dl>
    {error && <p className="error-text" role="alert">{t('logOutError')}</p>}
    <div className="actions"><Action to="/settings">{t('settings')}</Action>
      <button className="button" disabled={pending} onClick={() => setConfirm(true)}>{t(pending ? 'loading' : 'logout')}</button>
    </div>
    {confirm && <Confirm title={t('logoutPrompt')} confirm={t('logout')} onClose={() => setConfirm(false)}
      onConfirm={() => void logout()} />}
  </Panel>;
}
