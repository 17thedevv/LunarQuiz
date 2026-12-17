import { useLocation } from 'react-router';
import { art } from './art';
import { JoinForm, TopicCards } from './home';
import type { Message } from './messages';
import { usePreferences } from './preferences';
import { Action, Panel } from './ui';

export function Availability({ title, copy, showTopics = false }: { title: Message; copy: Message; showTopics?: boolean }) {
  const { t } = usePreferences();
  return <>
    <Panel>
      <div className="availability">
        <div><span className="badge">{t('unavailable')}</span><h1>{t(title)}</h1><p>{t(copy)}</p>
          <div className="actions"><Action primary to="/">{t('goHome')}</Action></div>
        </div>
        <img src={art.waitingNomi} width="512" height="512" alt="" />
      </div>
    </Panel>
    {showTopics && <section className="topic-section"><h2>{t('explore')}</h2><TopicCards /></section>}
  </>;
}

export function Join() {
  const { t } = usePreferences();
  const navigation = useLocation();
  return <Panel><h1>{t('joinAction')}</h1>
    <p role={navigation.state?.checkedCode === true ? 'status' : undefined}>{t('roomUnavailable')}</p>
    <p>{t('registration')}</p>
    {navigation.state?.checkedCode !== true && <JoinForm />}
    <div className="actions"><Action to="/">{t('goHome')}</Action></div>
  </Panel>;
}

export function Missing() {
  const { t } = usePreferences();
  return <Panel><span className="badge">404</span><h1>{t('missing')}</h1>
    <div className="actions"><Action primary to="/">{t('goHome')}</Action></div>
  </Panel>;
}

export function Settings() {
  const { t, locale, theme, setLocale, setTheme } = usePreferences();
  return <Panel><h1>{t('settings')}</h1><p>{t('appearance')}</p>
    <div className="settings-grid">
      <label htmlFor="language">{t('language')}
        <select id="language" value={locale} onChange={event => setLocale(event.target.value === 'en' ? 'en' : 'vi')}>
          <option value="vi" lang="vi">Tiếng Việt</option><option value="en" lang="en">English</option>
        </select>
      </label>
      <label htmlFor="theme">{t('theme')}
        <select id="theme" value={theme} onChange={event => setTheme(event.target.value === 'light' ? 'light' : 'dark')}>
          <option value="dark">{t('dark')}</option><option value="light">{t('light')}</option>
        </select>
      </label>
    </div>
  </Panel>;
}
