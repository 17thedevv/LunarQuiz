import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { parseRoomCode } from '@lunarquiz/contracts/room';
import { art } from './art';
import { usePreferences } from './preferences';
import { Action } from './ui';

const categories = [
  { id: 'science', image: art.science },
  { id: 'gaming', image: art.gaming },
  { id: 'food', image: art.food },
] as const;

export function TopicCards({ links = false }: { links?: boolean }) {
  const { t } = usePreferences();
  return <div className="topics">
    {categories.map(category => {
      const contents = <><img src={category.image} width="512" height="384" alt="" loading="lazy" />
        <strong>{t(category.id)}</strong></>;
      return links
        ? <Link to="/discover" className="topic-card" key={category.id}>{contents}</Link>
        : <div className="topic-card" key={category.id}>{contents}</div>;
    })}
  </div>;
}

export function JoinForm() {
  const { t } = usePreferences();
  const [value, setValue] = useState('');
  const [invalid, setInvalid] = useState(false);
  const navigate = useNavigate();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (parseRoomCode(value) === null) {
      setInvalid(true);
      event.currentTarget.querySelector('input')?.focus();
      return;
    }
    void navigate('/join', { state: { checkedCode: true } });
  }
  return <form className="join-form" onSubmit={submit} noValidate>
    <label className="sr-only" htmlFor="room-code">{t('code')}</label>
    <div className="join-controls">
      <input id="room-code" value={value} onChange={event => { setValue(event.target.value); setInvalid(false); }}
        inputMode="numeric" autoComplete="off" maxLength={12} placeholder={t('code')}
        aria-invalid={invalid} aria-describedby="code-help" />
      <button className="button primary" type="submit">{t('joinAction')} <span aria-hidden="true">→</span></button>
    </div>
    <p id="code-help" className={invalid ? 'error-text' : 'help'} aria-live="polite">
      {t(invalid ? 'invalidCode' : 'codeHint')}
    </p>
  </form>;
}

export function Home() {
  const { t } = usePreferences();
  return <>
    <section className="hero">
      <div className="hero-copy">
        <h1>{t('heroTop')}<br /><em>{t('heroAccent')}</em></h1>
        <p className="lead">{t('heroDescription')}<br />{t('heroMore')}</p>
        <JoinForm />
        <div className="actions">
          <Action to="/host">{t('host')}</Action>
          <Action to="/create">{t('create')}</Action>
        </div>
      </div>
      <div className="hero-art">
        <div className="moon-disc" aria-hidden="true" />
        <span className="spark" aria-hidden="true">✦</span>
        <img src={art.nomi} width="512" height="512" alt={t('nomi')} fetchPriority="high" />
        <span className="ticket">{t('ticket')}</span>
      </div>
    </section>
    <section className="topic-section">
      <div className="section-heading"><h2>{t('explore')}</h2>
        <Link className="text-link" to="/discover">{t('discover')} <span aria-hidden="true">↗</span></Link>
      </div>
      <TopicCards links />
    </section>
  </>;
}
